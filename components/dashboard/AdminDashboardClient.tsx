"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  CalendarPlus,
  Users,
  GraduationCap,
  BookOpen,
  CreditCard,
  Mail,
  Calendar,
  FileSpreadsheet,
  Search,
  Download,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { DashboardShell, type NavTab } from "@/components/dashboard/DashboardShell";
import { formatInTimezone, SUPPORTED_TIMEZONES } from "@/lib/timezone";
import { formatCurrency, generateInvoiceNumber } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type {
  Profile,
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

interface Props {
  profile: Profile;
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  trials: TrialBooking[];
  enrollments: Enrollment[];
  classes: ClassSession[];
  payments: PaymentRecord[];
  enquiries: EnquiryItem[];
  leaves: TeacherLeave[];
  notifications: NotificationItem[];
}

function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardClient({
  profile,
  students,
  teachers: initialTeachers,
  courses: initialCourses,
  trials: initialTrials,
  enrollments: initialEnrollments,
  classes: initialClasses,
  payments: initialPayments,
  enquiries: initialEnquiries,
  leaves: initialLeaves,
  notifications: initialNotifications,
}: Props) {
  const [activeTab, setActiveTab] = useState("overview");
  const [teachers, setTeachers] = useState(initialTeachers);
  const [courses, setCourses] = useState(initialCourses);
  const [trials, setTrials] = useState(initialTrials);
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [classes, setClasses] = useState(initialClasses);
  const [payments, setPayments] = useState(initialPayments);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [leaves, setLeaves] = useState(initialLeaves);
  const [notifications, setNotifications] = useState(initialNotifications);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const tz = profile.timezone || "UTC";

  // Trial scheduling & follow-up state
  const [trialSchedule, setTrialSchedule] = useState<{
    id: string;
    teacher_id: string;
    meeting_link: string;
    status: string;
    admin_notes: string;
  } | null>(null);

  const [trialEnroll, setTrialEnroll] = useState<{
    course_id: string;
    classes_per_week: string;
    currency: "INR" | "USD" | "GBP" | "AED";
    monthly_fee: string;
    submitting: boolean;
  }>({
    course_id: courses[0]?.id || "",
    classes_per_week: "3",
    currency: "INR",
    monthly_fee: String(courses[0]?.monthly_fee_inr || 1800),
    submitting: false,
  });

  const [editingCourse, setEditingCourse] = useState<{
    id: string;
    monthly_fee_inr: string;
    monthly_fee_usd: string;
  } | null>(null);

  // Class scheduling form
  const [classForm, setClassForm] = useState({
    student_id: students[0]?.id || "",
    teacher_id: teachers[0]?.id || "",
    course_id: courses[0]?.id || "",
    title: "Quran Session",
    date: new Date().toISOString().slice(0, 10),
    start_time: "17:00",
    duration_minutes: "30",
    timezone: "UTC",
    meeting_provider: "zoom",
    meeting_link: "",
    repeat_weeks: "1",
  });

  // New Enrollment form
  const [enrollForm, setEnrollForm] = useState({
    student_id: students[0]?.id || "",
    course_id: courses[0]?.id || "",
    teacher_id: teachers[0]?.id || "",
    classes_per_week: "3",
    monthly_fee: "50",
    currency: "USD",
  });

  // New Invoice form
  const [invoiceForm, setInvoiceForm] = useState({
    student_id: students[0]?.id || "",
    amount: "50",
    currency: "USD",
    due_date: new Date().toISOString().slice(0, 10),
  });

  // New Course form
  const [courseForm, setCourseForm] = useState({
    title: "",
    slug: "",
    category: "Quran Recitation",
    short_description: "",
    suitable_age_group: "All Ages",
    learning_level: "Beginner",
    expected_duration: "6 months",
    class_frequency: "3 classes/week",
    teacher_eligibility: "Certified Qari / Alimah",
    monthly_fee_usd: "50",
    monthly_fee_inr: "2000",
  });

  // KPIs
  const activeStudents = students.filter(
    (s) => s.profile?.account_status !== "suspended"
  ).length;
  const activeTeachers = teachers.filter((t) => t.is_active).length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysClasses = classes.filter(
    (c) => c.scheduled_start_utc.slice(0, 10) === todayStr && c.status === "scheduled"
  ).length;
  const pendingTrials = trials.filter((t) => t.status === "pending").length;
  const newAdmissions = enrollments.filter((e) => e.status === "active").length;
  const monthlyRevenue = payments
    .filter((p) => p.status === "paid")
    .reduce((acc, p) => acc + Number(p.amount), 0);
  const outstandingFees = payments
    .filter((p) => p.status === "pending" || p.status === "overdue")
    .reduce((acc, p) => acc + Number(p.amount), 0);

  const tabs: NavTab[] = [
    { id: "overview", label: "KPI Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "trials", label: "Trial Bookings", icon: <CalendarPlus className="w-4 h-4" />, badge: pendingTrials },
    { id: "students", label: "Students", icon: <Users className="w-4 h-4" /> },
    { id: "teachers", label: "Teachers", icon: <GraduationCap className="w-4 h-4" /> },
    { id: "courses", label: "Courses", icon: <BookOpen className="w-4 h-4" /> },
    { id: "enrollments", label: "Enrollments", icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: "scheduling", label: "Global Scheduling", icon: <Calendar className="w-4 h-4" /> },
    { id: "payments", label: "Fees & Payments", icon: <CreditCard className="w-4 h-4" /> },
    { id: "operations", label: "Leaves & Enquiries", icon: <Mail className="w-4 h-4" /> },
  ];

  const markAllRead = async () => {
    const supabase = createClient();
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", profile.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleUpdateTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trialSchedule) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("trial_bookings")
      .update({
        assigned_teacher_id: trialSchedule.teacher_id || null,
        meeting_link: trialSchedule.meeting_link || null,
        status: trialSchedule.status,
        admin_notes: trialSchedule.admin_notes || null,
      })
      .eq("id", trialSchedule.id);
    if (!error) {
      setTrials((prev) =>
        prev.map((t) =>
          t.id === trialSchedule.id
            ? {
                ...t,
                assigned_teacher_id: trialSchedule.teacher_id || null,
                meeting_link: trialSchedule.meeting_link || null,
                status: trialSchedule.status as TrialBooking["status"],
                admin_notes: trialSchedule.admin_notes || null,
              }
            : t
        )
      );
      setStatusMsg("Trial follow-up & assignment saved.");
    }
  };

  const handleEnrollFromTrial = async () => {
    if (!trialSchedule) return;
    setTrialEnroll((prev) => ({ ...prev, submitting: true }));
    try {
      const res = await fetch("/api/admin/enroll-from-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trial_id: trialSchedule.id,
          course_id: trialEnroll.course_id,
          teacher_id: trialSchedule.teacher_id || null,
          classes_per_week: Number(trialEnroll.classes_per_week),
          monthly_fee: Number(trialEnroll.monthly_fee),
          currency: trialEnroll.currency,
          admin_notes: trialSchedule.admin_notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMsg(json.error || "Unable to enroll student from trial.");
      } else {
        setTrials((prev) =>
          prev.map((t) =>
            t.id === trialSchedule.id ? { ...t, status: "enrolled" } : t
          )
        );
        if (json.enrollment) {
          setEnrollments((prev) => [json.enrollment as Enrollment, ...prev]);
        }
        if (json.payment) {
          setPayments((prev) => [json.payment as PaymentRecord, ...prev]);
        }
        setTrialSchedule(null);
        setStatusMsg(
          "Student enrolled successfully! Active enrollment & first fee invoice created."
        );
      }
    } finally {
      setTrialEnroll((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleScheduleClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...classForm,
        duration_minutes: Number(classForm.duration_minutes),
        repeat_weeks: Number(classForm.repeat_weeks),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Unable to schedule class.");
    } else {
      setClasses((prev) => [...(json.classes || []), ...prev]);
      setStatusMsg(`Scheduled ${json.classes?.length || 1} class session(s).`);
    }
  };

  const handleCreateEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    const { data, error } = await supabase
      .from("enrollments")
      .insert({
        student_id: enrollForm.student_id,
        course_id: enrollForm.course_id,
        teacher_id: enrollForm.teacher_id || null,
        classes_per_week: Number(enrollForm.classes_per_week),
        monthly_fee: Number(enrollForm.monthly_fee),
        currency: enrollForm.currency,
        status: "active",
        start_date: new Date().toISOString().slice(0, 10),
      })
      .select("*")
      .single();
    if (!error && data) {
      setEnrollments([data as Enrollment, ...enrollments]);
      setStatusMsg("Student enrolled and teacher assigned.");
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    const { data, error } = await supabase
      .from("payments")
      .insert({
        student_id: invoiceForm.student_id,
        invoice_number: generateInvoiceNumber(),
        amount: Number(invoiceForm.amount),
        currency: invoiceForm.currency,
        due_date: invoiceForm.due_date,
        provider: "manual",
        status: "pending",
      })
      .select("*")
      .single();
    if (!error && data) {
      setPayments([data as PaymentRecord, ...payments]);
      setStatusMsg("Fee invoice created.");
    }
  };

  const handleMarkPaymentPaid = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("payments")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
        verified_by: profile.id,
      })
      .eq("id", id);
    if (!error) {
      setPayments((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: "paid" } : p))
      );
      setStatusMsg("Payment verified and marked as paid.");
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    const slug =
      courseForm.slug ||
      courseForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data, error } = await supabase
      .from("courses")
      .insert({
        title: courseForm.title,
        slug,
        category: courseForm.category,
        short_description: courseForm.short_description,
        description: courseForm.short_description,
        suitable_age_group: courseForm.suitable_age_group,
        learning_level: courseForm.learning_level,
        expected_duration: courseForm.expected_duration,
        class_frequency: courseForm.class_frequency,
        teacher_eligibility: courseForm.teacher_eligibility,
        monthly_fee_usd: Number(courseForm.monthly_fee_usd),
        monthly_fee_inr: Number(courseForm.monthly_fee_inr),
        is_active: true,
        display_order: courses.length + 1,
      })
      .select("*")
      .single();
    if (!error && data) {
      setCourses([...courses, data as Course]);
      setCourseForm({ ...courseForm, title: "", slug: "", short_description: "" });
      setStatusMsg("Course created.");
    }
  };

  const handleLeaveDecision = async (id: string, status: "approved" | "rejected") => {
    const supabase = createClient();
    await supabase
      .from("teacher_leaves")
      .update({ status, reviewed_by: profile.id, reviewed_at: new Date().toISOString() })
      .eq("id", id);
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    setStatusMsg(`Leave request ${status}.`);
  };

  const toggleTeacherActive = async (t: Teacher) => {
    const supabase = createClient();
    await supabase
      .from("teachers")
      .update({ is_active: !t.is_active })
      .eq("id", t.id);
    setTeachers((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, is_active: !t.is_active } : x))
    );
  };

  const filteredTrials = trials.filter(
    (t) =>
      t.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.enquiry_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardShell
      profile={profile}
      roleLabel="Super Admin Console"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Total Students", value: students.length },
              { label: "Active Students", value: activeStudents },
              { label: "Total Teachers", value: teachers.length },
              { label: "Active Teachers", value: activeTeachers },
              { label: "Today's Classes", value: todaysClasses },
              { label: "Pending Trial Requests", value: pendingTrials },
              { label: "Active Admissions", value: newAdmissions },
              { label: "Collected Revenue", value: formatCurrency(monthlyRevenue, "USD") },
              { label: "Outstanding Fees", value: formatCurrency(outstandingFees, "USD") },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30 shadow-sm"
              >
                <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                  {kpi.label}
                </span>
                <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "trials" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Trial Class Bookings ({filteredTrials.length})
            </h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#C6A15B] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search name, code, country..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-2 rounded-xl border border-[#C6A15B]/40 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => downloadCsv("trial_bookings.csv", filteredTrials as unknown as Record<string, unknown>[])}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#123D32]/30 text-xs font-semibold text-[#123D32]"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {trialSchedule && (() => {
            const activeTrial = trials.find((t) => t.id === trialSchedule.id);
            const cleanWa = (activeTrial?.whatsapp || "").replace(/[^0-9]/g, "");
            return (
              <div className="p-5 rounded-2xl bg-[#FAF8F0] border-2 border-[#C6A15B]/50 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C6A15B]/25 pb-3">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-[#C6A15B]">
                      {activeTrial?.enquiry_code}
                    </span>
                    <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
                      Filled Form Details &amp; Follow-Up: {activeTrial?.student_name}
                    </h3>
                  </div>
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#185B45] text-[#FAF8F0] text-xs font-semibold"
                    >
                      WhatsApp Family
                    </a>
                  )}
                </div>

                {/* All Filled Form Details */}
                {activeTrial && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs bg-white p-4 rounded-xl border border-[#C6A15B]/20">
                    <div>
                      <span className="text-[#242A27]/60 block">Parent / Guardian</span>
                      <strong>{activeTrial.parent_name || "Self (Adult)"}</strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Student &amp; Age</span>
                      <strong>
                        {activeTrial.student_name} ({activeTrial.student_age} yrs)
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Country &amp; Time Zone</span>
                      <strong>
                        {activeTrial.country} ({activeTrial.timezone})
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Email</span>
                      <strong>{activeTrial.email}</strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">WhatsApp</span>
                      <strong>{activeTrial.whatsapp}</strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Preferred Course</span>
                      <strong>{activeTrial.preferred_course_name}</strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Preferred Teacher</span>
                      <strong className="capitalize">
                        {activeTrial.preferred_teacher_gender.replace("_", " ")}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Preferred Days &amp; Time</span>
                      <strong>
                        {activeTrial.preferred_days.join(", ")} @{" "}
                        {activeTrial.preferred_time_slot}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#242A27]/60 block">Previous Experience</span>
                      <strong>{activeTrial.previous_experience || "None mentioned"}</strong>
                    </div>
                    {activeTrial.message && (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <span className="text-[#242A27]/60 block">Additional Message</span>
                        <p className="text-[#123D32] font-medium">{activeTrial.message}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 1: Trial Schedule & Follow-Up Notes */}
                <form onSubmit={handleUpdateTrial} className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#123D32]">
                    Step 1 — Trial Scheduling &amp; Follow-Up
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={trialSchedule.teacher_id}
                      onChange={(e) =>
                        setTrialSchedule({ ...trialSchedule, teacher_id: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border text-xs bg-white"
                    >
                      <option value="">Select Trial Teacher</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.profile?.full_name || t.id} ({t.gender})
                        </option>
                      ))}
                    </select>
                    <input
                      type="url"
                      placeholder="Zoom / Google Meet Link"
                      value={trialSchedule.meeting_link}
                      onChange={(e) =>
                        setTrialSchedule({ ...trialSchedule, meeting_link: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border text-xs bg-white"
                    />
                    <select
                      value={trialSchedule.status}
                      onChange={(e) =>
                        setTrialSchedule({ ...trialSchedule, status: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border text-xs bg-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Admin Follow-Up Notes (e.g., Called parent on WhatsApp, trial scheduled for 6 PM)"
                    value={trialSchedule.admin_notes}
                    onChange={(e) =>
                      setTrialSchedule({ ...trialSchedule, admin_notes: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border text-xs bg-white"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                    >
                      Save Follow-Up
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrialSchedule(null)}
                      className="px-4 py-2 rounded-lg border text-xs bg-white"
                    >
                      Close
                    </button>
                  </div>
                </form>

                {/* Step 2: Convert Trial -> Enroll Student */}
                {activeTrial?.status !== "enrolled" && (
                  <div className="pt-4 border-t border-[#C6A15B]/30 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#185B45]">
                      Step 2 — Convert &amp; Enroll Student
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <select
                        value={trialEnroll.course_id}
                        onChange={(e) => {
                          const c = courses.find((x) => x.id === e.target.value);
                          setTrialEnroll((prev) => ({
                            ...prev,
                            course_id: e.target.value,
                            monthly_fee: c
                              ? String(
                                  prev.currency === "INR"
                                    ? c.monthly_fee_inr
                                    : c.monthly_fee_usd
                                )
                              : prev.monthly_fee,
                          }));
                        }}
                        className="px-3 py-2 rounded-lg border text-xs bg-white"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      <select
                        value={trialEnroll.classes_per_week}
                        onChange={(e) =>
                          setTrialEnroll({
                            ...trialEnroll,
                            classes_per_week: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-lg border text-xs bg-white"
                      >
                        <option value="2">2 classes / week</option>
                        <option value="3">3 classes / week</option>
                        <option value="5">5 classes / week</option>
                      </select>
                      <select
                        value={trialEnroll.currency}
                        onChange={(e) => {
                          const curr = e.target.value as "INR" | "USD" | "GBP" | "AED";
                          const c = courses.find((x) => x.id === trialEnroll.course_id);
                          setTrialEnroll((prev) => ({
                            ...prev,
                            currency: curr,
                            monthly_fee: c
                              ? String(
                                  curr === "INR" ? c.monthly_fee_inr : c.monthly_fee_usd
                                )
                              : prev.monthly_fee,
                          }));
                        }}
                        className="px-3 py-2 rounded-lg border text-xs bg-white"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="AED">AED</option>
                      </select>
                      <input
                        type="number"
                        value={trialEnroll.monthly_fee}
                        onChange={(e) =>
                          setTrialEnroll({ ...trialEnroll, monthly_fee: e.target.value })
                        }
                        placeholder="Monthly Fee"
                        className="px-3 py-2 rounded-lg border text-xs bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={trialEnroll.submitting}
                      onClick={handleEnrollFromTrial}
                      className="px-5 py-2.5 rounded-lg bg-[#C6A15B] text-[#082F26] text-xs font-bold hover:bg-[#DFC388] disabled:opacity-50"
                    >
                      {trialEnroll.submitting
                        ? "Enrolling Student..."
                        : "Enroll Student & Generate First Invoice"}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {filteredTrials.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No trial bookings found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#C6A15B]/30 uppercase text-[#242A27]/60">
                    <th className="py-2.5">Code</th>
                    <th className="py-2.5">Student</th>
                    <th className="py-2.5">Course</th>
                    <th className="py-2.5">Pref. Teacher</th>
                    <th className="py-2.5">Time / TZ</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrials.map((tr) => (
                    <tr key={tr.id} className="border-b border-[#C6A15B]/15">
                      <td className="py-3 font-mono font-bold text-[#123D32]">
                        {tr.enquiry_code}
                      </td>
                      <td className="py-3">
                        <p className="font-semibold">{tr.student_name} ({tr.student_age}y)</p>
                        <p className="text-[#242A27]/65">{tr.country} • {tr.whatsapp}</p>
                      </td>
                      <td className="py-3">{tr.preferred_course_name}</td>
                      <td className="py-3 capitalize">
                        {tr.preferred_teacher_gender.replace("_", " ")}
                      </td>
                      <td className="py-3">
                        {tr.preferred_time_slot} ({tr.timezone})
                      </td>
                      <td className="py-3 capitalize font-semibold">{tr.status}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => {
                            const matchedCourse =
                              courses.find(
                                (c) =>
                                  c.id === tr.preferred_course_id ||
                                  c.title === tr.preferred_course_name
                              ) || courses[0];
                            const isIndia =
                              tr.country.toLowerCase() === "india";
                            setTrialEnroll((prev) => ({
                              ...prev,
                              course_id: matchedCourse?.id || prev.course_id,
                              currency: isIndia ? "INR" : "USD",
                              monthly_fee: matchedCourse
                                ? String(
                                    isIndia
                                      ? matchedCourse.monthly_fee_inr
                                      : matchedCourse.monthly_fee_usd
                                  )
                                : prev.monthly_fee,
                            }));
                            setTrialSchedule({
                              id: tr.id,
                              teacher_id: tr.assigned_teacher_id || "",
                              meeting_link: tr.meeting_link || "",
                              status: tr.status,
                              admin_notes: tr.admin_notes || "",
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#123D32] text-[#FAF8F0] font-semibold whitespace-nowrap"
                        >
                          Details &amp; Follow Up
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "students" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Students Directory ({students.length})
            </h2>
            <button
              type="button"
              onClick={() => downloadCsv("students.csv", students as unknown as Record<string, unknown>[])}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
          {students.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No students registered yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {students.map((st) => (
                <div key={st.id} className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25">
                  <p className="font-bold text-[#123D32]">
                    {st.profile?.full_name || "Student"}
                  </p>
                  <p className="text-xs text-[#242A27]/75">
                    {st.profile?.email} • {st.timezone}
                  </p>
                  <p className="text-xs text-[#185B45] mt-1">
                    Level: {st.learning_level} {st.is_minor ? "• Minor (Guardian Protected)" : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "teachers" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Teachers Management ({teachers.length})
          </h2>
          {teachers.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No teachers added yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teachers.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex justify-between items-start"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">
                      {t.profile?.full_name || "Teacher"} ({t.gender})
                    </p>
                    <p className="text-xs text-[#242A27]/75">
                      {t.qualifications || "Qualified Instructor"} • {t.timezone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleTeacherActive(t)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      t.is_active
                        ? "bg-[#185B45] text-[#FAF8F0]"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {t.is_active ? "Active" : "Inactive"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "courses" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCourse}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Add New Course
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Course Title"
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <input
                type="number"
                required
                placeholder="Monthly Fee USD"
                value={courseForm.monthly_fee_usd}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, monthly_fee_usd: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <input
                type="number"
                required
                placeholder="Monthly Fee INR"
                value={courseForm.monthly_fee_inr}
                onChange={(e) =>
                  setCourseForm({ ...courseForm, monthly_fee_inr: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Short Description"
              value={courseForm.short_description}
              onChange={(e) =>
                setCourseForm({ ...courseForm, short_description: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
            >
              Create Course
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Active Curriculum &amp; Price List ({courses.length})
            </h3>
            {courses.map((c) => {
              const isEditing = editingCourse?.id === c.id;
              return (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#123D32]">{c.title}</p>
                    <p className="text-xs text-[#242A27]/75">
                      ₹{Number(c.monthly_fee_inr).toLocaleString("en-IN")}/mo (INR) • $
                      {c.monthly_fee_usd}/mo (USD)
                    </p>
                  </div>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        value={editingCourse.monthly_fee_inr}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            monthly_fee_inr: e.target.value,
                          })
                        }
                        placeholder="INR ₹"
                        className="w-24 px-2.5 py-1.5 rounded-lg border text-xs bg-white"
                      />
                      <input
                        type="number"
                        value={editingCourse.monthly_fee_usd}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            monthly_fee_usd: e.target.value,
                          })
                        }
                        placeholder="USD $"
                        className="w-24 px-2.5 py-1.5 rounded-lg border text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const supabase = createClient();
                          const inr = Number(editingCourse.monthly_fee_inr);
                          const usd = Number(editingCourse.monthly_fee_usd);
                          const { error } = await supabase
                            .from("courses")
                            .update({ monthly_fee_inr: inr, monthly_fee_usd: usd })
                            .eq("id", c.id);
                          if (!error) {
                            setCourses((prev) =>
                              prev.map((x) =>
                                x.id === c.id
                                  ? { ...x, monthly_fee_inr: inr, monthly_fee_usd: usd }
                                  : x
                              )
                            );
                            setEditingCourse(null);
                            setStatusMsg(`Updated price for ${c.title}.`);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCourse(null)}
                        className="px-2.5 py-1.5 rounded-lg border text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCourse({
                            id: c.id,
                            monthly_fee_inr: String(c.monthly_fee_inr),
                            monthly_fee_usd: String(c.monthly_fee_usd),
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#123D32]/30 text-xs font-semibold text-[#123D32] hover:bg-[#123D32]/5"
                      >
                        Edit Price
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const supabase = createClient();
                          const nextActive = !c.is_active;
                          await supabase
                            .from("courses")
                            .update({ is_active: nextActive })
                            .eq("id", c.id);
                          setCourses((prev) =>
                            prev.map((x) =>
                              x.id === c.id ? { ...x, is_active: nextActive } : x
                            )
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          c.is_active
                            ? "bg-[#185B45]/15 text-[#185B45]"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {c.is_active ? "Published" : "Hidden"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "enrollments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateEnrollment}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              New Enrollment &amp; Teacher Assignment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={enrollForm.student_id}
                onChange={(e) =>
                  setEnrollForm({ ...enrollForm, student_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.profile?.full_name || s.id}
                  </option>
                ))}
              </select>
              <select
                value={enrollForm.course_id}
                onChange={(e) =>
                  setEnrollForm({ ...enrollForm, course_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <select
                value={enrollForm.teacher_id}
                onChange={(e) =>
                  setEnrollForm({ ...enrollForm, teacher_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.profile?.full_name || t.id}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={students.length === 0 || courses.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold disabled:opacity-50"
            >
              Create Enrollment
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Enrollments ({enrollments.length})
            </h3>
            {enrollments.map((e) => (
              <div key={e.id} className="p-3.5 rounded-xl bg-[#FAF8F0] flex justify-between text-xs">
                <span>
                  Student: {e.student_id.slice(0, 8)} • Course: {e.course_id.slice(0, 8)}
                </span>
                <span className="font-bold uppercase text-[#185B45]">{e.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "scheduling" && (
        <div className="space-y-6">
          <form
            onSubmit={handleScheduleClass}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Global Class Scheduling (Conflict-Checked)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={classForm.student_id}
                onChange={(e) =>
                  setClassForm({ ...classForm, student_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.profile?.full_name || s.id}
                  </option>
                ))}
              </select>
              <select
                value={classForm.teacher_id}
                onChange={(e) =>
                  setClassForm({ ...classForm, teacher_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.profile?.full_name || t.id}
                  </option>
                ))}
              </select>
              <select
                value={classForm.course_id}
                onChange={(e) =>
                  setClassForm({ ...classForm, course_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={classForm.date}
                onChange={(e) => setClassForm({ ...classForm, date: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <input
                type="time"
                required
                value={classForm.start_time}
                onChange={(e) =>
                  setClassForm({ ...classForm, start_time: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <select
                value={classForm.timezone}
                onChange={(e) =>
                  setClassForm({ ...classForm, timezone: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {SUPPORTED_TIMEZONES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <input
                type="url"
                placeholder="Zoom / Google Meet Link"
                value={classForm.meeting_link}
                onChange={(e) =>
                  setClassForm({ ...classForm, meeting_link: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm sm:col-span-2"
              />
              <select
                value={classForm.repeat_weeks}
                onChange={(e) =>
                  setClassForm({ ...classForm, repeat_weeks: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                <option value="1">Single Class</option>
                <option value="4">Weekly (4 Weeks)</option>
                <option value="8">Weekly (8 Weeks)</option>
                <option value="12">Weekly (12 Weeks)</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={students.length === 0 || teachers.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold disabled:opacity-50"
            >
              Schedule Class(es)
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Scheduled Classes ({classes.length})
            </h3>
            {classes.slice(0, 15).map((cls) => (
              <div
                key={cls.id}
                className="p-3.5 rounded-xl bg-[#FAF8F0] flex justify-between items-center text-xs"
              >
                <div>
                  <p className="font-bold text-[#123D32]">{cls.title}</p>
                  <p>{formatInTimezone(cls.scheduled_start_utc, tz)}</p>
                </div>
                <span className="capitalize font-semibold">{cls.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "payments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateInvoice}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Create Fee Invoice
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={invoiceForm.student_id}
                onChange={(e) =>
                  setInvoiceForm({ ...invoiceForm, student_id: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.profile?.full_name || s.id}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                value={invoiceForm.amount}
                onChange={(e) =>
                  setInvoiceForm({ ...invoiceForm, amount: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <select
                value={invoiceForm.currency}
                onChange={(e) =>
                  setInvoiceForm({ ...invoiceForm, currency: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm bg-white"
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="GBP">GBP</option>
                <option value="AED">AED</option>
              </select>
              <input
                type="date"
                required
                value={invoiceForm.due_date}
                onChange={(e) =>
                  setInvoiceForm({ ...invoiceForm, due_date: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={students.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold disabled:opacity-50"
            >
              Generate Invoice
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
                Payment Records ({payments.length})
              </h3>
              <button
                type="button"
                onClick={() => downloadCsv("payments.csv", payments as unknown as Record<string, unknown>[])}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
            {payments.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-[#FAF8F0] flex justify-between items-center text-xs"
              >
                <div>
                  <p className="font-bold text-[#123D32]">
                    {p.invoice_number} — {formatCurrency(p.amount, p.currency)}
                  </p>
                  <p className="capitalize">Status: {p.status}</p>
                </div>
                {p.status !== "paid" && (
                  <button
                    type="button"
                    onClick={() => handleMarkPaymentPaid(p.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#185B45] text-[#FAF8F0] font-semibold"
                  >
                    Verify &amp; Mark Paid
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "operations" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Teacher Leave Requests ({leaves.length})
            </h2>
            {leaves.map((l) => (
              <div
                key={l.id}
                className="p-3.5 rounded-xl bg-[#FAF8F0] flex justify-between items-center text-xs"
              >
                <div>
                  <p className="font-bold">
                    {l.start_date} to {l.end_date}
                  </p>
                  <p className="text-[#242A27]/75">{l.reason}</p>
                </div>
                {l.status === "pending" ? (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLeaveDecision(l.id, "approved")}
                      className="p-1.5 rounded bg-[#185B45] text-white"
                      aria-label="Approve"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLeaveDecision(l.id, "rejected")}
                      className="p-1.5 rounded bg-red-600 text-white"
                      aria-label="Reject"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="capitalize font-bold">{l.status}</span>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Contact Enquiries ({enquiries.length})
            </h2>
            {enquiries.map((eq) => (
              <div key={eq.id} className="p-3.5 rounded-xl bg-[#FAF8F0] space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-[#123D32]">{eq.subject}</span>
                  <span className="capitalize">{eq.status}</span>
                </div>
                <p className="text-[#242A27]/75">
                  From: {eq.name} ({eq.email})
                </p>
                <p>{eq.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
