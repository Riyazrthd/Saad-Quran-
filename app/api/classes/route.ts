import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkClassConflicts } from "@/lib/scheduling";
import { localDateTimeToUtcIso } from "@/lib/timezone";
import { createInAppNotification } from "@/lib/notifications";

const createClassSchema = z.object({
  student_id: z.string().uuid(),
  teacher_id: z.string().uuid(),
  course_id: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  duration_minutes: z.coerce.number().int().min(15).max(120).default(30),
  timezone: z.string().min(2),
  meeting_provider: z.enum(["zoom", "google_meet", "custom"]).default("zoom"),
  meeting_link: z.string().trim().url().optional().or(z.literal("")),
  repeat_weeks: z.coerce.number().int().min(1).max(12).default(1),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionContext();
    if (!session || session.profile.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = createClassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid class data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const admin = createAdminClient();

    const [{ data: student }, { data: teacher }] = await Promise.all([
      admin.from("students").select("id, profile_id, timezone").eq("id", data.student_id).single(),
      admin.from("teachers").select("id, profile_id, timezone").eq("id", data.teacher_id).single(),
    ]);

    if (!student || !teacher) {
      return NextResponse.json({ error: "Student or Teacher not found" }, { status: 404 });
    }

    const createdClasses = [];
    const baseDate = new Date(`${data.date}T00:00:00Z`);

    for (let i = 0; i < data.repeat_weeks; i++) {
      const targetDate = new Date(baseDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
      const dateStr = targetDate.toISOString().slice(0, 10);
      const startUtc = localDateTimeToUtcIso(dateStr, data.start_time, data.timezone);
      const endUtc = new Date(
        new Date(startUtc).getTime() + data.duration_minutes * 60 * 1000
      ).toISOString();

      const conflict = await checkClassConflicts({
        teacherId: data.teacher_id,
        studentId: data.student_id,
        startUtc,
        endUtc,
      });

      if (conflict.hasConflict) {
        return NextResponse.json(
          { error: `Week ${i + 1} (${dateStr}): ${conflict.reason}` },
          { status: 409 }
        );
      }

      const { data: inserted, error } = await admin
        .from("classes")
        .insert({
          student_id: data.student_id,
          teacher_id: data.teacher_id,
          course_id: data.course_id,
          title: data.title,
          scheduled_start_utc: startUtc,
          scheduled_end_utc: endUtc,
          student_timezone: student.timezone || data.timezone,
          teacher_timezone: teacher.timezone || data.timezone,
          meeting_provider: data.meeting_provider,
          meeting_link: data.meeting_link || null,
          status: "scheduled",
          auto_record: false, // Child safeguarding: never auto-record
        })
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      createdClasses.push(inserted);
    }

    await Promise.all([
      createInAppNotification({
        userId: student.profile_id,
        title: "New Class Scheduled",
        message: `${createdClasses.length} session(s) scheduled for ${data.title}.`,
        type: "class_scheduled",
        link: "/student",
      }),
      createInAppNotification({
        userId: teacher.profile_id,
        title: "New Class Assigned",
        message: `${createdClasses.length} session(s) scheduled for ${data.title}.`,
        type: "class_scheduled",
        link: "/teacher",
      }),
    ]);

    return NextResponse.json({ success: true, classes: createdClasses }, { status: 201 });
  } catch (err) {
    console.error("Create class error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
