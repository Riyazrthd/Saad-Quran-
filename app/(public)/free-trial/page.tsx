"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Calendar, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { CANONICAL_COURSES } from "@/lib/data/courses";
import { SUPPORTED_TIMEZONES, detectBrowserTimezone } from "@/lib/timezone";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const COUNTRIES = [
  "India",
  "United Kingdom",
  "United States",
  "United Arab Emirates",
  "Saudi Arabia",
  "Canada",
  "Australia",
  "Other",
];

function FreeTrialFormInner() {
  const searchParams = useSearchParams();
  const initialCourseSlug = searchParams.get("course") || "";

  const matchedCourse =
    CANONICAL_COURSES.find((c) => c.slug === initialCourseSlug) || CANONICAL_COURSES[0];

  const [form, setForm] = useState({
    parent_name: "",
    student_name: "",
    student_age: "10",
    country: "United Kingdom",
    email: "",
    whatsapp: "",
    preferred_course_id: matchedCourse.id,
    preferred_course_name: matchedCourse.title,
    preferred_teacher_gender: "no_preference",
    preferred_days: ["Monday", "Wednesday", "Friday"] as string[],
    preferred_time_slot: "17:00",
    timezone: "UTC",
    previous_experience: "",
    message: "",
    guardian_consent: false,
    website: "", // honeypot
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    enquiry_code: string;
    student_name: string;
    course: string;
  } | null>(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, timezone: detectBrowserTimezone() }));
  }, []);

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      preferred_days: prev.preferred_days.includes(day)
        ? prev.preferred_days.filter((d) => d !== day)
        : [...prev.preferred_days, day],
    }));
  };

  const handleCourseChange = (title: string) => {
    const found = CANONICAL_COURSES.find((c) => c.title === title);
    setForm((prev) => ({
      ...prev,
      preferred_course_name: title,
      preferred_course_id: found ? found.id : "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/trial-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          student_age: Number(form.student_age),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Unable to submit trial request.");
      } else {
        setConfirmation({
          enquiry_code: json.enquiry_code,
          student_name: form.student_name,
          course: form.preferred_course_name,
        });
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="bg-white rounded-2xl p-8 sm:p-12 border-2 border-[#C6A15B]/50 shadow-lg text-center space-y-5 max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#185B45]/15 text-[#185B45] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
          Trial Booking Confirmed
        </span>
        <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#123D32]">
          JazakAllahu Khayran!
        </h2>
        <p className="text-sm sm:text-base text-[#242A27]/80 leading-relaxed">
          Your free trial class request for <strong>{confirmation.student_name}</strong>{" "}
          ({confirmation.course}) has been received.
        </p>
        <div className="bg-[#FAF8F0] rounded-xl p-5 border border-[#C6A15B]/30 inline-block">
          <span className="text-xs uppercase tracking-wider text-[#242A27]/60 block">
            Your Unique Enquiry ID
          </span>
          <span className="font-mono text-2xl font-bold text-[#123D32]">
            {confirmation.enquiry_code}
          </span>
        </div>
        <p className="text-xs text-[#242A27]/70">
          Our admissions coordinator will assign a qualified teacher and send your live
          meeting link via email and WhatsApp.
        </p>
        <div className="pt-3 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-[#123D32] text-[#FAF8F0] text-sm font-semibold hover:bg-[#185B45]"
          >
            Return to Homepage
          </Link>
          <Link
            href="/courses"
            className="px-6 py-3 rounded-xl border border-[#123D32]/30 text-[#123D32] text-sm font-semibold hover:bg-[#123D32]/5"
          >
            Explore Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-6 sm:p-10 border border-[#C6A15B]/35 shadow-md space-y-6"
    >
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Parent / Guardian Name {Number(form.student_age) < 18 ? "*" : "(if applicable)"}
          </label>
          <input
            type="text"
            required={Number(form.student_age) < 18}
            value={form.parent_name}
            onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
            placeholder="Full name of parent or guardian"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={form.student_name}
            onChange={(e) => setForm({ ...form, student_name: e.target.value })}
            placeholder="Student full name"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Student Age *
          </label>
          <input
            type="number"
            min={3}
            max={100}
            required
            value={form.student_age}
            onChange={(e) => setForm({ ...form, student_age: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Country *
          </label>
          <select
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 bg-white focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            WhatsApp Number (with country code) *
          </label>
          <input
            type="tel"
            required
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="+44 7700 900077"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Preferred Course *
          </label>
          <select
            value={form.preferred_course_name}
            onChange={(e) => handleCourseChange(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 bg-white focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          >
            {CANONICAL_COURSES.map((c) => (
              <option key={c.id} value={c.title}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Preferred Teacher Gender *
          </label>
          <select
            value={form.preferred_teacher_gender}
            onChange={(e) =>
              setForm({ ...form, preferred_teacher_gender: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 bg-white focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          >
            <option value="male">Male Teacher</option>
            <option value="female">Female Teacher</option>
            <option value="no_preference">No Preference</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Preferred Class Timing (Local Time) *
          </label>
          <input
            type="time"
            required
            value={form.preferred_time_slot}
            onChange={(e) => setForm({ ...form, preferred_time_slot: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Time Zone *
          </label>
          <select
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 bg-white focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          >
            {SUPPORTED_TIMEZONES.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
            {!SUPPORTED_TIMEZONES.some((t) => t.value === form.timezone) && (
              <option value={form.timezone}>{form.timezone}</option>
            )}
          </select>
        </div>
      </div>

      {/* Preferred Days */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-2">
          Preferred Days *
        </label>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((day) => {
            const active = form.preferred_days.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#123D32] text-[#FAF8F0] border-[#123D32]"
                    : "bg-[#FAF8F0] text-[#242A27] border-[#C6A15B]/35 hover:border-[#123D32]"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Previous Quran Learning Experience
          </label>
          <input
            type="text"
            value={form.previous_experience}
            onChange={(e) =>
              setForm({ ...form, previous_experience: e.target.value })
            }
            placeholder="e.g., Complete beginner, knows Arabic letters, Juz Amma"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1.5">
            Additional Message
          </label>
          <input
            type="text"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Any specific goals or language preference"
            className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 focus:outline-none focus:ring-2 focus:ring-[#123D32]/30 text-sm"
          />
        </div>
      </div>

      {/* Guardian Consent */}
      <div className="rounded-xl bg-[#FAF8F0] p-4 border border-[#C6A15B]/30">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.guardian_consent}
            onChange={(e) => setForm({ ...form, guardian_consent: e.target.checked })}
            className="mt-1 w-4 h-4 accent-[#123D32]"
          />
          <span className="text-xs sm:text-sm text-[#242A27]/85 leading-relaxed">
            <strong>Parent / Guardian Consent &amp; Safeguarding Confirmation:</strong>{" "}
            I confirm that I am the parent/legal guardian (or an adult student aged 18+),
            consent to this trial class booking, and agree to the{" "}
            <Link href="/child-safeguarding" className="text-[#123D32] underline">
              Child Safeguarding Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="text-[#123D32] underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting || form.preferred_days.length === 0}
        className="w-full py-4 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-base hover:bg-[#185B45] disabled:opacity-60 flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Submitting Your Request...
          </>
        ) : (
          <>
            <Calendar className="w-5 h-5 text-[#C6A15B]" />
            BOOK YOUR FREE TRIAL CLASS
          </>
        )}
      </button>
    </form>
  );
}

export default function FreeTrialPage() {
  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-14 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            <ShieldCheck className="w-4 h-4" /> 100% Free 1-on-1 Assessment
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Book Your Free Trial Class
          </h1>
          <p className="text-sm sm:text-base text-[#FAF8F0]/85 max-w-2xl mx-auto">
            Select your preferred course, teacher gender, and local time zone. No credit
            card required.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="bg-white rounded-2xl p-12 text-center border border-[#C6A15B]/30">
              Loading trial registration form...
            </div>
          }
        >
          <FreeTrialFormInner />
        </Suspense>
      </section>
    </div>
  );
}
