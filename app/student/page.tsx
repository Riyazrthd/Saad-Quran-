import React from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { StudentDashboardClient } from "@/components/dashboard/StudentDashboardClient";
import type {
  Student,
  Enrollment,
  ClassSession,
  AttendanceRecord,
  ProgressReport,
  HomeworkItem,
  PaymentRecord,
  NotificationItem,
} from "@/types/database";

export default async function StudentDashboardPage() {
  const session = await requireRole(["student"]);
  const supabase = await createClient();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("profile_id", session.userId)
    .single();

  const studentId = student?.id;

  const [
    { data: enrollments },
    { data: classes },
    { data: attendance },
    { data: progressReports },
    { data: homework },
    { data: payments },
    { data: notifications },
  ] = await Promise.all([
    studentId
      ? supabase
          .from("enrollments")
          .select("*, course:courses(*), teacher:teachers(*, profile:profiles(full_name))")
          .eq("student_id", studentId)
      : Promise.resolve({ data: [] }),
    studentId
      ? supabase
          .from("classes")
          .select("*")
          .eq("student_id", studentId)
          .order("scheduled_start_utc", { ascending: true })
      : Promise.resolve({ data: [] }),
    studentId
      ? supabase
          .from("attendance")
          .select("*")
          .eq("student_id", studentId)
          .order("marked_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    studentId
      ? supabase
          .from("progress_reports")
          .select("*")
          .eq("student_id", studentId)
          .order("report_date", { ascending: false })
      : Promise.resolve({ data: [] }),
    studentId
      ? supabase
          .from("homework")
          .select("*")
          .eq("student_id", studentId)
          .order("due_date", { ascending: true })
      : Promise.resolve({ data: [] }),
    studentId
      ? supabase
          .from("payments")
          .select("*")
          .eq("student_id", studentId)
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
    <StudentDashboardClient
      profile={session.profile}
      student={(student as Student) || null}
      enrollments={(enrollments as unknown as Enrollment[]) || []}
      classes={(classes as ClassSession[]) || []}
      attendance={(attendance as AttendanceRecord[]) || []}
      progressReports={(progressReports as ProgressReport[]) || []}
      homework={(homework as HomeworkItem[]) || []}
      payments={(payments as PaymentRecord[]) || []}
      notifications={(notifications as NotificationItem[]) || []}
    />
  );
}
