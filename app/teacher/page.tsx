import React from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { TeacherDashboardClient } from "@/components/dashboard/TeacherDashboardClient";
import type {
  Teacher,
  Enrollment,
  ClassSession,
  HomeworkItem,
  ProgressReport,
  TeacherLeave,
  NotificationItem,
} from "@/types/database";

export default async function TeacherDashboardPage() {
  const session = await requireRole(["teacher"]);
  const supabase = await createClient();

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*")
    .eq("profile_id", session.userId)
    .single();

  const teacherId = teacher?.id;

  const [
    { data: enrollments },
    { data: classes },
    { data: homework },
    { data: progressReports },
    { data: leaves },
    { data: notifications },
  ] = await Promise.all([
    teacherId
      ? supabase
          .from("enrollments")
          .select("*, course:courses(*), student:students(*, profile:profiles(full_name))")
          .eq("teacher_id", teacherId)
      : Promise.resolve({ data: [] }),
    teacherId
      ? supabase
          .from("classes")
          .select("*")
          .eq("teacher_id", teacherId)
          .order("scheduled_start_utc", { ascending: true })
      : Promise.resolve({ data: [] }),
    teacherId
      ? supabase
          .from("homework")
          .select("*")
          .eq("teacher_id", teacherId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    teacherId
      ? supabase
          .from("progress_reports")
          .select("*")
          .eq("teacher_id", teacherId)
          .order("report_date", { ascending: false })
      : Promise.resolve({ data: [] }),
    teacherId
      ? supabase
          .from("teacher_leaves")
          .select("*")
          .eq("teacher_id", teacherId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <TeacherDashboardClient
      profile={session.profile}
      teacher={(teacher as Teacher) || null}
      enrollments={(enrollments as unknown as Enrollment[]) || []}
      classes={(classes as ClassSession[]) || []}
      homework={(homework as HomeworkItem[]) || []}
      progressReports={(progressReports as ProgressReport[]) || []}
      leaves={(leaves as TeacherLeave[]) || []}
      notifications={(notifications as NotificationItem[]) || []}
    />
  );
}
