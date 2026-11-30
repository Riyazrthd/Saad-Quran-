"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { SUPPORTED_TIMEZONES, detectBrowserTimezone } from "@/lib/timezone";
import { CheckCircle2, Loader2, AlertCircle, ShieldCheck } from "lucide-react";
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
        "Students under 18 must be registered by a Parent or Legal Guardian. Please select 'Parent / Guardian Account'."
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
            role: accountType, // Server trigger restricts to student or parent only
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
      <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border-2 border-[#C6A15B]/40 text-center space-y-4 shadow-lg">
          <CheckCircle2 className="w-12 h-12 text-[#185B45] mx-auto" />
          <h1 className="font-serif-display text-3xl font-bold text-[#123D32]">
            Account Created
          </h1>
          <p className="text-sm text-[#242A27]/80">
            Please check your email <strong>{email}</strong> to verify your account, then
            sign in to access your dashboard.
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 rounded-xl bg-[#123D32] text-[#FAF8F0] text-sm font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 islamic-pattern-light">
      <div className="w-full max-w-lg bg-white rounded-2xl p-8 border border-[#C6A15B]/40 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <BrandCrest className="w-11 h-11 mx-auto" />
          <h1 className="font-serif-display text-3xl font-bold text-[#123D32]">
            Student &amp; Parent Registration
          </h1>
          <p className="text-xs text-[#242A27]/70">
            Children under 18 must be registered under a Parent / Guardian account.
          </p>
        </div>

        {/* Account Type Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF8F0] border border-[#C6A15B]/30">
          <button
            type="button"
            onClick={() => {
              setAccountType("parent");
              setIsMinor(false);
            }}
            className={`py-2.5 rounded-lg text-xs font-bold transition-colors ${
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
            className={`py-2.5 rounded-lg text-xs font-bold transition-colors ${
              accountType === "student"
                ? "bg-[#123D32] text-[#FAF8F0]"
                : "text-[#123D32] hover:bg-[#123D32]/5"
            }`}
          >
            Adult Student (18+)
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
              {accountType === "parent" ? "Parent / Guardian Full Name *" : "Full Name *"}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+44 7700 900077"
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                Country *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
                Time Zone *
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 bg-white text-sm"
              >
                {SUPPORTED_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#123D32] mb-1">
              Password (min 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#C6A15B]/40 text-sm"
            />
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

          <label className="flex items-start gap-2.5 text-xs text-[#242A27]/85 bg-[#FAF8F0] p-3.5 rounded-xl border border-[#C6A15B]/25">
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
            className="w-full py-3 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-sm hover:bg-[#185B45] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="text-center text-xs text-[#242A27]/75">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-[#123D32] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
