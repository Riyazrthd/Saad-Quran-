import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck, Globe, BookOpen, HeartHandshake, ArrowRight } from "lucide-react";
import { MissionVisionEditorial } from "@/components/about/MissionVisionEditorial";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Saad Quran Academy's mission, educational philosophy, and commitment to safe, authentic online Quran education.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-8 sm:py-10 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            About Saad Quran Academy
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">
            Secure Your Dunya &amp; Akhirah
          </h1>
          <p className="text-sm sm:text-base text-[#FAF8F0]/85">
            &ldquo;Your Time. Your Pace. Your Quran Journey.&rdquo;
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <MissionVisionEditorial />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: BookOpen,
              title: "Authentic Curriculum",
              desc: "Step-by-step progression from Noorani Qaida to Nazra, Tajweed, Hifz-ul-Quran, and Quranic understanding.",
            },
            {
              icon: ShieldCheck,
              title: "Child Safeguarding First",
              desc: "Parent/guardian consent for minors, transparent parent dashboards, and strict no-auto-recording policies for children's classes.",
            },
            {
              icon: Globe,
              title: "Built for Global Families",
              desc: "Accurate IANA time-zone scheduling with automatic Daylight Saving Time support and multi-currency tuition.",
            },
            {
              icon: HeartHandshake,
              title: "Respectful Learning Environment",
              desc: "Choice of male or female teachers so every student—child or adult—learns with comfort and dignity.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-xl p-4 sm:p-5 border border-[#C6A15B]/25 shadow-sm flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-lg bg-[#082F26] text-[#C6A15B] flex items-center justify-center shrink-0 mt-0.5">
                <card.icon className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-display text-lg font-bold text-[#123D32]">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#242A27]/80 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/free-trial"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-sm hover:bg-[#185B45]"
          >
            Book Your Free Trial Class <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
          </Link>
        </div>
      </section>
    </div>
  );
}
