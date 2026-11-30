"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Compass } from "lucide-react";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function AnimatedGoldOrnament() {
  const reduced = useReducedMotion();

  return (
    <div className="flex items-center justify-center gap-3 my-4">
      <motion.span
        initial={reduced ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, ease: LUXURY_EASE }}
        className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#C6A15B] origin-right"
      />
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        className="text-[#C6A15B] shrink-0"
        aria-hidden="true"
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.2"
        />
      </svg>
      <motion.span
        initial={reduced ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, ease: LUXURY_EASE }}
        className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#C6A15B] origin-left"
      />
    </div>
  );
}

export function MissionVisionEditorial() {
  const reduced = useReducedMotion();

  return (
    <div className="relative rounded-3xl islamic-pattern-bg text-[#FAF8F0] border border-[#C6A15B]/45 shadow-2xl overflow-hidden px-5 py-10 sm:px-10 sm:py-14">
      {/* Subtle Radial Emerald & Antique Gold Glow */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(198,161,91,0.14),transparent_60%)] pointer-events-none"
        aria-hidden="true"
      />

      {/* Historic Mughal-Inspired Islamic Arch Frame */}
      <div className="relative max-w-4xl mx-auto">
        <div
          className="hidden sm:block pointer-events-none mx-auto max-w-3xl mb-[-2px]"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 800 96"
            fill="none"
            className="w-full h-16 text-[#C6A15B]/60"
            preserveAspectRatio="none"
          >
            <path
              d="M20 96 C20 58, 120 42, 220 38 C300 34, 360 18, 400 4 C440 18, 500 34, 580 38 C680 42, 780 58, 780 96"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="rgba(18,70,56,0.28)"
            />
            <path
              d="M44 96 C44 66, 134 52, 226 48 C302 44, 362 28, 400 14 C438 28, 498 44, 574 48 C666 52, 756 66, 756 96"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.55"
            />
          </svg>
        </div>

        <div className="rounded-2xl sm:rounded-t-none border border-[#C6A15B]/45 bg-[#082F26]/75 backdrop-blur-sm p-6 sm:p-10 space-y-8">
          {/* 1. Authentic Arabic Hadith */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="text-center space-y-3 max-w-2xl mx-auto"
          >
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.24em] text-[#C6A15B]">
              Prophetic Guidance
            </span>

            <motion.p
              dir="rtl"
              lang="ar"
              initial={reduced ? false : { opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, delay: 0.1, ease: LUXURY_EASE }}
              className="font-arabic text-2xl sm:text-4xl text-[#E7CE93] leading-loose tracking-normal py-2"
            >
              خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
            </motion.p>

            <p className="font-serif-display text-lg sm:text-2xl italic text-[#FAF8F0]/95">
              &ldquo;The best among you are those who learn the Quran and teach it.&rdquo;
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A15B]/90">
              Sahih al-Bukhari 5027
            </p>
          </motion.div>

          <AnimatedGoldOrnament />

          {/* 2. Our Mission & Our Vision Cards (Sequential Reveal) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1, ease: LUXURY_EASE }}
              className="rounded-2xl border border-[#C6A15B]/35 bg-[#124638]/55 p-6 space-y-3 hover:border-[#C6A15B]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#082F26] border border-[#C6A15B]/40 text-[#C6A15B] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h2 className="font-serif-display text-2xl font-bold text-[#FAF8F0]">
                  Our Mission
                </h2>
              </div>
              <p className="text-sm text-[#FAF8F0]/85 leading-relaxed">
                Saad Quran Academy was established with a clear purpose: to make
                authentic, structured, one-on-one Quranic education accessible to Muslim
                families and individual learners across the globe—without compromising on
                Tajweed accuracy, Islamic adab, or child safety.
              </p>
            </motion.div>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.24, ease: LUXURY_EASE }}
              className="rounded-2xl border border-[#C6A15B]/35 bg-[#124638]/55 p-6 space-y-3 hover:border-[#C6A15B]/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#082F26] border border-[#C6A15B]/40 text-[#C6A15B] flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <h2 className="font-serif-display text-2xl font-bold text-[#FAF8F0]">
                  Our Vision
                </h2>
              </div>
              <p className="text-sm text-[#FAF8F0]/85 leading-relaxed">
                Serving students across India, the United Kingdom, the United States, the
                United Arab Emirates, Saudi Arabia, Canada, Australia, and beyond, our
                platform unites dedicated male and female Quran teachers with modern
                scheduling and learning management tools.
              </p>
            </motion.div>
          </div>

          <AnimatedGoldOrnament />

          {/* 3. Smaller Quranic Verse Section with Soft Golden Glow */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.15, ease: LUXURY_EASE }}
            className="relative rounded-2xl border border-[#C6A15B]/35 bg-[#082F26]/80 p-6 text-center space-y-2.5 max-w-2xl mx-auto shadow-[0_0_32px_rgba(198,161,91,0.14)]"
          >
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-xl sm:text-2xl text-[#E7CE93] leading-loose drop-shadow-[0_0_10px_rgba(198,161,91,0.28)]"
            >
              وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ
            </p>
            <p className="text-xs sm:text-sm text-[#FAF8F0]/85 italic">
              &ldquo;And We have certainly made the Quran easy for remembrance, so is
              there any who will remember?&rdquo;
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
              Surah Al-Qamar 54:17
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
