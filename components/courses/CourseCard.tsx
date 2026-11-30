import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, Users } from "lucide-react";
import type { Course } from "@/types/database";

export function CourseCard({ course }: { course: Course }) {
  return (
    <div className="group relative bg-white rounded-xl border border-[#C6A15B]/30 p-3.5 sm:p-4 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#C6A15B] transition-all duration-300 flex flex-col justify-between">
      <div className="absolute top-0 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#C6A15B] to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#123D32]/8 text-[#123D32] border border-[#123D32]/15">
            {course.category}
          </span>
          {course.title_arabic && (
            <span className="font-arabic text-sm text-[#C6A15B] font-semibold">
              {course.title_arabic}
            </span>
          )}
        </div>

        <h3 className="font-serif-display text-lg font-bold text-[#123D32] mb-1 group-hover:text-[#185B45] transition-colors leading-tight">
          {course.title}
        </h3>

        <p className="text-xs text-[#242A27]/80 leading-snug mb-2 line-clamp-2">
          {course.short_description}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#242A27]/75 border-t border-[#C6A15B]/20 pt-2 mb-2.5">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3 h-3 text-[#C6A15B] shrink-0" />
            {course.learning_level}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#C6A15B] shrink-0" />
            {course.class_frequency}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#C6A15B]/20">
        <div className="flex items-baseline gap-1">
          <span className="text-sm sm:text-base font-bold text-[#123D32]">
            ₹{Number(course.monthly_fee_inr).toLocaleString("en-IN")}/mo
          </span>
          <span className="text-[11px] text-[#242A27]/60">
            (${course.monthly_fee_usd})
          </span>
        </div>

        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[#123D32] text-[#FAF8F0] hover:bg-[#185B45] transition-colors shrink-0"
        >
          Details
          <ArrowRight className="w-3 h-3 text-[#C6A15B] group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
