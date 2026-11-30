import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CANONICAL_COURSES } from "@/lib/data/courses";
import { CourseCard } from "@/components/courses/CourseCard";
import { CoursesHeroAnimation } from "@/components/courses/CoursesHeroAnimation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Course } from "@/types/database";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quran Courses",
  description:
    "Explore Noorani Qaida, Quran Reading, Quran with Tajweed, Hifz-ul-Quran, Quran Translation, Islamic Studies, and Daily Duas.",
};

async function getCourses(): Promise<Course[]> {
  if (!isSupabaseConfigured()) return CANONICAL_COURSES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) return CANONICAL_COURSES;
    return data as Course[];
  } catch {
    return CANONICAL_COURSES;
  }
}

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="bg-[#FAF8F0]">
      <CoursesHeroAnimation>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Curriculum &amp; Programs
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold drop-shadow-sm">
            Our Quran &amp; Islamic Courses
          </h1>
          <p className="text-base sm:text-lg text-[#FAF8F0]/90 max-w-2xl mx-auto">
            One-on-one structured learning paths for children, teens, and adults—taught
            at your own pace in your local time zone.
          </p>
        </div>
      </CoursesHeroAnimation>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        <div className="mt-14 bg-[#123D32] text-[#FAF8F0] rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#C6A15B]/40">
          <div className="space-y-2">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold">
              Not sure which course fits best?
            </h2>
            <p className="text-sm text-[#FAF8F0]/80">
              Book a free 1-on-1 trial assessment and our teacher will recommend the ideal
              starting level.
            </p>
          </div>
          <Link
            href="/free-trial"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C6A15B] text-[#123D32] font-bold text-sm hover:bg-[#DFC388] shrink-0"
          >
            Book Free Trial Class <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
