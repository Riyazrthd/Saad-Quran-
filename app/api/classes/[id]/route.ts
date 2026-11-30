import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkClassConflicts } from "@/lib/scheduling";
import { localDateTimeToUtcIso } from "@/lib/timezone";
import { createInAppNotification } from "@/lib/notifications";

const updateSchema = z.object({
  action: z.enum(["reschedule", "cancel", "complete", "update_link"]),
  date: z.string().optional(),
  start_time: z.string().optional(),
  timezone: z.string().optional(),
  reason: z.string().trim().max(500).optional(),
  meeting_link: z.string().trim().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionContext();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: cls } = await admin
      .from("classes")
      .select("*, student:students(profile_id), teacher:teachers(profile_id)")
      .eq("id", id)
      .single();

    if (!cls) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }

    const role = session.profile.role;
    const isAdmin = role === "super_admin";
    const isAssignedTeacher = cls.teacher?.profile_id === session.userId;
    const isStudent = cls.student?.profile_id === session.userId;

    if (!isAdmin && !isAssignedTeacher && !isStudent && role !== "parent") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { action } = parsed.data;

    if (action === "cancel") {
      const { error } = await admin
        .from("classes")
        .update({
          status: "cancelled",
          reschedule_reason: parsed.data.reason || "Cancelled",
          cancelled_by: session.userId,
        })
        .eq("id", id);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "complete" && (isAdmin || isAssignedTeacher)) {
      const { error } = await admin
        .from("classes")
        .update({ status: "completed" })
        .eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "update_link" && isAdmin) {
      const { error } = await admin
        .from("classes")
        .update({ meeting_link: parsed.data.meeting_link || null })
        .eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "reschedule") {
      if (!parsed.data.date || !parsed.data.start_time) {
        return NextResponse.json(
          { error: "Date and start_time are required for rescheduling" },
          { status: 400 }
        );
      }

      const tz = parsed.data.timezone || session.profile.timezone || "UTC";
      const durationMs =
        new Date(cls.scheduled_end_utc).getTime() -
        new Date(cls.scheduled_start_utc).getTime();

      const newStartUtc = localDateTimeToUtcIso(parsed.data.date, parsed.data.start_time, tz);
      const newEndUtc = new Date(new Date(newStartUtc).getTime() + durationMs).toISOString();

      const conflict = await checkClassConflicts({
        teacherId: cls.teacher_id,
        studentId: cls.student_id,
        startUtc: newStartUtc,
        endUtc: newEndUtc,
        excludeClassId: id,
      });

      if (conflict.hasConflict) {
        return NextResponse.json({ error: conflict.reason }, { status: 409 });
      }

      const { error } = await admin
        .from("classes")
        .update({
          scheduled_start_utc: newStartUtc,
          scheduled_end_utc: newEndUtc,
          status: "scheduled",
          reschedule_reason: parsed.data.reason || "Rescheduled",
        })
        .eq("id", id);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      if (cls.student?.profile_id) {
        await createInAppNotification({
          userId: cls.student.profile_id,
          title: "Class Rescheduled",
          message: `${cls.title} has been rescheduled.`,
          type: "class_rescheduled",
          link: "/student",
        });
      }
      if (cls.teacher?.profile_id) {
        await createInAppNotification({
          userId: cls.teacher.profile_id,
          title: "Class Rescheduled",
          message: `${cls.title} has been rescheduled.`,
          type: "class_rescheduled",
          link: "/teacher",
        });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("Update class error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
