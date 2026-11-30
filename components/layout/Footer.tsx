import React from "react";
import Link from "next/link";
import { Mail, Globe, ShieldCheck, Clock } from "lucide-react";
import { BrandCrest } from "@/components/ui/IslamicPattern";
import { RevealSection } from "@/components/motion/MotionPrimitives";

export function Footer() {
  const year = 2026;

  return (
    <footer className="relative bg-[#082F26] text-[#FAF8F0] border-t border-[#C6A15B]/40 overflow-hidden">
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E7CE93] to-transparent opacity-70"
        aria-hidden="true"
      />
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandCrest className="w-10 h-10" />
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#FAF8F0] tracking-wide">
                  SAAD QURAN ACADEMY
                </h3>
                <p className="text-xs text-[#C6A15B] tracking-widest uppercase">
                  Online Quran Education
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FAF8F0]/80 leading-relaxed">
              &ldquo;Your Time. Your Pace. Your Quran Journey.&rdquo;
            </p>
            <p className="text-sm font-semibold text-[#C6A15B]">
              &ldquo;Secure Your Dunya &amp; Akhirah.&rdquo;
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#FAF8F0]/75">
              <Globe className="w-4 h-4 text-[#C6A15B] shrink-0" />
              <span>India • UK • USA • UAE • KSA • Canada • Australia</span>
            </div>
          </div>

          {/* Academy Links */}
          <div>
            <h4 className="font-serif-display text-lg font-semibold text-[#C6A15B] mb-4">
              Academy
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF8F0]/80">
              <li>
                <Link href="/about" className="hover:text-[#C6A15B] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/teachers" className="hover:text-[#C6A15B] transition-colors">
                  Our Teachers
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#C6A15B] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#C6A15B] transition-colors">
                  Tuition &amp; Pricing
                </Link>
              </li>
              <li>
                <Link href="/free-trial" className="hover:text-[#C6A15B] transition-colors">
                  Book Free Trial Class
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#C6A15B] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Courses Links */}
          <div>
            <h4 className="font-serif-display text-lg font-semibold text-[#C6A15B] mb-4">
              Quran Courses
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF8F0]/80">
              <li>
                <Link href="/courses/noorani-qaida" className="hover:text-[#C6A15B] transition-colors">
                  Noorani Qaida
                </Link>
              </li>
              <li>
                <Link href="/courses/quran-reading" className="hover:text-[#C6A15B] transition-colors">
                  Quran Reading (Nazra)
                </Link>
              </li>
              <li>
                <Link href="/courses/quran-with-tajweed" className="hover:text-[#C6A15B] transition-colors">
                  Quran with Tajweed
                </Link>
              </li>
              <li>
                <Link href="/courses/hifz-ul-quran" className="hover:text-[#C6A15B] transition-colors">
                  Hifz-ul-Quran
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/quran-translation-and-understanding"
                  className="hover:text-[#C6A15B] transition-colors"
                >
                  Quran Translation &amp; Understanding
                </Link>
              </li>
              <li>
                <Link href="/courses/islamic-studies" className="hover:text-[#C6A15B] transition-colors">
                  Islamic Studies
                </Link>
              </li>
              <li>
                <Link
                  href="/courses/daily-duas-and-islamic-manners"
                  className="hover:text-[#C6A15B] transition-colors"
                >
                  Daily Duas &amp; Islamic Manners
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Contact */}
          <div>
            <h4 className="font-serif-display text-lg font-semibold text-[#C6A15B] mb-4">
              Safeguarding &amp; Support
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF8F0]/80">
              <li>
                <Link
                  href="/child-safeguarding"
                  className="inline-flex items-center gap-1.5 hover:text-[#C6A15B] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#C6A15B]" />
                  Child Safeguarding Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#C6A15B] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#C6A15B] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C6A15B] transition-colors">
                  Contact Admissions
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-2 text-xs text-[#FAF8F0]/75">
                <Mail className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <span>admissions@saadquranacademy.com</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-[#FAF8F0]/75">
                <Clock className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <span>24/7 Global Time-Zone Scheduling</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-[#C6A15B]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF8F0]/70">
          <p>© {year} Saad Quran Academy. All rights reserved.</p>
          <p className="font-arabic text-base text-[#C6A15B]">
            خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
          </p>
        </div>
      </RevealSection>
    </footer>
  );
}
