"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Calendar,
  Users,
  ClipboardCheck,
  BookOpen,
  TrendingUp,
  CalendarOff,
  User,
  Video,
  Plus,
} from "lucide-react";
import { DashboardShell, type NavTab } from "@/components/dashboard/DashboardShell";
import { formatInTimezone } from "@/lib/timezone";
import { createClient } from "@/lib/supabase/client";
import type {
  Profile,
  Teacher,
  Enrollment,
  ClassSession,
  HomeworkItem,
  ProgressReport,
  TeacherLeave,
  NotificationItem,
  AttendanceStatus,
} from "@/types/database";

interface Props {
  profile: Profile;
  teacher: Teacher | null;
  enrollments: Enrollment[];
  classes: ClassSession[];
  homework: HomeworkItem[];
  progressReports: ProgressReport[];
  leaves: TeacherLeave[];
  notifications: NotificationItem[];
}

export function TeacherDashboardClient({
  profile,
  teacher,
  enrollments,
  classes: initialClasses,
  homework: initialHomework,
  progressReports: initialProgress,
  leaves: initialLeaves,
  notifications: initialNotifications,
}: Props) {
  const [activeTab, setActiveTab] = useState("overview");
  const [classes, setClasses] = useState(initialClasses);
  const [homework, setHomework] = useState(initialHomework);
  const [progressReports, setProgressReports] = useState(initialProgress);
  const [leaves, setLeaves] = useState(initialLeaves);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const tz = teacher?.timezone || profile.timezone || "UTC";

  // Homework form
  const [hwForm, setHwForm] = useState({
    student_id: enrollments[0]?.student_id || "",
    course_id: enrollments[0]?.course_id || "",
    title: "",
    description: "",
    due_date: "",
  });

  // Progress form
  const [prForm, setPrForm] = useState({
    student_id: enrollments[0]?.student_id || "",
    course_id: enrollments[0]?.course_id || "",
    surah_or_lesson: "",
    ayah_range: "",
    tajweed_score: "8",
    memorization_score: "8",
    fluency_score: "8",
    remarks: "",
  });

  // Leave form
  const [leaveForm, setLeaveForm] = useState({
    start_date: "",
    end_date: "",
    reason: "",
  });

  // Teacher profile availability
  const [availableDays, setAvailableDays] = useState<string[]>(
    teacher?.available_days || []
  );

  const upcomingClasses = classes.filter(
    (c) => c.status === "scheduled" || c.status === "in_progress"
  );

  const tabs: NavTab[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "classes", label: "Timetable & Classes", icon: <Calendar className="w-4 h-4" />, badge: upcomingClasses.length },
    { id: "students", label: "Assigned Students", icon: <Users className="w-4 h-4" />, badge: enrollments.length },
    { id: "attendance", label: "Mark Attendance", icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: "homework", label: "Homework", icon: <BookOpen className="w-4 h-4" /> },
    { id: "progress", label: "Progress Reports", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "leaves", label: "Leave Requests", icon: <CalendarOff className="w-4 h-4" /> },
    { id: "profile", label: "Teacher Profile", icon: <User className="w-4 h-4" /> },
  ];

  const markAllRead = async () => {
    const supabase = createClient();
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", profile.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleMarkAttendance = async (cls: ClassSession, status: AttendanceStatus) => {
    if (!teacher) return;
    const supabase = createClient();
    const { error } = await supabase.from("attendance").upsert(
      {
        class_id: cls.id,
        student_id: cls.student_id,
        teacher_id: teacher.id,
        status,
        marked_by: profile.id,
        marked_at: new Date().toISOString(),
      },
      { onConflict: "class_id" }
    );
    if (!error) {
      await fetch(`/api/classes/${cls.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
      setClasses((prev) =>
        prev.map((c) => (c.id === cls.id ? { ...c, status: "completed" } : c))
      );
      setStatusMsg(`Attendance marked as "${status}" for ${cls.title}.`);
    }
  };

  const handleAssignHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher || !hwForm.student_id) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("homework")
      .insert({
        student_id: hwForm.student_id,
        teacher_id: teacher.id,
        course_id: hwForm.course_id,
        title: hwForm.title,
        description: hwForm.description,
        due_date: hwForm.due_date,
        status: "assigned",
      })
      .select("*")
      .single();
    if (!error && data) {
      setHomework([data as HomeworkItem, ...homework]);
      setHwForm({ ...hwForm, title: "", description: "", due_date: "" });
      setStatusMsg("Homework assigned.");
    }
  };

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher || !prForm.student_id) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("progress_reports")
      .insert({
        student_id: prForm.student_id,
        teacher_id: teacher.id,
        course_id: prForm.course_id,
        surah_or_lesson: prForm.surah_or_lesson,
        ayah_range: prForm.ayah_range || null,
        tajweed_score: Number(prForm.tajweed_score),
        memorization_score: Number(prForm.memorization_score),
        fluency_score: Number(prForm.fluency_score),
        remarks: prForm.remarks,
      })
      .select("*")
      .single();
    if (!error && data) {
      setProgressReports([data as ProgressReport, ...progressReports]);
      setPrForm({ ...prForm, surah_or_lesson: "", ayah_range: "", remarks: "" });
      setStatusMsg("Progress report saved.");
    }
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("teacher_leaves")
      .insert({
        teacher_id: teacher.id,
        start_date: leaveForm.start_date,
        end_date: leaveForm.end_date,
        reason: leaveForm.reason,
        status: "pending",
      })
      .select("*")
      .single();
    if (!error && data) {
      setLeaves([data as TeacherLeave, ...leaves]);
      setLeaveForm({ start_date: "", end_date: "", reason: "" });
      setStatusMsg("Leave request submitted for admin approval.");
    }
  };

  const toggleDay = (day: string) => {
    setAvailableDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const saveAvailability = async () => {
    if (!teacher) return;
    const supabase = createClient();
    await supabase
      .from("teachers")
      .update({ available_days: availableDays })
      .eq("id", teacher.id);
    setStatusMsg("Available days updated.");
  };

  return (
    <DashboardShell
      profile={profile}
      roleLabel="Teacher Portal"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30">
              <span className="text-xs uppercase text-[#242A27]/60">Assigned Students</span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {enrollments.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30">
              <span className="text-xs uppercase text-[#242A27]/60">Upcoming Classes</span>
              <p className="font-serif-display text-3xl font-bold text-[#123D32] mt-1">
                {upcomingClasses.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30">
              <span className="text-xs uppercase text-[#242A27]/60">Homework Assigned</span>
              <p className="font-serif-display text-3xl font-bold text-[#C6A15B] mt-1">
                {homework.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#C6A15B]/30">
              <span className="text-xs uppercase text-[#242A27]/60">Progress Reports</span>
              <p className="font-serif-display text-3xl font-bold text-[#185B45] mt-1">
                {progressReports.length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Upcoming Teaching Schedule ({tz})
            </h2>
            {upcomingClasses.length === 0 ? (
              <p className="text-sm text-[#242A27]/70">No upcoming classes scheduled.</p>
            ) : (
              <div className="space-y-3">
                {upcomingClasses.slice(0, 6).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#123D32]">{cls.title}</p>
                      <p className="text-xs text-[#242A27]/75">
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
                        <Video className="w-3.5 h-3.5 text-[#C6A15B]" /> Open Class
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "classes" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            All Scheduled Classes ({tz})
          </h2>
          {classes.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No classes found.</p>
          ) : (
            <div className="space-y-3">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-xl border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">{cls.title}</p>
                    <p className="text-xs text-[#242A27]/75">
                      {formatInTimezone(cls.scheduled_start_utc, tz)} •{" "}
                      <span className="capitalize font-semibold">{cls.status}</span>
                    </p>
                  </div>
                  {cls.meeting_link && cls.status === "scheduled" && (
                    <a
                      href={cls.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                    >
                      <Video className="w-3.5 h-3.5 text-[#C6A15B]" /> Open Class
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "students" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Assigned Students
          </h2>
          {enrollments.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No students assigned yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrollments.map((enr) => (
                <div
                  key={enr.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 space-y-1"
                >
                  <p className="font-bold text-[#123D32]">
                    {enr.student?.profile?.full_name || "Assigned Student"}
                  </p>
                  <p className="text-xs text-[#242A27]/75">
                    Course: {enr.course?.title || "Quran Course"} • {enr.classes_per_week}x/week
                  </p>
                  <p className="text-xs text-[#185B45] font-semibold capitalize">
                    Status: {enr.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "attendance" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Mark Class Attendance
          </h2>
          {classes.length === 0 ? (
            <p className="text-sm text-[#242A27]/70">No classes available to mark.</p>
          ) : (
            <div className="space-y-3">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#123D32]">{cls.title}</p>
                    <p className="text-xs text-[#242A27]/75">
                      {formatInTimezone(cls.scheduled_start_utc, tz)} •{" "}
                      <span className="capitalize">{cls.status}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["present", "late", "absent", "excused"] as AttendanceStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleMarkAttendance(cls, st)}
                          className="px-3 py-1.5 rounded-lg border border-[#123D32]/30 bg-white text-xs font-semibold capitalize hover:bg-[#123D32] hover:text-[#FAF8F0] transition-colors"
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "homework" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAssignHomework}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Assign Homework
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                value={hwForm.student_id}
                onChange={(e) => {
                  const enr = enrollments.find((x) => x.student_id === e.target.value);
                  setHwForm({
                    ...hwForm,
                    student_id: e.target.value,
                    course_id: enr?.course_id || hwForm.course_id,
                  });
                }}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm bg-white"
              >
                {enrollments.map((enr) => (
                  <option key={enr.id} value={enr.student_id}>
                    {enr.student?.profile?.full_name || enr.student_id} ({enr.course?.title})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Homework Title"
                value={hwForm.title}
                onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
              <input
                type="date"
                required
                value={hwForm.due_date}
                onChange={(e) => setHwForm({ ...hwForm, due_date: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Instructions (e.g., Practice Surah Al-Mulk verses 1–10 with Ghunnah)"
              value={hwForm.description}
              onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
            />
            <button
              type="submit"
              disabled={enrollments.length === 0}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold disabled:opacity-50"
            >
              <Plus className="w-4 h-4 text-[#C6A15B]" /> Assign Homework
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Recent Homework
            </h3>
            {homework.map((hw) => (
              <div key={hw.id} className="p-3.5 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/20">
                <div className="flex justify-between">
                  <span className="font-bold text-sm text-[#123D32]">{hw.title}</span>
                  <span className="text-xs capitalize font-semibold">{hw.status}</span>
                </div>
                <p className="text-xs text-[#242A27]/80 mt-1">{hw.description}</p>
                {hw.student_submission_notes && (
                  <p className="text-xs text-[#185B45] mt-1">
                    Student note: {hw.student_submission_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "progress" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddProgress}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Record Student Progress Report
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                value={prForm.student_id}
                onChange={(e) => {
                  const enr = enrollments.find((x) => x.student_id === e.target.value);
                  setPrForm({
                    ...prForm,
                    student_id: e.target.value,
                    course_id: enr?.course_id || prForm.course_id,
                  });
                }}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm bg-white"
              >
                {enrollments.map((enr) => (
                  <option key={enr.id} value={enr.student_id}>
                    {enr.student?.profile?.full_name || enr.student_id}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Surah / Lesson (e.g., Surah Yaseen)"
                value={prForm.surah_or_lesson}
                onChange={(e) => setPrForm({ ...prForm, surah_or_lesson: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
              <input
                type="text"
                placeholder="Ayah Range (e.g., 1-20)"
                value={prForm.ayah_range}
                onChange={(e) => setPrForm({ ...prForm, ayah_range: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#123D32]">Tajweed (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={prForm.tajweed_score}
                  onChange={(e) => setPrForm({ ...prForm, tajweed_score: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#123D32]">Memorization (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={prForm.memorization_score}
                  onChange={(e) => setPrForm({ ...prForm, memorization_score: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#123D32]">Fluency (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={prForm.fluency_score}
                  onChange={(e) => setPrForm({ ...prForm, fluency_score: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
              </div>
            </div>
            <textarea
              rows={2}
              placeholder="Teacher feedback & remarks"
              value={prForm.remarks}
              onChange={(e) => setPrForm({ ...prForm, remarks: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
            />
            <button
              type="submit"
              disabled={enrollments.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold disabled:opacity-50"
            >
              Save Progress Report
            </button>
          </form>
        </div>
      )}

      {activeTab === "leaves" && (
        <div className="space-y-6">
          <form
            onSubmit={handleRequestLeave}
            className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Request Leave
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="date"
                required
                value={leaveForm.start_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
              <input
                type="date"
                required
                value={leaveForm.end_date}
                onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Reason for leave"
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
            >
              Submit Leave Request
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Leave History
            </h3>
            {leaves.map((l) => (
              <div key={l.id} className="p-3.5 rounded-xl bg-[#FAF8F0] flex justify-between">
                <div>
                  <p className="font-semibold text-sm text-[#123D32]">
                    {l.start_date} to {l.end_date}
                  </p>
                  <p className="text-xs text-[#242A27]/75">{l.reason}</p>
                </div>
                <span className="text-xs font-bold uppercase text-[#185B45]">
                  {l.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-5 max-w-2xl">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Teacher Profile &amp; Availability
          </h2>
          {teacher ? (
            <div className="space-y-4 text-sm">
              <p>
                <strong>Gender:</strong> <span className="capitalize">{teacher.gender}</span>
              </p>
              <p>
                <strong>Qualifications:</strong> {teacher.qualifications || "—"}
              </p>
              <p>
                <strong>Experience:</strong> {teacher.experience_years ?? 0} years
              </p>
              <p>
                <strong>Languages:</strong> {teacher.languages.join(", ")}
              </p>
              <div>
                <p className="font-semibold text-[#123D32] mb-2">Available Days</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        availableDays.includes(d)
                          ? "bg-[#123D32] text-[#FAF8F0]"
                          : "bg-[#FAF8F0] text-[#123D32]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={saveAvailability}
                  className="px-4 py-2 rounded-xl bg-[#123D32] text-[#FAF8F0] text-xs font-bold"
                >
                  Save Availability
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#242A27]/70">Teacher profile not linked yet.</p>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
