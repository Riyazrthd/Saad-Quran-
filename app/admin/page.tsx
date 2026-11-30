import React from "react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";
import type {
  Student,
  Teacher,
  Course,
  TrialBooking,
  Enrollment,
  ClassSession,
  PaymentRecord,
  EnquiryItem,
  TeacherLeave,
  NotificationItem,
} from "@/types/database";

export default async function AdminDashboardPage() {
  const session = await requireRole(["super_admin"]);
  const supabase = await createClient();

  const [
    { data: students },
    { data: teachers },
    { data: courses },
    { data: trials },
    { data: enrollments },
    { data: classes },
    { data: payments },
    { data: enquiries },
    { data: leaves },
    { data: notifications },
  ] = await Promise.all([
    supabase.from("students").select("*, profile:profiles(*)").order("created_at", { ascending: false }),
    supabase.from("teachers").select("*, profile:profiles(*)").order("created_at", { ascending: false }),
    supabase.from("courses").select("*").order("display_order", { ascending: true }),
    supabase.from("trial_bookings").select("*").order("created_at", { ascending: false }),
    supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
    supabase.from("classes").select("*").order("scheduled_start_utc", { ascending: false }),
    supabase.from("payments").select("*").order("created_at", { ascending: false }),
    supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
    supabase.from("teacher_leaves").select("*").order("created_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AdminDashboardClient
      profile={session.profile}
      students={(students as unknown as Student[]) || []}
      teachers={(teachers as unknown as Teacher[]) || []}
      courses={(courses as Course[]) || []}
      trials={(trials as TrialBooking[]) || []}
      enrollments={(enrollments as Enrollment[]) || []}
      classes={(classes as ClassSession[]) || []}
      payments={(payments as PaymentRecord[]) || []}
      enquiries={(enquiries as EnquiryItem[]) || []}
      leaves={(leaves as TeacherLeave[]) || []}
      notifications={(notifications as NotificationItem[]) || []}
    />
  );
}
