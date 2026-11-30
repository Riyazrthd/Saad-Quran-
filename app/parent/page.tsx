import React from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ParentDashboardClient } from "@/components/dashboard/ParentDashboardClient";
import type {
  Guardian,
  Student,
  Enrollment,
  ClassSession,
  AttendanceRecord,
  ProgressReport,
  HomeworkItem,
  PaymentRecord,
  NotificationItem,
} from "@/types/database";

export default async function ParentDashboardPage() {
  const session = await requireRole(["parent"]);
  const supabase = await createClient();

  const { data: guardian } = await supabase
    .from("guardians")
    .select("*")
    .eq("profile_id", session.userId)
    .single();

  const { data: childrenList } = guardian
    ? await supabase
        .from("students")
        .select("*, profile:profiles(full_name, email)")
        .eq("guardian_id", guardian.id)
    : { data: [] };

  const childIds = (childrenList || []).map((c: { id: string }) => c.id);

  const [
    { data: enrollments },
    { data: classes },
    { data: attendance },
    { data: progressReports },
    { data: homework },
    { data: payments },
    { data: notifications },
  ] = await Promise.all([
    childIds.length > 0
      ? supabase.from("enrollments").select("*").in("student_id", childIds)
      : Promise.resolve({ data: [] }),
    childIds.length > 0
      ? supabase
          .from("classes")
          .select("*")
          .in("student_id", childIds)
          .order("scheduled_start_utc", { ascending: true })
      : Promise.resolve({ data: [] }),
    childIds.length > 0
      ? supabase.from("attendance").select("*").in("student_id", childIds)
      : Promise.resolve({ data: [] }),
    childIds.length > 0
      ? supabase
          .from("progress_reports")
          .select("*")
          .in("student_id", childIds)
          .order("report_date", { ascending: false })
      : Promise.resolve({ data: [] }),
    childIds.length > 0
      ? supabase.from("homework").select("*").in("student_id", childIds)
      : Promise.resolve({ data: [] }),
    childIds.length > 0
      ? supabase.from("payments").select("*").in("student_id", childIds)
      : Promise.resolve({ data: [] }),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <ParentDashboardClient
      profile={session.profile}
      guardian={(guardian as Guardian) || null}
      childrenList={(childrenList as unknown as Student[]) || []}
      enrollments={(enrollments as Enrollment[]) || []}
      classes={(classes as ClassSession[]) || []}
      attendance={(attendance as AttendanceRecord[]) || []}
      progressReports={(progressReports as ProgressReport[]) || []}
      homework={(homework as HomeworkItem[]) || []}
      payments={(payments as PaymentRecord[]) || []}
      notifications={(notifications as NotificationItem[]) || []}
    />
  );
}
