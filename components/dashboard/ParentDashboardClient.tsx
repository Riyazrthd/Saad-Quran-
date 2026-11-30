"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  TrendingUp,
  CreditCard,
  BookOpen,
  Video,
  Clock,
} from "lucide-react";
import { DashboardShell, type NavTab } from "@/components/dashboard/DashboardShell";
import { formatInTimezone } from "@/lib/timezone";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type {
  Profile,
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

interface Props {
  profile: Profile;
  guardian: Guardian | null;
  childrenList: Student[];
  enrollments: Enrollment[];
  classes: ClassSession[];
  attendance: AttendanceRecord[];
  progressReports: ProgressReport[];
  homework: HomeworkItem[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
}

export function ParentDashboardClient({
  profile,
  guardian,
  childrenList,
  enrollments,
  classes,
  attendance,
  progressReports,
  homework,
  payments,
  notifications: initialNotifications,
}: Props) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedChildId, setSelectedChildId] = useState<string>(
    childrenList[0]?.id || "all"
  );
  const [notifications, setNotifications] = useState(initialNotifications);

  const tz = profile.timezone || "UTC";

  const filterByChild = <T extends { student_id: string }>(items: T[]) =>
    selectedChildId === "all"
      ? items
      : items.filter((i) => i.student_id === selectedChildId);

  const scopedClasses = filterByChild(classes);
  const scopedEnrollments = filterByChild(enrollments);
  const scopedAttendance = filterByChild(attendance);
  const scopedProgress = filterByChild(progressReports);
  const scopedHomework = filterByChild(homework);
  const scopedPayments = filterByChild(payments);

  const upcomingClasses = scopedClasses.filter(
    (c) => c.status === "scheduled" || c.status === "in_progress"
  );

  const tabs: NavTab[] = [
    { id: "overview", label: "Family Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "children", label: "Linked Children", icon: <Users className="w-4 h-4" />, badge: childrenList.length },
    { id: "classes", label: "Class Schedule", icon: <Calendar className="w-4 h-4" />, badge: upcomingClasses.length },
    { id: "homework", label: "Homework", icon: <BookOpen className="w-4 h-4" /> },
    { id: "progress", label: "Progress & Attendance", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "payments", label: "Fees & Receipts", icon: <CreditCard className="w-4 h-4" /> },
  ];

  const markAllRead = async () => {
    const supabase = createClient();
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", profile.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <DashboardShell
      profile={profile}
      roleLabel="Parent / Guardian Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      onMarkAllRead={markAllRead}
    >
      {/* Child Selector */}
      {childrenList.length > 0 && (
        <div className="mb-6 bg-white rounded-2xl p-4 border border-[#C6A15B]/30 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#123D32]">
            Viewing Student Account:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedChildId("all")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                selectedChildId === "all"
                  ? "bg-[#123D32] text-[#FAF8F0]"
                  : "bg-[#FAF8F0] text-[#123D32] border border-[#C6A15B]/30"
              }`}
            >
              All Children ({childrenList.length})
            </button>
            {childrenList.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedChildId(child.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedChildId === child.id
                    ? "bg-[#123D32] text-[#FAF8F0]"
                    : "bg-[#FAF8F0] text-[#123D32] border border-[#C6A15B]/30"
                }`}
              >
                {child.profile?.full_name || "Student"}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase text-[#242A27]/60">Linked Children</span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {childrenList.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase text-[#242A27]/60">Active Enrollments</span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {scopedEnrollments.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase text-[#242A27]/60">Upcoming Classes</span>
              <p className="font-serif-display text-3xl font-bold text-[#185B45] mt-1">
                {upcomingClasses.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase text-[#242A27]/60">Guardian Consent</span>
              <p className="font-serif-display text-xl font-bold text-[#185B45] mt-2">
                {guardian?.consent_signed ? "Verified" : "Pending"}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Upcoming Family Classes ({tz})
            </h2>
            {upcomingClasses.length === 0 ? (
              <p className="text-sm text-[#242A27]/70">
                No upcoming classes scheduled for the selected account(s).
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingClasses.slice(0, 5).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#123D32]">{cls.title}</p>
                      <p className="text-xs text-[#242A27]/75 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-[#C6A15B]" />
                        {formatInTimezone(cls.scheduled_start_utc, tz)}
                      </p>
                    </div>
                    {cls.meeting_link && (
                      <a
                        href={cls.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                      >
                        <Video className="w-3.5 h-3.5 text-[#C6A15B]" /> JOIN CLASS
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "children" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Linked Children Accounts
          </h2>
          {childrenList.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">
              No children linked yet. Contact admissions after your trial class to link your
              child&apos;s student profile.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {childrenList.map((child) => (
                <div
                  key={child.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 space-y-1.5"
                >
                  <h3 className="font-bold text-[#123D32]">
                    {child.profile?.full_name || "Student"}
                  </h3>
                  <p className="text-xs text-[#242A27]/75">
                    Level: {child.learning_level} • Timezone: {child.timezone}
                  </p>
                  <p className="text-xs text-[#185B45] font-semibold">
                    Safeguarding: Auto-recording disabled for minor protection
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "classes" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Scheduled Classes
          </h2>
          {scopedClasses.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No classes found.</p>
          ) : (
            <div className="space-y-3">
              {scopedClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-xl border border-[#C6A15B]/25 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">{cls.title}</p>
                    <p className="text-xs text-[#242A27]/75">
                      {formatInTimezone(cls.scheduled_start_utc, tz)} •{" "}
                      <span className="capitalize">{cls.status}</span>
                    </p>
                  </div>
                  {cls.meeting_link && cls.status === "scheduled" && (
                    <a
                      href={cls.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                    >
                      JOIN CLASS
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "homework" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Children&apos;s Homework
          </h2>
          {scopedHomework.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No homework assigned.</p>
          ) : (
            <div className="space-y-3">
              {scopedHomework.map((hw) => (
                <div key={hw.id} className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25">
                  <div className="flex justify-between">
                    <p className="font-bold text-[#123D32]">{hw.title}</p>
                    <span className="text-xs capitalize font-semibold">{hw.status}</span>
                  </div>
                  <p className="text-sm text-[#242A27]/80 mt-1">{hw.description}</p>
                  <p className="text-xs text-[#242A27]/60 mt-1">Due: {hw.due_date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "progress" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-5">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Progress Reports &amp; Attendance ({scopedAttendance.length} recorded sessions)
          </h2>
          {scopedProgress.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No progress reports yet.</p>
          ) : (
            <div className="space-y-3">
              {scopedProgress.map((pr) => (
                <div key={pr.id} className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25">
                  <div className="flex justify-between">
                    <p className="font-bold text-[#123D32]">{pr.surah_or_lesson}</p>
                    <span className="text-xs">{pr.report_date}</span>
                  </div>
                  {pr.remarks && <p className="text-sm mt-1">{pr.remarks}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Fee Invoices &amp; Receipts
          </h2>
          {scopedPayments.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No invoices found.</p>
          ) : (
            <div className="space-y-3">
              {scopedPayments.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">
                      {p.invoice_number} — {formatCurrency(p.amount, p.currency)}
                    </p>
                    <p className="text-xs capitalize text-[#242A27]/70">
                      Status: {p.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
