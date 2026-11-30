import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { GraduationCap, Globe, Languages, CheckCircle2, ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Our Teachers",
  description:
    "Meet our qualified male and female Quran teachers for Noorani Qaida, Tajweed, Hifz, and Islamic Studies.",
};

interface PublicTeacher {
  id: string;
  gender: "male" | "female";
  qualifications: string | null;
  experience_years: number | null;
  bio: string | null;
  languages: string[];
  specializations: string[];
  profile: { full_name: string } | null;
}

async function getActiveTeachers(): Promise<PublicTeacher[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("teachers")
      .select("id, gender, qualifications, experience_years, bio, languages, specializations, profile:profiles(full_name)")
      .eq("is_active", true)
      .order("created_at", { ascending: true });
    return (data as unknown as PublicTeacher[]) || [];
  } catch {
    return [];
  }
}

export default async function TeachersPage() {
  const teachers = await getActiveTeachers();

  return (
    <div className="bg-[#FAF8F0]">
      <section className="islamic-pattern-bg text-[#FAF8F0] py-16 border-b-2 border-[#C6A15B]/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Faculty &amp; Educators
          </span>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Qualified Male &amp; Female Quran Teachers
          </h1>
          <p className="text-base sm:text-lg text-[#FAF8F0]/85">
            Choose your preferred teacher gender and learn 1-on-1 with educators committed
            to Tajweed excellence and Islamic character.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {teachers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl p-6 border border-[#C6A15B]/30 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-serif-display text-2xl font-bold text-[#123D32]">
                      {t.profile?.full_name || "Academy Teacher"}
                    </h2>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                      {t.gender === "female" ? "Female Educator" : "Male Educator"}
                    </span>
                  </div>
                  <GraduationCap className="w-6 h-6 text-[#123D32]" />
                </div>

                {t.qualifications && (
                  <p className="text-xs font-medium text-[#185B45] bg-[#185B45]/8 px-3 py-1.5 rounded-lg">
                    {t.qualifications}
                  </p>
                )}

                {t.bio && (
                  <p className="text-sm text-[#242A27]/80 leading-relaxed">{t.bio}</p>
                )}

                <div className="space-y-2 text-xs text-[#242A27]/75 pt-2 border-t border-[#C6A15B]/20">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-[#C6A15B]" />
                    <span>Languages: {t.languages.join(", ")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#C6A15B]" />
                    <span>Courses: {t.specializations.join(", ")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-8 border border-[#C6A15B]/30 shadow-sm space-y-4">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#123D32]/10 text-[#123D32]">
                Male Faculty
              </span>
              <h2 className="font-serif-display text-3xl font-bold text-[#123D32]">
                Male Quran Teachers (Qaris &amp; Huffaz)
              </h2>
              <p className="text-sm text-[#242A27]/80 leading-relaxed">
                Our male faculty teaches boys and adult brothers across Noorani Qaida,
                Nazra, Tajweed, Hifz-ul-Quran, and Islamic Studies with structured,
                encouraging 1-on-1 sessions.
              </p>
              <ul className="space-y-2 text-sm text-[#242A27]/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45]" />
                  <span>Fluent in English, Arabic, and Urdu</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45]" />
                  <span>Trained in online 1-on-1 Tajweed correction</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-[#C6A15B]/30 shadow-sm space-y-4">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C6A15B]/20 text-[#123D32]">
                Female Faculty
              </span>
              <h2 className="font-serif-display text-3xl font-bold text-[#123D32]">
                Female Quran Teachers (Ustadhas)
              </h2>
              <p className="text-sm text-[#242A27]/80 leading-relaxed">
                Our female faculty provides a warm, private, and supportive learning
                environment for sisters and young children, focusing on clarity,
                confidence, and steady progress.
              </p>
              <ul className="space-y-2 text-sm text-[#242A27]/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45]" />
                  <span>Dedicated female teachers for sisters &amp; kids</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#185B45]" />
                  <span>Child-friendly pacing and parent feedback</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        <div className="bg-[#123D32] text-[#FAF8F0] rounded-2xl p-8 text-center space-y-4">
          <h3 className="font-serif-display text-2xl sm:text-3xl font-bold">
            Request Your Preferred Teacher in Your Free Trial
          </h3>
          <p className="text-sm text-[#FAF8F0]/80 max-w-xl mx-auto">
            Select Male Teacher, Female Teacher, or No Preference when booking your free
            trial class—we will match you with an available educator in your time zone.
          </p>
          <Link
            href="/free-trial"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C6A15B] text-[#123D32] font-bold text-sm hover:bg-[#DFC388]"
          >
            Book Free Trial Class <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
