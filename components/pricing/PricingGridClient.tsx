"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Globe } from "lucide-react";
import type { Course } from "@/types/database";
import { StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";

export function PricingGridClient({ courses }: { courses: Course[] }) {
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");

  return (
    <div className="space-y-10">
      {/* Currency Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl p-4 sm:px-6 border border-[#C6A15B]/30 shadow-sm">
        <div className="text-center sm:text-left">
          <p className="text-sm font-bold text-[#123D32]">
            Select Tuition Display Currency
          </p>
          <p className="text-xs text-[#242A27]/70">
            View monthly fees in Indian Rupees (₹) or US Dollars ($)
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/35">
          <button
            type="button"
            onClick={() => setCurrency("INR")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              currency === "INR"
                ? "bg-[#123D32] text-[#FAF8F0] shadow-sm"
                : "text-[#123D32] hover:bg-[#123D32]/5"
            }`}
          >
            India (₹ INR)
          </button>
          <button
            type="button"
            onClick={() => setCurrency("USD")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              currency === "USD"
                ? "bg-[#123D32] text-[#FAF8F0] shadow-sm"
                : "text-[#123D32] hover:bg-[#123D32]/5"
            }`}
          >
            International ($ USD)
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <StaggerItem key={course.id}>
            <div className="h-full bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#C6A15B] transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                  {course.category}
                </span>
                {course.title_arabic && (
                  <span className="font-arabic text-base text-[#123D32]/80">
                    {course.title_arabic}
                  </span>
                )}
              </div>

              <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
                {course.title}
              </h2>

              <div className="pt-2 pb-4 border-b border-[#C6A15B]/20">
                {currency === "INR" ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif-display text-4xl font-bold text-[#123D32]">
                        ₹{Number(course.monthly_fee_inr).toLocaleString("en-IN")}
                      </span>
                      <span className="text-sm text-[#242A27]/70">/ month (INR)</span>
                    </div>
                    <p className="text-xs font-medium text-[#242A27]/65 mt-1">
                      International: ${course.monthly_fee_usd} / month (USD)
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif-display text-4xl font-bold text-[#123D32]">
                        ${course.monthly_fee_usd}
                      </span>
                      <span className="text-sm text-[#242A27]/70">/ month (USD)</span>
                    </div>
                    <p className="text-xs font-medium text-[#185B45] mt-1">
                      India: ₹{Number(course.monthly_fee_inr).toLocaleString("en-IN")} / month (INR)
                    </p>
                  </>
                )}
              </div>

              <ul className="space-y-2 text-sm text-[#242A27]/80 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45] shrink-0" />
                  <span>{course.class_frequency}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45] shrink-0" />
                  <span>1-on-1 Live Personalized Session</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45] shrink-0" />
                  <span>Student &amp; Parent Portal Access</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45] shrink-0" />
                  <span>Digital Fee Receipts &amp; Progress Reports</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href={`/free-trial?course=${encodeURIComponent(course.slug)}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#123D32] text-[#FAF8F0] font-semibold text-sm hover:bg-[#185B45] transition-colors"
              >
                Start Free Trial <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </Link>
            </div>
          </div>
          </StaggerItem>
        ))}
      </StaggerGrid>

      {/* Family Plans */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#C6A15B]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Globe className="w-6 h-6 text-[#C6A15B] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[#123D32]">
              Family &amp; Custom Schedule Plans
            </h3>
            <p className="text-sm text-[#242A27]/80">
              Enrolling multiple children or need a custom number of weekly classes?
              Contact our admissions team for tailored family plans.
            </p>
          </div>
        </div>
        <Link
          href="/contact"
          className="px-5 py-2.5 rounded-xl border border-[#123D32] text-[#123D32] font-semibold text-sm hover:bg-[#123D32]/5 shrink-0"
        >
          Contact Admissions
        </Link>
      </div>
    </div>
  );
}
