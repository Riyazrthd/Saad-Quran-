import React from "react";
import type { Metadata } from "next";
import { CANONICAL_COURSES } from "@/lib/data/courses";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Course } from "@/types/database";
import { PricingGridClient } from "@/components/pricing/PricingGridClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing & Tuition",
  description:
    "Transparent monthly tuition plans for online 1-on-1 Quran classes in Indian Rupees (INR) and US Dollars (USD).",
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

export default async function PricingPage() {
  const courses = await getCourses();

  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-16 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Tuition &amp; Plans
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Transparent Monthly Tuition
          </h1>
          <p className="text-base sm:text-lg text-[#FAF8F0]/85">
            Every plan begins with a free 1-on-1 trial class. Flexible monthly billing
            with Razorpay (India ₹) and Stripe (International $).
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PricingGridClient courses={courses} />
      </section>
    </div>
  );
}
