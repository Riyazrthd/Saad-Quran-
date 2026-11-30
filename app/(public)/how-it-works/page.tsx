import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CalendarCheck, Video, BookOpenCheck, LineChart, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Discover how 1-on-1 online Quran classes work at Saad Quran Academy—from booking a free trial to attending live sessions.",
};

export default function HowItWorksPage() {
  const steps = [
    {
      num: "01",
      icon: CalendarCheck,
      title: "Book Your Free Trial Class",
      desc: "Complete our short Free Trial form with the student's age, preferred course, teacher gender preference (Male, Female, or No Preference), and your local time zone.",
    },
    {
      num: "02",
      icon: Video,
      title: "Attend a 1-on-1 Trial Assessment",
      desc: "Our admissions coordinator schedules your trial and sends a secure Zoom or Google Meet link. Your assigned teacher assesses current reading level and answers your questions.",
    },
    {
      num: "03",
      icon: BookOpenCheck,
      title: "Select Your Weekly Schedule",
      desc: "Choose 2, 3, or 5 classes per week at times that fit your family's routine. All classes are stored in UTC and displayed in your local time zone automatically.",
    },
    {
      num: "04",
      icon: LineChart,
      title: "Track Progress & Homework in Your Portal",
      desc: "Log in to your Student or Parent Dashboard to join classes with one click, review attendance, complete homework, and read teacher Tajweed feedback.",
    },
  ];

  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-16 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Learning Process
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            How Online Quran Learning Works
          </h1>
          <p className="text-base sm:text-lg text-[#FAF8F0]/85">
            Four clear steps from your first free trial to consistent Quranic mastery.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {steps.map((step) => (
          <div
            key={step.num}
            className="bg-white rounded-2xl p-7 border border-[#C6A15B]/30 shadow-sm flex flex-col sm:flex-row items-start gap-6"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#123D32] text-[#C6A15B] flex items-center justify-center shrink-0">
              <step.icon className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B]">
                Step {step.num}
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
                {step.title}
              </h2>
              <p className="text-sm text-[#242A27]/80 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}

        <div className="pt-6 text-center">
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
