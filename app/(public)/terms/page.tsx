import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and Conditions for Saad Quran Academy.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#FAF8F0] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white rounded-2xl p-8 sm:p-12 border border-[#C6A15B]/30 shadow-sm space-y-6">
        <h1 className="font-serif-display text-4xl font-bold text-[#123D32]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-[#242A27]/60">Last Updated: 2026</p>

        <div className="space-y-4 text-sm text-[#242A27]/85 leading-relaxed">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            1. Enrollment &amp; Free Trial
          </h2>
          <p>
            New students are entitled to a complimentary 1-on-1 trial assessment. Ongoing
            enrollment begins upon selecting a weekly schedule and completing monthly
            tuition payment.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            2. Attendance, Rescheduling &amp; Cancellations
          </h2>
          <p>
            Students and parents are requested to submit rescheduling requests through the
            dashboard at least 12 hours before a scheduled class. If a teacher is on
            approved leave, an alternate slot or qualified substitute teacher will be
            arranged.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            3. Code of Conduct
          </h2>
          <p>
            All students, parents, and teachers are expected to uphold Islamic manners,
            punctuality, and mutual respect during every session.
          </p>
        </div>
      </div>
    </div>
  );
}
