import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Saad Quran Academy international online learning platform.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAF8F0] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white rounded-2xl p-8 sm:p-12 border border-[#C6A15B]/30 shadow-sm space-y-6">
        <h1 className="font-serif-display text-4xl font-bold text-[#123D32]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#242A27]/60">Last Updated: 2026</p>

        <div className="space-y-4 text-sm text-[#242A27]/85 leading-relaxed">
          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            1. Information We Collect
          </h2>
          <p>
            Saad Quran Academy collects only the information necessary to deliver online
            Quran education: student and parent names, contact details (email, WhatsApp),
            country, IANA time zone, course preferences, attendance, and learning progress.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            2. Protection of Student &amp; Minor Data
          </h2>
          <p>
            For students under 18, registration and account access require parent or legal
            guardian consent. Student personal details are protected by strict Row Level
            Security (RLS) and are visible only to the student, their linked parent/guardian,
            their assigned teacher, and authorized academy administrators.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            3. Payment Security
          </h2>
          <p>
            All online card and UPI transactions are processed securely through Razorpay or
            Stripe. Saad Quran Academy never stores raw credit card numbers or sensitive
            banking credentials on its servers.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            4. Account Deletion &amp; Data Rights
          </h2>
          <p>
            Parents and adult students may request access, correction, or deletion of their
            personal data at any time through their account settings or by contacting
            admissions@saadquranacademy.com.
          </p>
        </div>
      </div>
    </div>
  );
}
