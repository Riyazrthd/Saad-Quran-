import React from "react";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Child Safeguarding Policy",
  description:
    "Saad Quran Academy Child Safeguarding Policy — protecting minor students in online Quran learning.",
};

export default function ChildSafeguardingPage() {
  return (
    <div className="bg-[#FAF8F0] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white rounded-2xl p-8 sm:p-12 border border-[#C6A15B]/30 shadow-sm space-y-6">
        <div className="flex items-center gap-3 text-[#123D32]">
          <ShieldCheck className="w-8 h-8 text-[#C6A15B]" />
          <h1 className="font-serif-display text-4xl font-bold">
            Child Safeguarding Policy
          </h1>
        </div>

        <div className="space-y-4 text-sm text-[#242A27]/85 leading-relaxed">
          <p>
            The safety, dignity, and well-being of every child entrusted to Saad Quran
            Academy is our highest responsibility.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            1. Parent / Guardian Consent &amp; Oversight
          </h2>
          <p>
            No student under the age of 18 may enroll or book a trial class without
            explicit parent or legal guardian consent. Parents receive dedicated dashboard
            access to monitor schedules, attendance, homework, and teacher feedback.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            2. No Automatic Recording of Children&apos;s Classes
          </h2>
          <p>
            Saad Quran Academy strictly prohibits automatic video or audio recording of
            children&apos;s classes. Our system enforces{" "}
            <code>auto_record = false</code> at the database level.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            3. Restricted Teacher Access &amp; Secure Links
          </h2>
          <p>
            Teachers only have access to students explicitly assigned to them by the
            academy administration. Class meeting links are visible exclusively to
            authorized participants inside authenticated dashboards.
          </p>

          <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
            4. Reporting Concerns
          </h2>
          <p>
            Parents or students may report any safeguarding concern immediately to{" "}
            <strong>admissions@saadquranacademy.com</strong> for urgent administrative
            review.
          </p>
        </div>
      </div>
    </div>
  );
}
