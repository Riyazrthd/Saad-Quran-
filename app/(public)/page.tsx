"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Clock,
  Globe,
  ShieldCheck,
  Users,
  CheckCircle2,
  Calendar,
  ArrowRight,
  GraduationCap,
  HeartHandshake,
  Laptop,
  MessageSquareHeart,
} from "lucide-react";
import { CANONICAL_COURSES } from "@/lib/data/courses";
import { CourseCard } from "@/components/courses/CourseCard";
import { GoldDivider } from "@/components/ui/IslamicPattern";
import { QuranScrollReveal } from "@/components/home/QuranScrollReveal";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import {
  RevealSection,
  RevealText,
  StaggerGrid,
  StaggerItem,
  ImageMaskReveal,
} from "@/components/motion/MotionPrimitives";

const COUNTRIES = [
  { name: "India", tz: "Asia/Kolkata (IST)" },
  { name: "United Kingdom", tz: "Europe/London (GMT/BST)" },
  { name: "United States", tz: "EST / CST / MST / PST" },
  { name: "United Arab Emirates", tz: "Asia/Dubai (GST)" },
  { name: "Saudi Arabia", tz: "Asia/Riyadh (AST)" },
  { name: "Canada", tz: "Toronto / Vancouver" },
  { name: "Australia", tz: "Sydney / Melbourne / Perth" },
];

