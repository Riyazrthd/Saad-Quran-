import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { RevealSection } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about online Quran classes, trial sessions, teachers, time zones, and safeguarding at Saad Quran Academy.",
};

const ALL_FAQS = [
  {
    q: "How do I book a free trial class?",
    a: "Visit our Free Trial page, enter the student's details, select your preferred course, teacher gender, and local time zone. You will receive an enquiry code immediately and a confirmation email once scheduled.",
  },
  {
    q: "Are classes 1-on-1 or in groups?",
    a: "All core Quran courses (Noorani Qaida, Nazra, Tajweed, Hifz) are taught 1-on-1 live so the teacher can focus 100% on the student's pronunciation and pace.",
  },
  {
    q: "Can we request a female teacher for sisters or young children?",
    a: "Yes. You can select Female Teacher, Male Teacher, or No Preference on the trial booking form.",
  },
  {
    q: "How do you handle different time zones and Daylight Saving Time?",
    a: "We store every class in UTC alongside your IANA time zone (e.g., Europe/London, America/New_York, Asia/Kolkata, Asia/Dubai). Your dashboard always shows your exact local class time, even when Daylight Saving Time shifts.",
  },
  {
    q: "Are children's classes recorded?",
    a: "No. In accordance with our Child Safeguarding Policy, children's classes are never automatically recorded.",
  },
  {
    q: "What payment methods are supported?",
    a: "We support Razorpay for families in India (INR) and Stripe for international students (USD/GBP/AED/CAD/AUD), as well as manual admin-verified bank transfers where needed.",
  },
  {
    q: "Can parents monitor their child's attendance and progress?",
    a: "Yes. Parents receive a dedicated Parent Dashboard linked to their children's accounts, displaying upcoming classes, attendance percentage, homework, Tajweed feedback, and fee receipts.",
  },
];

export default function FaqPage() {
  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-14 border-b-2 border-[#C6A15B]/40">
        <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Help &amp; Guidance
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Frequently Asked Questions
          </h1>
        </RevealSection>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <FaqAccordion items={ALL_FAQS} />

        <div className="pt-4 text-center">
          <Link
            href="/free-trial"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#082F26] text-[#FAF8F0] font-bold text-sm hover:bg-[#124638] transition-colors group"
          >
            Book Your Free Trial Class
            <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}
