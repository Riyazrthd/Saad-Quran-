"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { SUPPORTED_TIMEZONES, detectBrowserTimezone } from "@/lib/timezone";
import { CheckCircle2, Loader2, AlertCircle, ShieldCheck, Globe, Users } from "lucide-react";
import { BrandCrest } from "@/components/ui/IslamicPattern";

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<"parent" | "student">("parent");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [timezone, setTimezone] = useState("UTC");
  const [password, setPassword] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [isMinor, setIsMinor] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setTimezone(detectBrowserTimezone());
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (accountType === "student" && isMinor) {
      setError(
        "Students under 18 must be registered by a Parent or Legal Guardian. Please select 'Parent / Guardian'."
      );
      return;
    }

    if (!guardianConsent) {
      setError("Please accept the Terms, Privacy Policy, and Safeguarding Policy.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured yet. Please configure .env.local to enable registration."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            whatsapp: whatsapp.trim(),
            country,
            timezone,
            role: accountType,
            guardian_consent: guardianConsent,
            is_minor: false,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-82px)] flex items-center justify-center py-6 px-4 islamic-pattern-light">
        <div className="max-w-md w-full bg-white rounded-2xl p-7 border-2 border-[#C6A15B]/40 text-center space-y-4 shadow-lg">
          <CheckCircle2 className="w-11 h-11 text-[#185B45] mx-auto" />
          <h1 className="font-serif-display text-3xl font-bold text-[#123D32]">
            Account Created
          </h1>
          <p className="text-sm text-[#242A27]/80">
            Please check your email <strong>{email}</strong> to verify your account, then
            sign in to access your dashboard.
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] text-sm font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-82px)] flex items-center justify-center py-4 px-4 islamic-pattern-light">
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-[#C6A15B]/40 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Landscape Brand Panel */}
        <div className="lg:col-span-5 islamic-pattern-bg text-[#FAF8F0] p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#C6A15B]/30">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandCrest className="w-10 h-10 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B] block">
                  Saad Quran Academy
                </span>
                <h1 className="font-serif-display text-2xl sm:text-3xl font-bold leading-tight">
                  Student &amp; Parent Portal
                </h1>
              </div>
            </div>

            <p className="text-sm font-serif-display text-[#C6A15B] italic">
              &ldquo;Your Time. Your Pace. Your Quran Journey.&rdquo;
            </p>

            <div className="space-y-2.5 pt-2 text-xs text-[#FAF8F0]/85">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <span>
                  Children under 18 are registered under a Parent / Guardian account with
                  full safeguarding protection.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <span>
                  1-on-1 live classes with qualified male &amp; female Quran teachers.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <span>
                  Automatic IANA time-zone scheduling for India, UK, USA, UAE, KSA,
                  Canada &amp; Australia.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#C6A15B]/25 text-xs text-[#FAF8F0]/80 flex flex-wrap items-center justify-between gap-2">
            <span>Already have an account?</span>
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg bg-[#C6A15B] text-[#082F26] font-bold hover:bg-[#DFC388] transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Right Landscape Form Panel */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-center space-y-3.5">
          {/* Account Type Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/30">
            <button
              type="button"
              onClick={() => {
                setAccountType("parent");
                setIsMinor(false);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                accountType === "parent"
                  ? "bg-[#123D32] text-[#FAF8F0]"
                  : "text-[#123D32] hover:bg-[#123D32]/5"
              }`}
            >
              Parent / Guardian (For Kids)
            </button>
            <button
              type="button"
              onClick={() => setAccountType("student")}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                accountType === "student"
                  ? "bg-[#123D32] text-[#FAF8F0]"
                  : "text-[#123D32] hover:bg-[#123D32]/5"
              }`}
            >
              Adult Student (18+)
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  {accountType === "parent"
                    ? "Parent / Guardian Name *"
                    : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+44 7700 900077"
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  Time Zone *
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                >
                  {SUPPORTED_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                  Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
                />
              </div>
            </div>

            {accountType === "student" && (
              <label className="flex items-center gap-2 text-xs text-[#242A27]/80">
                <input
                  type="checkbox"
                  checked={isMinor}
                  onChange={(e) => setIsMinor(e.target.checked)}
                  className="accent-[#123D32]"
                />
                <span>I am under 18 years old (requires Parent/Guardian account)</span>
              </label>
            )}

            <label className="flex items-start gap-2 text-[11px] text-[#242A27]/85 bg-[#FAF8F0] p-2.5 rounded-xl border border-[#C6A15B]/25">
              <input
                type="checkbox"
                required
                checked={guardianConsent}
                onChange={(e) => setGuardianConsent(e.target.checked)}
                className="mt-0.5 accent-[#123D32]"
              />
              <span>
                <ShieldCheck className="w-3.5 h-3.5 inline text-[#185B45] mr-1" />
                I agree to the{" "}
                <Link href="/terms" className="underline text-[#123D32]">
                  Terms
                </Link>
                ,{" "}
                <Link href="/privacy-policy" className="underline text-[#123D32]">
                  Privacy Policy
                </Link>
                , and{" "}
                <Link href="/child-safeguarding" className="underline text-[#123D32]">
                  Child Safeguarding Policy
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-sm hover:bg-[#185B45] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
