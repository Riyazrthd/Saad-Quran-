"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
  CreditCard,
  User,
  Video,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { DashboardShell, type NavTab } from "@/components/dashboard/DashboardShell";
import { formatInTimezone, SUPPORTED_TIMEZONES } from "@/lib/timezone";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type {
  Profile,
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
  student: Student | null;
  enrollments: Enrollment[];
  classes: ClassSession[];
  attendance: AttendanceRecord[];
  progressReports: ProgressReport[];
  homework: HomeworkItem[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
}

export function StudentDashboardClient({
  profile,
  student,
  enrollments,
  classes: initialClasses,
  attendance,
  progressReports,
  homework: initialHomework,
  payments,
  notifications: initialNotifications,
}: Props) {
  const [activeTab, setActiveTab] = useState("overview");
  const [classes, setClasses] = useState(initialClasses);
  const [homework, setHomework] = useState(initialHomework);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [timezone, setTimezone] = useState(student?.timezone || profile.timezone || "UTC");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Reschedule state
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("17:00");
  const [rescheduleReason, setRescheduleReason] = useState("");

  // Homework submission state
  const [submissionNotes, setSubmissionNotes] = useState<Record<string, string>>({});

  const upcomingClasses = classes.filter(
    (c) => c.status === "scheduled" || c.status === "in_progress"
  );
  const pendingHomework = homework.filter((h) => h.status === "assigned");
  const presentCount = attendance.filter(
    (a) => a.status === "present" || a.status === "late"
  ).length;
  const attendancePct =
    attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 100;

  const tabs: NavTab[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "classes", label: "Classes & Schedule", icon: <Calendar className="w-4 h-4" />, badge: upcomingClasses.length },
    { id: "homework", label: "Homework", icon: <BookOpen className="w-4 h-4" />, badge: pendingHomework.length },
    { id: "progress", label: "Progress & Feedback", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "attendance", label: "Attendance", icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: "payments", label: "Fees & Receipts", icon: <CreditCard className="w-4 h-4" /> },
    { id: "profile", label: "Profile & Settings", icon: <User className="w-4 h-4" /> },
  ];

  const markAllRead = async () => {
    const supabase = createClient();
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", profile.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleSubmitHomework = async (hwId: string) => {
    const notes = submissionNotes[hwId] || "Completed";
    const supabase = createClient();
    const { error } = await supabase
      .from("homework")
      .update({ status: "submitted", student_submission_notes: notes })
      .eq("id", hwId);
    if (!error) {
      setHomework((prev) =>
        prev.map((h) =>
          h.id === hwId ? { ...h, status: "submitted", student_submission_notes: notes } : h
        )
      );
      setStatusMsg("Homework submitted successfully.");
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleId) return;
    const res = await fetch(`/api/classes/${rescheduleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reschedule",
        date: rescheduleDate,
        start_time: rescheduleTime,
        timezone,
        reason: rescheduleReason,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Unable to reschedule.");
    } else {
      setStatusMsg("Class rescheduled successfully.");
      setRescheduleId(null);
      window.location.reload();
    }
  };

  const handleSaveTimezone = async () => {
    const supabase = createClient();
    await supabase.from("profiles").update({ timezone }).eq("id", profile.id);
    if (student) {
      await supabase.from("students").update({ timezone }).eq("id", student.id);
    }
    setStatusMsg(`Time zone updated to ${timezone}.`);
  };

  const handlePayNow = async (paymentId: string, provider: "razorpay" | "stripe") => {
    const res = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_id: paymentId, provider }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.message || json.error || "Payment gateway is not active yet.");
      return;
    }
    if (json.checkout_url) {
      window.location.href = json.checkout_url;
    } else {
      setStatusMsg(`Order created (${json.order_id}). Complete checkout in Razorpay.`);
    }
  };

  const handleDeleteRequest = async () => {
    const res = await fetch("/api/account/delete-request", { method: "POST" });
    if (res.ok) {
      setStatusMsg("Account deletion request submitted to administration.");
    }
  };

  return (
    <DashboardShell
      profile={{ ...profile, timezone }}
      roleLabel="Student Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      onMarkAllRead={markAllRead}
    >
      {statusMsg && (
        <div className="mb-6 rounded-xl bg-[#123D32]/10 border border-[#C6A15B]/40 p-3.5 flex items-center justify-between text-sm text-[#123D32]">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                Enrolled Courses
              </span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {enrollments.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                Upcoming Classes
              </span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {upcomingClasses.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                Attendance Rate
              </span>
              <p className="font-serif-display text-3xl font-bold text-[#185B45] mt-1">
                {attendancePct}%
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm">
              <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                Homework Pending
              </span>
              <p className="font-serif-display text-3xl font-bold text-[#C6A15B] mt-1">
                {pendingHomework.length}
              </p>
            </div>
          </div>

          {/* Next Class + Assigned Teacher */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
              <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
                Next Scheduled Class
              </h2>
              {upcomingClasses.length === 0 ? (
                <p className="text-sm text-[#242A27]/70">
                  No upcoming classes scheduled yet.
                </p>
              ) : (
                <div className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-[#123D32]">
                        {upcomingClasses[0].title}
                      </p>
                      <p className="text-xs text-[#242A27]/75 flex items-center gap-1.5 mt-1">
                        <Clock className="w-3.5 h-3.5 text-[#C6A15B]" />
                        {formatInTimezone(upcomingClasses[0].scheduled_start_utc, timezone)}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#185B45]/15 text-[#185B45]">
                      {upcomingClasses[0].meeting_provider.toUpperCase()}
                    </span>
                  </div>
                  {upcomingClasses[0].meeting_link ? (
                    <a
                      href={upcomingClasses[0].meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold hover:bg-[#185B45]"
                    >
                      <Video className="w-4 h-4 text-[#C6A15B]" />
                      JOIN CLASS
                    </a>
                  ) : (
                    <p className="text-xs text-amber-700">
                      Meeting link will appear here once attached by admin.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
              <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
                Enrolled Courses &amp; Assigned Teacher
              </h2>
              {enrollments.length === 0 ? (
                <p className="text-sm text-[#242A27]/70">
                  No active course enrollments yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="p-3.5 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/20 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#123D32]">
                          {enr.course?.title || "Quran Course"}
                        </p>
                        <p className="text-xs text-[#242A27]/70">
                          Teacher: {enr.teacher?.profile?.full_name || "Pending Assignment"}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#123D32]/10 text-[#123D32] capitalize">
                        {enr.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "classes" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-5">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Class Timetable ({timezone})
          </h2>

          {rescheduleId && (
            <form
              onSubmit={handleReschedule}
              className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/40 space-y-3"
            >
              <h3 className="font-semibold text-sm text-[#123D32]">
                Request Class Reschedule
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="date"
                  required
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#C6A15B]/40 text-sm"
                />
                <input
                  type="time"
                  required
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#C6A15B]/40 text-sm"
                />
                <input
                  type="text"
                  placeholder="Reason"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#C6A15B]/40 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                >
                  Confirm Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleId(null)}
                  className="px-4 py-2 rounded-lg border text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {classes.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No classes scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-xl border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">{cls.title}</p>
                    <p className="text-xs text-[#242A27]/75 mt-0.5">
                      {formatInTimezone(cls.scheduled_start_utc, timezone)} • Status:{" "}
                      <span className="font-semibold capitalize">{cls.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {cls.meeting_link &&
                      (cls.status === "scheduled" || cls.status === "in_progress") && (
                        <a
                          href={cls.meeting_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                        >
                          <Video className="w-3.5 h-3.5 text-[#C6A15B]" /> JOIN CLASS
                        </a>
                      )}
                    {cls.status === "scheduled" && (
                      <button
                        type="button"
                        onClick={() => setRescheduleId(cls.id)}
                        className="px-3 py-2 rounded-lg border border-[#123D32]/30 text-xs font-semibold text-[#123D32]"
                      >
                        Reschedule
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "homework" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Homework Assignments
          </h2>
          {homework.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No homework assigned yet.</p>
          ) : (
            <div className="space-y-4">
              {homework.map((hw) => (
                <div
                  key={hw.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-[#123D32]">{hw.title}</h3>
                      <p className="text-xs text-[#242A27]/70">Due: {hw.due_date}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#123D32]/10 text-[#123D32] capitalize">
                      {hw.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#242A27]/85">{hw.description}</p>
                  {hw.teacher_feedback && (
                    <p className="text-xs bg-white p-2.5 rounded-lg border border-[#C6A15B]/20">
                      <strong>Teacher Feedback:</strong> {hw.teacher_feedback}
                    </p>
                  )}
                  {hw.status === "assigned" && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Add completion notes for your teacher..."
                        value={submissionNotes[hw.id] || ""}
                        onChange={(e) =>
                          setSubmissionNotes({ ...submissionNotes, [hw.id]: e.target.value })
                        }
                        className="flex-1 px-3 py-2 rounded-lg border border-[#C6A15B]/40 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleSubmitHomework(hw.id)}
                        className="px-4 py-2 rounded-lg bg-[#185B45] text-[#FAF8F0] text-xs font-bold"
                      >
                        Mark Submitted
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "progress" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Learning Progress &amp; Teacher Feedback
          </h2>
          {progressReports.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No progress reports recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {progressReports.map((pr) => (
                <div
                  key={pr.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#123D32]">{pr.surah_or_lesson}</span>
                    <span className="text-xs text-[#242A27]/65">{pr.report_date}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {pr.tajweed_score && (
                      <span className="px-2.5 py-1 rounded bg-white border">
                        Tajweed: {pr.tajweed_score}/10
                      </span>
                    )}
                    {pr.memorization_score && (
                      <span className="px-2.5 py-1 rounded bg-white border">
                        Memorization: {pr.memorization_score}/10
                      </span>
                    )}
                    {pr.fluency_score && (
                      <span className="px-2.5 py-1 rounded bg-white border">
                        Fluency: {pr.fluency_score}/10
                      </span>
                    )}
                  </div>
                  {pr.remarks && (
                    <p className="text-sm text-[#242A27]/80">{pr.remarks}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "attendance" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Attendance History ({attendancePct}%)
          </h2>
          {attendance.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No attendance records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#C6A15B]/30 text-xs uppercase text-[#242A27]/60">
                    <th className="py-2.5">Date</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a) => (
                    <tr key={a.id} className="border-b border-[#C6A15B]/15">
                      <td className="py-2.5">
                        {formatInTimezone(a.marked_at, timezone)}
                      </td>
                      <td className="py-2.5 capitalize font-semibold">{a.status}</td>
                      <td className="py-2.5 text-[#242A27]/75">{a.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Payment History &amp; Fee Receipts
          </h2>
          {payments.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No fee invoices generated yet.</p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">
                      {p.invoice_number} — {formatCurrency(p.amount, p.currency)}
                    </p>
                    <p className="text-xs text-[#242A27]/70">
                      Status: <strong className="capitalize">{p.status}</strong>
                      {p.due_date ? ` • Due: ${p.due_date}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {p.status === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#185B45]">
                        <CheckCircle2 className="w-4 h-4" /> Paid Receipt Available
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePayNow(p.id, "razorpay")}
                          className="px-3.5 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-semibold"
                        >
                          Pay (India / Razorpay)
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePayNow(p.id, "stripe")}
                          className="px-3.5 py-2 rounded-lg border border-[#123D32] text-[#123D32] text-xs font-semibold"
                        >
                          Pay (Intl / Stripe)
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "profile" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-6 max-w-2xl">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Student Profile &amp; Time Zone
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#123D32] mb-1">
                Local Time Zone
              </label>
              <div className="flex gap-2">
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm bg-white"
                >
                  {SUPPORTED_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleSaveTimezone}
                  className="px-4 py-2 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C6A15B]/20">
              <h3 className="text-sm font-bold text-red-800 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Account Deletion
              </h3>
              <p className="text-xs text-[#242A27]/75 mt-1 mb-3">
                Request permanent deletion of your student account and personal data.
              </p>
              <button
                type="button"
                onClick={handleDeleteRequest}
                className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50"
              >
                Request Account Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
