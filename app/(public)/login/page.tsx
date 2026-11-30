"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getDashboardPathForRole } from "@/lib/permissions";
import type { UserRole } from "@/types/database";
import { Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { BrandCrest } from "@/components/ui/IslamicPattern";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setupNotice = searchParams.get("setup");
  const errorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam === "account-suspended"
      ? "Your account has been suspended. Please contact admissions."
      : null
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase environment variables are not configured yet. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setError(authError?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      const role = (profile?.role as UserRole) || "student";
      router.push(getDashboardPathForRole(role));
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-82px)] flex items-center justify-center py-4 px-4 islamic-pattern-light">
      <div className="w-full max-w-md bg-white rounded-2xl p-5 sm:p-6 border border-[#C6A15B]/40 shadow-lg space-y-3.5">
        <div className="text-center space-y-1">
          <BrandCrest className="w-9 h-9 mx-auto" />
          <h1 className="font-serif-display text-2xl font-bold text-[#123D32]">
            Academy Portal Login
          </h1>
          <p className="text-[11px] text-[#242A27]/70">
            Student, Parent, Teacher &amp; Administrator Access
          </p>
        </div>

        {setupNotice === "supabase-required" && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900">
            Supabase connection is required to access protected dashboards. Configure{" "}
            <code>.env.local</code> and run the SQL migrations in{" "}
            <code>supabase/migrations/</code>.
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#C6A15B] absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#123D32]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-semibold text-[#185B45] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C6A15B] absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#C6A15B]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D32]/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#123D32] text-[#FAF8F0] font-bold text-sm hover:bg-[#185B45] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In to Dashboard
          </button>
        </form>

        <div className="pt-2.5 border-t border-[#C6A15B]/20 text-center text-[11px] text-[#242A27]/75 space-y-1">
          <p>
            New to Saad Quran Academy?{" "}
            <Link href="/register" className="font-semibold text-[#123D32] hover:underline">
              Create Student / Parent Account
            </Link>
          </p>
          <p>
            Want a free assessment first?{" "}
            <Link href="/free-trial" className="font-semibold text-[#C6A15B] hover:underline">
              Book Free Trial Class
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading login...</div>}>
      <LoginInner />
    </Suspense>
  );
}
