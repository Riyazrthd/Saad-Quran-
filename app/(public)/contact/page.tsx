"use client";

import React, { useState } from "react";
import { Mail, MessageCircle, Globe, Send, CheckCircle2, Loader2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
    country: "",
    subject: "",
    message: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to send message.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-14 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Admissions &amp; Support
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#FAF8F0]/85">
            Questions about courses, family schedules, or safeguarding? We are here to help.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <Mail className="w-6 h-6 text-[#C6A15B]" />
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Email Admissions
            </h2>
            <p className="text-sm text-[#242A27]/80">admissions@saadquranacademy.com</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <MessageCircle className="w-6 h-6 text-[#C6A15B]" />
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              WhatsApp Support
            </h2>
            <p className="text-sm text-[#242A27]/80">
              Use the floating WhatsApp button for direct enquiries.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 space-y-3">
            <Globe className="w-6 h-6 text-[#C6A15B]" />
            <h2 className="font-serif-display text-xl font-bold text-[#123D32]">
              Global Coverage
            </h2>
            <p className="text-sm text-[#242A27]/80">
              India, UK, USA, UAE, Saudi Arabia, Canada, Australia &amp; Worldwide.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl p-7 sm:p-9 border border-[#C6A15B]/30 shadow-sm">
          {sent ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#185B45] mx-auto" />
              <h2 className="font-serif-display text-3xl font-bold text-[#123D32]">
                Message Received
              </h2>
              <p className="text-sm text-[#242A27]/80">
                Thank you for contacting Saad Quran Academy. Our team will respond shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
              />
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
                <input
                  type="tel"
                  placeholder="WhatsApp Number"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Your Message *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#123D32] text-[#FAF8F0] font-semibold text-sm hover:bg-[#185B45] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 text-[#C6A15B]" />
                )}
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
