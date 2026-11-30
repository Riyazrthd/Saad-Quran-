import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateInvoiceNumber } from "@/lib/utils";
import { createInAppNotification, sendEmailNotification } from "@/lib/notifications";

const enrollSchema = z.object({
  trial_id: z.string().uuid(),
  course_id: z.string().uuid(),
  teacher_id: z.string().uuid().optional().nullable(),
  classes_per_week: z.coerce.number().int().min(1).max(7).default(3),
  monthly_fee: z.coerce.number().min(0),
  currency: z.enum(["INR", "USD", "GBP", "AED"]).default("INR"),
  start_date: z.string().optional(),
  admin_notes: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionContext();
    if (!session || session.profile.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enrollment data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const admin = createAdminClient();

    const { data: trial, error: trialErr } = await admin
      .from("trial_bookings")
      .select("*")
      .eq("id", data.trial_id)
      .single();

    if (trialErr || !trial) {
      return NextResponse.json({ error: "Trial booking not found" }, { status: 404 });
    }

    // 1. Find existing profile by email or create Auth user (which triggers handle_new_user)
    let profileId: string | null = null;
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", trial.email.toLowerCase())
      .single();

    if (existingProfile) {
      profileId = existingProfile.id;
    } else {
      const tempPassword = `Sqa#${Math.random().toString(36).slice(2, 10)}9!`;
      const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
        email: trial.email.toLowerCase(),
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: trial.student_name,
          whatsapp: trial.whatsapp,
          country: trial.country,
          timezone: trial.timezone,
          role: "student",
          is_minor: trial.student_age < 18,
          guardian_consent: trial.guardian_consent,
        },
      });

      if (authErr || !createdAuth.user) {
        return NextResponse.json(
          { error: authErr?.message || "Failed to create student account" },
          { status: 500 }
        );
      }
      profileId = createdAuth.user.id;
    }

    // 2. Ensure student row exists
    let { data: student } = await admin
      .from("students")
      .select("*")
      .eq("profile_id", profileId)
      .single();

    if (!student) {
      const { data: newStudent, error: stErr } = await admin
        .from("students")
        .insert({
          profile_id: profileId,
          age: trial.student_age,
          is_minor: trial.student_age < 18,
          timezone: trial.timezone,
          learning_level: trial.previous_experience || "Beginner",
        })
        .select("*")
        .single();

      if (stErr || !newStudent) {
        return NextResponse.json(
          { error: stErr?.message || "Failed to create student record" },
          { status: 500 }
        );
      }
      student = newStudent;
    } else {
      await admin
        .from("students")
        .update({
          age: trial.student_age,
          is_minor: trial.student_age < 18,
          timezone: trial.timezone,
        })
        .eq("id", student.id);
    }

    // 3. Create active enrollment
    const startDate = data.start_date || new Date().toISOString().slice(0, 10);
    const { data: enrollment, error: enrollErr } = await admin
      .from("enrollments")
      .insert({
        student_id: student.id,
        course_id: data.course_id,
        teacher_id: data.teacher_id || trial.assigned_teacher_id || null,
        status: "active",
        start_date: startDate,
        classes_per_week: data.classes_per_week,
        preferred_timezone: trial.timezone,
        monthly_fee: data.monthly_fee,
        currency: data.currency,
        notes: data.admin_notes || `Enrolled from trial ${trial.enquiry_code}`,
      })
      .select("*")
      .single();

    if (enrollErr || !enrollment) {
      return NextResponse.json(
        { error: enrollErr?.message || "Failed to create enrollment" },
        { status: 500 }
      );
    }

    // 4. Generate initial fee invoice
    const { data: payment } = await admin
      .from("payments")
      .insert({
        student_id: student.id,
        enrollment_id: enrollment.id,
        invoice_number: generateInvoiceNumber(),
        amount: data.monthly_fee,
        currency: data.currency,
        provider: "manual",
        status: "pending",
        due_date: startDate,
        notes: `Initial monthly tuition (${trial.preferred_course_name})`,
      })
      .select("*")
      .single();

    // 5. Mark trial booking as enrolled
    await admin
      .from("trial_bookings")
      .update({
        status: "enrolled",
        assigned_teacher_id: data.teacher_id || trial.assigned_teacher_id || null,
        admin_notes: data.admin_notes || trial.admin_notes,
      })
      .eq("id", trial.id);

    // 6. Notify student & send welcome email
    if (profileId) {
      await createInAppNotification({
        userId: profileId,
        title: "Enrollment Confirmed",
        message: `Welcome to Saad Quran Academy! Your enrollment for ${trial.preferred_course_name} is now active.`,
        type: "enrollment",
        link: "/student",
      });
    }

    await sendEmailNotification({
      to: trial.email,
      subject: `Welcome to Saad Quran Academy — Enrollment Confirmed (${trial.enquiry_code})`,
      html: `
        <div style="font-family:sans-serif;color:#242A27;max-width:600px;margin:auto;padding:24px;border:1px solid #C6A15B;border-radius:12px;">
          <h2 style="color:#123D32;">Assalamu Alaikum ${trial.parent_name || trial.student_name},</h2>
          <p>Your enrollment for <strong>${trial.student_name}</strong> in <strong>${trial.preferred_course_name}</strong> is now active.</p>
          <p>Please visit the Portal Login page and use <strong>Forgot Password</strong> with <strong>${trial.email}</strong> to set your password and access your timetable.</p>
          <p style="color:#185B45;font-weight:bold;">Your Time. Your Pace. Your Quran Journey.</p>
        </div>
      `,
    });

    return NextResponse.json(
      {
        success: true,
        student_id: student.id,
        enrollment,
        payment,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enroll from trial error:", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}