const FAQS = [
  {
    q: "How do I book a free trial class?",
    a: "Click 'Book Your Free Trial Class', fill in your preferred course, teacher gender preference, and local time zone. Our admissions team will schedule your 1-on-1 trial session and send a confirmation email with your meeting link.",
  },
  {
    q: "Can we choose between a male or female Quran teacher?",
    a: "Yes. During both trial booking and enrollment, you can choose a male teacher, a female teacher, or no preference. Sisters and young children are matched respectfully according to your family's preference.",
  },
  {
    q: "What devices or software do we need?",
    a: "You only need a laptop, tablet, or smartphone with a stable internet connection. Classes are conducted live 1-on-1 via Zoom or Google Meet using secure meeting links accessible right from your student dashboard.",
  },
  {
    q: "How are classes scheduled across different time zones?",
    a: "Our global scheduling engine stores all sessions in UTC and automatically converts them to your local IANA time zone (including Daylight Saving Time adjustments in the UK, USA, Canada, and Australia).",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      {/* 1. SCROLL-CONTROLLED CINEMATIC QURAN REVEAL HERO */}
      <QuranScrollReveal />

      {/* 2. WELCOME / ABOUT EDITORIAL SECTION */}
      <section className="py-10 sm:py-12 bg-[#FAF8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <RevealSection className="lg:col-span-7 space-y-3 text-center lg:text-left">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Welcome to Saad Quran Academy
            </span>
            <RevealText
              text="A Trusted International Destination for Authentic Quran Education"
              as="h2"
              className="font-serif-display text-2xl sm:text-3xl font-bold text-[#123D32]"
            />
            <GoldDivider className="lg:justify-start" />
            <p className="text-sm sm:text-base text-[#242A27]/85 leading-relaxed">
              We bridge distance and time zones to bring structured, 1-on-1 Quranic
              learning into your home—whether for Noorani Qaida, Nazra, Tajweed, Hifz,
              or Islamic Studies—rooted in adab, clarity, and consistency.
            </p>
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#123D32] hover:text-[#185B45] group"
              >
                Read Our Academy Story
                <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </RevealSection>

          <div className="lg:col-span-5">
            <ImageMaskReveal className="rounded-2xl border border-[#C6A15B]/40 shadow-md aspect-[16/10] relative">
              <Image
                src="/images/hero-quran.jpg"
                alt="Holy Quran on traditional wooden Rehal illuminated by sunlight"
                fill
                className="object-cover object-right transition-transform duration-700 hover:scale-105"
              />
            </ImageMaskReveal>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE OUR ACADEMY */}
      <section className="py-10 sm:py-12 bg-[#F3EFE0]/70 border-y border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-7 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Our Commitment
            </span>
            <RevealText
              text="Why Families Choose Saad Quran Academy"
              as="h2"
              className="font-serif-display text-2xl sm:text-3xl font-bold text-[#123D32]"
            />
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Users,
                title: "Dedicated 1-on-1 Attention",
                desc: "Every class is tailored to the student's pace, pronunciation, and goals—never lost in a group.",
              },
              {
                icon: ShieldCheck,
                title: "Strict Child Safeguarding",
                desc: "Guardian consent for minors, full parent oversight, and children's classes are never auto-recorded.",
              },
              {
                icon: Globe,
                title: "True Global Scheduling",
                desc: "UTC-to-local conversion with automatic DST handling for UK, USA, Canada, UAE, KSA, India & Australia.",
              },
              {
                icon: GraduationCap,
                title: "Structured Progress & Homework",
                desc: "Teachers log attendance, Tajweed scores, and homework directly in your Student & Parent Portal.",
              },
              {
                icon: HeartHandshake,
                title: "Male & Female Educators",
                desc: "Request qualified male or female teachers for complete comfort, modesty, and clear communication.",
              },
              {
                icon: BookOpen,
                title: "Transparent Monthly Tuition",
                desc: "Clear monthly plans in INR (₹) and USD ($) with digital receipts and a free trial class first.",
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <div className="h-full bg-white rounded-xl p-4 sm:p-5 border border-[#C6A15B]/25 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#C6A15B] transition-all duration-300 flex items-start gap-3.5 group">
                  <div className="w-9 h-9 rounded-lg bg-[#082F26] text-[#C6A15B] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif-display text-lg font-bold text-[#123D32] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#242A27]/80 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. OUR QURAN COURSES */}
      <section className="py-10 sm:py-12 bg-[#FAF8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                Structured Curriculum
              </span>
              <RevealText
                text="Our Quran & Islamic Courses"
                as="h2"
                className="font-serif-display text-2xl sm:text-3xl font-bold text-[#123D32]"
              />
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#123D32] hover:text-[#185B45] group"
            >
              View All Course Details
              <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CANONICAL_COURSES.map((course) => (
              <StaggerItem key={course.id}>
                <CourseCard course={course} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. QUALIFIED MALE AND FEMALE TEACHERS */}
      <section className="py-10 sm:py-12 islamic-pattern-bg text-[#FAF8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <RevealSection className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                Our Educators
              </span>
              <RevealText
                text="Qualified Male & Female Quran Teachers"
                as="h2"
                className="font-serif-display text-3xl sm:text-4xl font-bold"
              />
              <p className="text-sm sm:text-base text-[#FAF8F0]/85 leading-relaxed">
                Learning the Book of Allah requires teachers who combine authentic Tajweed
                knowledge with patience, clarity, and warmth. Our faculty includes both male
                and female educators fluent in English, Arabic, and Urdu.
              </p>
              <ul className="space-y-2.5 text-sm text-[#FAF8F0]/90">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>Carefully vetted for Tajweed accuracy and child-friendly pedagogy</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>Dedicated female teachers available for sisters and young children</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>Ongoing lesson tracking, attendance, and parent communication</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C6A15B] text-[#082F26] font-bold text-sm hover:bg-[#DFC388] hover:-translate-y-0.5 transition-all group"
                >
                  Meet Our Teachers
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </RevealSection>

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StaggerItem>
                <div className="h-full rounded-2xl border border-[#C6A15B]/40 bg-[#124638]/60 p-6 space-y-2 hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all">
                  <p className="text-xs uppercase tracking-widest text-[#C6A15B] font-semibold">
                    Male Faculty
                  </p>
                  <h3 className="font-serif-display text-2xl font-bold">
                    Huffaz &amp; Qaris
                  </h3>
                  <p className="text-sm text-[#FAF8F0]/80">
                    Specializing in Noorani Qaida, Nazra, Tajweed, Hifz-ul-Quran, and Islamic
                    Studies for boys and adult brothers.
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="h-full rounded-2xl border border-[#C6A15B]/40 bg-[#124638]/60 p-6 space-y-2 hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all">
                  <p className="text-xs uppercase tracking-widest text-[#C6A15B] font-semibold">
                    Female Faculty
                  </p>
                  <h3 className="font-serif-display text-2xl font-bold">
                    Ustadhas &amp; Alimahs
                  </h3>
                  <p className="text-sm text-[#FAF8F0]/80">
                    Experienced female teachers creating a comfortable, encouraging environment
                    for sisters and children.
                  </p>
                </div>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 6. FLEXIBLE CLASS TIMINGS */}
      <section className="py-10 sm:py-12 bg-[#FAF8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-7 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Worldwide Accessibility
            </span>
            <RevealText
              text="Flexible Class Timings Across Every Time Zone"
              as="h2"
              className="font-serif-display text-3xl sm:text-4xl font-bold text-[#123D32]"
            />
            <p className="text-sm sm:text-base text-[#242A27]/80">
              Schedule classes around school, work, and family routines. Our platform
              automatically displays your classes in your local time zone.
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COUNTRIES.map((c) => (
              <StaggerItem key={c.name}>
                <div className="bg-white rounded-xl p-4 border border-[#C6A15B]/25 flex items-start gap-3 shadow-sm hover:border-[#C6A15B] transition-colors">
                  <Clock className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-[#123D32] text-sm">{c.name}</h3>
                    <p className="text-xs text-[#242A27]/70 mt-0.5">{c.tz}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
            <StaggerItem>
              <div className="bg-[#082F26] text-[#FAF8F0] rounded-xl p-4 border border-[#C6A15B]/40 flex items-start gap-3">
                <Globe className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm">All Other Regions</h3>
                  <p className="text-xs text-[#FAF8F0]/75 mt-0.5">
                    Full IANA time-zone &amp; DST support worldwide
                  </p>
                </div>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 7. HOW ONLINE QURAN LEARNING WORKS */}
      <section className="py-10 sm:py-12 bg-[#F3EFE0]/70 border-y border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-7 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Simple 4-Step Process
            </span>
            <RevealText
              text="How Online Quran Learning Works"
              as="h2"
              className="font-serif-display text-3xl sm:text-4xl font-bold text-[#123D32]"
            />
          </div>

          <div className="relative">
            <div
              className="hidden lg:block absolute top-12 left-16 right-16 h-px bg-gradient-to-r from-[#C6A15B]/20 via-[#C6A15B] to-[#C6A15B]/20"
              aria-hidden="true"
            />
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
              {[
                {
                  step: "01",
                  icon: Calendar,
                  title: "Choose Your Course",
                  desc: "Submit your preferred course, teacher gender, and local time slot in under 2 minutes.",
                },
                {
                  step: "02",
                  icon: Users,
                  title: "Select Your Teacher",
                  desc: "Meet your assigned teacher live 1-on-1 for an encouraging, no-obligation trial session.",
                },
                {
                  step: "03",
                  icon: Laptop,
                  title: "Schedule Your Class",
                  desc: "Access your weekly timetable, secure meeting link, and homework from your portal.",
                },
                {
                  step: "04",
                  icon: GraduationCap,
                  title: "Start Learning Quran",
                  desc: "Receive regular Tajweed feedback, attendance tracking, and monthly progress reports.",
                },
              ].map((s) => (
                <StaggerItem key={s.step}>
                  <div className="h-full bg-white rounded-2xl p-5 border border-[#C6A15B]/25 relative hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all">
                    <span className="font-serif-display text-3xl font-bold text-[#C6A15B]/35 absolute top-3.5 right-4">
                      {s.step}
                    </span>
                    <div className="w-10 h-10 rounded-lg bg-[#082F26] text-[#C6A15B] flex items-center justify-center mb-3">
                      <s.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif-display text-xl font-bold text-[#123D32] mb-1.5">
                      {s.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#242A27]/80 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 8. LEARNING FOR CHILDREN AND ADULTS */}
      <section className="py-10 sm:py-12 bg-[#FAF8F0]">
        <StaggerGrid className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <StaggerItem>
            <div className="h-full bg-white rounded-2xl p-6 sm:p-7 border border-[#C6A15B]/30 shadow-sm space-y-3 hover:border-[#C6A15B] transition-colors">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#123D32]/10 text-[#123D32]">
                Ages 4 – 17
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#123D32]">
                Quran Learning for Children
              </h3>
              <p className="text-sm text-[#242A27]/80 leading-relaxed">
                Patient, engaging 30-minute 1-on-1 sessions designed to keep young learners
                focused while building love for the Quran, daily Duas, and Islamic manners.
                Parents receive full portal oversight and progress updates.
              </p>
              <Link
                href="/free-trial"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] hover:text-[#185B45] group"
              >
                Book a Trial for Your Child
                <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="h-full bg-white rounded-2xl p-6 sm:p-7 border border-[#C6A15B]/30 shadow-sm space-y-3 hover:border-[#C6A15B] transition-colors">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#C6A15B]/20 text-[#123D32]">
                Ages 18+
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#123D32]">
                Quran Learning for Adults
              </h3>
              <p className="text-sm text-[#242A27]/80 leading-relaxed">
                It is never too late to start or refine your recitation. Study privately at
                your own pace—from Noorani Qaida for beginners to Tajweed mastery, Surah
                memorization, and Quran translation.
              </p>
              <Link
                href="/free-trial"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] hover:text-[#185B45] group"
              >
                Start Your Adult Learning Plan
                <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </section>

      {/* 9. STUDENT LEARNING JOURNEY */}
      <section className="py-10 sm:py-12 bg-[#082F26] text-[#FAF8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Structured Progression
            </span>
            <RevealText
              text="The Student Learning Journey"
              as="h2"
              className="font-serif-display text-3xl sm:text-4xl font-bold"
            />
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-left">
            {[
              { stage: "Stage 1", title: "Noorani Qaida", desc: "Alphabet, Makharij & joining letters" },
              { stage: "Stage 2", title: "Nazra Fluency", desc: "Reading the Mushaf with confidence" },
              { stage: "Stage 3", title: "Tajweed Mastery", desc: "Applying rules of beautiful recitation" },
              { stage: "Stage 4", title: "Hifz / Surahs", desc: "Structured memorization & revision" },
              { stage: "Stage 5", title: "Understanding", desc: "Translation, Tafseer & Islamic Adab" },
            ].map((item) => (
              <StaggerItem key={item.stage}>
                <div className="h-full rounded-xl border border-[#C6A15B]/35 bg-[#124638]/60 p-4 space-y-1 hover:border-[#C6A15B] transition-colors">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C6A15B]">
                    {item.stage}
                  </span>
                  <h3 className="font-serif-display text-xl font-bold">{item.title}</h3>
                  <p className="text-xs text-[#FAF8F0]/80">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 10. PARENT TESTIMONIALS (Authentic / Transparent — No Fake Quotes) */}
      <section className="py-10 sm:py-12 bg-[#FAF8F0]">
        <RevealSection className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Parent &amp; Student Feedback
          </span>
          <RevealText
            text="Verified Family Reviews"
            as="h2"
            className="font-serif-display text-3xl sm:text-4xl font-bold text-[#123D32]"
          />
          <div className="bg-white rounded-2xl border border-[#C6A15B]/30 p-7 sm:p-9 shadow-sm max-w-3xl mx-auto space-y-4">
            <MessageSquareHeart className="w-9 h-9 text-[#C6A15B] mx-auto" />
            <h3 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Built on Honesty &amp; Trust
            </h3>
            <p className="text-sm sm:text-base text-[#242A27]/80 leading-relaxed">
              Saad Quran Academy publishes only genuine feedback from enrolled families.
              Experience our teaching quality firsthand with a complimentary 1-on-1 trial
              class before making any commitment.
            </p>
            <Link
              href="/free-trial"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#082F26] text-[#FAF8F0] text-sm font-semibold hover:bg-[#124638] transition-colors group"
            >
              Experience a Free Trial Class
              <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </RevealSection>
      </section>

      {/* 11. FREQUENTLY ASKED QUESTIONS (Animated Accordion) */}
      <section className="py-10 sm:py-12 bg-[#F3EFE0]/70 border-y border-[#C6A15B]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-7 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
              Common Questions
            </span>
            <RevealText
              text="Frequently Asked Questions"
              as="h2"
              className="font-serif-display text-3xl sm:text-4xl font-bold text-[#123D32]"
            />
          </div>

          <FaqAccordion items={FAQS} />

          <div className="text-center mt-6">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] hover:text-[#185B45] group"
            >
              Read All FAQs
              <ArrowRight className="w-4 h-4 text-[#C6A15B] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. FREE TRIAL REGISTRATION CTA */}
      <section className="py-12 sm:py-14 islamic-pattern-bg text-[#FAF8F0] text-center">
        <RevealSection className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
            Begin Today
          </p>
          <RevealText
            text="Ready to Begin Your Quran Journey?"
            as="h2"
            className="font-serif-display text-3xl sm:text-5xl font-bold"
          />
          <p className="text-base sm:text-lg text-[#FAF8F0]/85">
            Book your complimentary 1-on-1 trial session today. Choose your preferred
            teacher, time zone, and course with zero obligation.
          </p>
          <div className="pt-2">
            <Link
              href="/free-trial"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#C6A15B] text-[#082F26] font-bold text-base hover:bg-[#DFC388] hover:-translate-y-0.5 shadow-lg transition-all group"
            >
              BOOK YOUR FREE TRIAL CLASS
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </RevealSection>
      </section>
    </div>
  );
}
