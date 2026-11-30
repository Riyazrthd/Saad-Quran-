import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { generateEnquiryCode } from "@/lib/utils";
import { isValidTimezone } from "@/lib/timezone";
import { notifyAdmins, sendEmailNotification } from "@/lib/notifications";

const trialSchema = z.object({
  parent_name: z.string().trim().max(120).optional().default(""),
  student_name: z.string().trim().min(2, "Student name is required").max(120),
  student_age: z.coerce.number().int().min(3).max(100),
  country: z.string().trim().min(2, "Country is required").max(80),
  email: z.string().trim().email("Valid email address is required").max(160),
  whatsapp: z.string().trim().min(6, "WhatsApp number with country code is required").max(30),
  preferred_course_id: z.string().uuid().optional().nullable(),
  preferred_course_name: z.string().trim().min(2, "Preferred course is required"),
  preferred_teacher_gender: z.enum(["male", "female", "no_preference"]),
  preferred_days: z.array(z.string()).min(1, "Select at least one preferred day"),
  preferred_time_slot: z.string().trim().min(2, "Preferred class timing is required"),
  timezone: z.string().refine(isValidTimezone, "Invalid IANA time zone"),
  previous_experience: z.string().trim().max(500).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
  guardian_consent: z.literal(true, {
    message: "Parent/Guardian consent is required",
  }),
  // Honeypot anti-spam field (must remain empty)
  website: z.string().max(0).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trialSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid submission data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.student_age < 18 && data.parent_name.trim().length < 2) {
      return NextResponse.json(
        { error: "Parent/Guardian name is required for students under 18." },
        { status: 400 }
      );
    }

    const enquiryCode = generateEnquiryCode();

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          error:
            "Database is not configured yet. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
        },
        { status: 503 }
      );
    }

    const admin = createAdminClient();

    // Duplicate submission protection (same email + course in last 24h)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: existing } = await admin
      .from("trial_bookings")
      .select("id, enquiry_code")
      .eq("email", data.email.toLowerCase())
      .eq("preferred_course_name", data.preferred_course_name)
      .gte("created_at", since)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          error: `A trial booking for ${data.preferred_course_name} was already submitted recently (Enquiry ID: ${existing[0].enquiry_code}).`,
        },
        { status: 409 }
      );
    }

    const { data: inserted, error: insertError } = await admin
      .from("trial_bookings")
      .insert({
        enquiry_code: enquiryCode,
        parent_name: data.parent_name || null,
        student_name: data.student_name,
        student_age: data.student_age,
        country: data.country,
        email: data.email.toLowerCase(),
        whatsapp: data.whatsapp,
        preferred_course_id: data.preferred_course_id || null,
        preferred_course_name: data.preferred_course_name,
        preferred_teacher_gender: data.preferred_teacher_gender,
        preferred_days: data.preferred_days,
        preferred_time_slot: data.preferred_time_slot,
        timezone: data.timezone,
        previous_experience: data.previous_experience || null,
        message: data.message || null,
        guardian_consent: data.guardian_consent,
        status: "pending",
      })
      .select("id, enquiry_code")
      .single();

    if (insertError) {
      console.error("Trial booking insert error:", insertError);
      return NextResponse.json(
        { error: "Unable to save trial booking. Please try again." },
        { status: 500 }
      );
    }

    await notifyAdmins({
      title: "New Free Trial Request",
      message: `${data.student_name} (${data.country}) requested a trial for ${data.preferred_course_name} [${enquiryCode}].`,
      type: "trial_booking",
      link: "/admin",
    });

    await sendEmailNotification({
      to: data.email,
      subject: `Trial Request Received — Saad Quran Academy (${enquiryCode})`,
      html: `
        <div style="font-family:sans-serif;color:#242A27;max-width:600px;margin:auto;padding:24px;border:1px solid #C6A15B;border-radius:12px;">
          <h2 style="color:#123D32;">Assalamu Alaikum ${data.parent_name || data.student_name},</h2>
          <p>Thank you for booking a free 1-on-1 trial class with <strong>Saad Quran Academy</strong>.</p>
          <p><strong>Enquiry ID:</strong> ${enquiryCode}</p>
          <p><strong>Student:</strong> ${data.student_name} (Age ${data.student_age})</p>
          <p><strong>Course:</strong> ${data.preferred_course_name}</p>
          <p><strong>Preferred Time:</strong> ${data.preferred_time_slot} (${data.timezone})</p>
          <p>Our admissions team will confirm your teacher and meeting link shortly, InshaAllah.</p>
          <p style="color:#185B45;font-weight:bold;">Your Time. Your Pace. Your Quran Journey.</p>
        </div>
      `,
    });

    return NextResponse.json(
      {
        success: true,
        enquiry_code: inserted.enquiry_code,
        id: inserted.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Trial booking API error:", err);
    return NextResponse.json(
      { error: "Unexpected server error. Please try again." },
      { status: 500 }
    );
  }
}
