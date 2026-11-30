import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CheckCircle2,
  Clock,
  Users,
  Award,
  BookOpen,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { getCourseBySlug } from "@/lib/data/courses";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Course } from "@/types/database";

export const dynamic = "force-dynamic";

async function loadCourse(slug: string): Promise<Course | undefined> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("courses")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .single();
      if (data) return data as Course;
    } catch {
      // Fallback to canonical
    }
  }
  return getCourseBySlug(slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await loadCourse(slug);
  if (!course) return { title: "Course Not Found" };
  return {
    title: course.title,
    description: course.short_description,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await loadCourse(slug);

  if (!course) {
    notFound();
  }

  return (
    <div className="bg-[#FAF8F0]">
      {/* Header */}
      <section className="islamic-pattern-bg text-[#FAF8F0] py-14 sm:py-18 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6A15B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Courses
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#185B45] border border-[#C6A15B]/40 text-[#FAF8F0]">
              {course.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C6A15B]/20 text-[#C6A15B]">
              {course.learning_level}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
              {course.title}
            </h1>
            {course.title_arabic && (
              <p className="font-arabic text-3xl text-[#C6A15B]">{course.title_arabic}</p>
            )}
          </div>

          <p className="text-base sm:text-lg text-[#FAF8F0]/85 max-w-3xl leading-relaxed">
            {course.description}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left 2 Columns: Objectives & Syllabus */}
          <div className="lg:col-span-2 space-y-10">
            {/* Learning Objectives */}
            <div className="bg-white rounded-2xl p-7 border border-[#C6A15B]/25 shadow-sm space-y-4">
              <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
                Learning Objectives
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {course.learning_objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-[#242A27]/85">
                    <CheckCircle2 className="w-4 h-4 text-[#185B45] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Syllabus */}
            <div className="bg-white rounded-2xl p-7 border border-[#C6A15B]/25 shadow-sm space-y-5">
              <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
                Course Syllabus
              </h2>
              <div className="space-y-4">
                {course.syllabus.map((mod) => (
                  <div
                    key={mod.module}
                    className="rounded-xl bg-[#FAF8F0] p-5 border border-[#C6A15B]/20"
                  >
                    <h3 className="font-semibold text-[#123D32] mb-2.5">{mod.module}</h3>
                    <ul className="space-y-1.5 text-sm text-[#242A27]/80">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Metadata & CTA */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border-2 border-[#C6A15B]/40 shadow-md space-y-5 sticky top-24">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#242A27]/60">
                  Monthly Tuition
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-serif-display text-3xl font-bold text-[#123D32]">
                    ₹{Number(course.monthly_fee_inr).toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm text-[#242A27]/70">/ month (India)</span>
                </div>
                <p className="text-xs text-[#185B45] font-semibold mt-0.5">
                  ${course.monthly_fee_usd} / month (International USD)
                </p>
              </div>

              <div className="space-y-3.5 pt-4 border-t border-[#C6A15B]/20 text-sm">
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#123D32] block">Suitable Age</span>
                    <span className="text-[#242A27]/75">{course.suitable_age_group}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Award className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#123D32] block">Learning Level</span>
                    <span className="text-[#242A27]/75">{course.learning_level}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#123D32] block">Expected Duration</span>
                    <span className="text-[#242A27]/75">{course.expected_duration}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#123D32] block">Class Frequency</span>
                    <span className="text-[#242A27]/75">{course.class_frequency}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <GraduationCap className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#123D32] block">Teacher Eligibility</span>
                    <span className="text-[#242A27]/75">{course.teacher_eligibility}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Link
                  href={`/free-trial?course=${encodeURIComponent(course.slug)}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-sm hover:bg-[#185B45] transition-colors"
                >
                  Book Free Trial for This Course
                  <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
                </Link>
                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#123D32]/30 text-[#123D32] font-semibold text-sm hover:bg-[#123D32]/5 transition-colors"
                >
                  Student / Parent Registration
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
