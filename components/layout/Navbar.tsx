"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, User, BookOpen } from "lucide-react";
import { BrandCrest } from "@/components/ui/IslamicPattern";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/teachers", label: "Teachers" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const useDarkHeader = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300 border-b",
        useDarkHeader
          ? "bg-[#082F26]/85 backdrop-blur-md border-[#C6A15B]/25 text-[#FAF8F0]"
          : "glass-ivory border-[#C6A15B]/30 text-[#123D32] shadow-sm"
      )}
    >
      {/* Compact Top Announcement Bar */}
      <div className="bg-[#082F26] text-[#FAF8F0] text-[11px] py-1 px-4 text-center border-b border-[#C6A15B]/30 truncate">
        <span className="text-[#C6A15B] font-semibold tracking-wide">
          SAAD QURAN ACADEMY
        </span>
        <span className="mx-2 text-[#C6A15B]/50">|</span>
        <span className="opacity-95">
          Your Time. Your Pace. Your Quran Journey. — Secure Your Dunya &amp; Akhirah.
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-14">
          {/* Animated Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <BrandCrest className="w-8 h-8 transition-transform duration-300 group-hover:scale-105 shrink-0" />
            </motion.div>
            <div className="leading-none">
              <span
                className={cn(
                  "block font-serif-display text-lg font-bold tracking-wide whitespace-nowrap transition-colors",
                  useDarkHeader ? "text-[#FAF8F0]" : "text-[#123D32]"
                )}
              >
                SAAD QURAN
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#C6A15B] whitespace-nowrap mt-0.5">
                International Academy
              </span>
            </div>
          </Link>

          {/* Desktop Navigation with Animated Gold Underline */}
          <nav
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0"
            aria-label="Main Navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors",
                    isActive
                      ? useDarkHeader
                        ? "text-[#C6A15B] font-semibold"
                        : "text-[#123D32] font-semibold"
                      : useDarkHeader
                      ? "text-[#FAF8F0]/85 hover:text-[#C6A15B]"
                      : "text-[#242A27]/80 hover:text-[#123D32] hover:bg-[#123D32]/5"
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-gold-underline"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute left-2 right-2 -bottom-0.5 h-[2px] rounded-full bg-[#C6A15B]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              href="/login"
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all",
                useDarkHeader
                  ? "text-[#FAF8F0] border-[#C6A15B]/50 hover:bg-[#124638]"
                  : "text-[#123D32] border-[#123D32]/25 hover:border-[#123D32] hover:bg-[#123D32]/5"
              )}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Login</span>
            </Link>
            <Link
              href="/free-trial"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#C6A15B] text-[#082F26] hover:bg-[#DFC388] shadow-sm whitespace-nowrap transition-all hover:-translate-y-0.5"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Book Free Trial</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={cn(
              "lg:hidden p-1.5 rounded-lg transition-colors",
              useDarkHeader
                ? "text-[#FAF8F0] hover:bg-[#124638]"
                : "text-[#123D32] hover:bg-[#123D32]/10"
            )}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-[#C6A15B]/20 bg-[#FAF8F0] text-[#242A27] px-4 py-4 space-y-2"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "px-3 py-2 rounded-lg text-sm font-medium",
                      isActive
                        ? "bg-[#123D32] text-[#FAF8F0]"
                        : "text-[#242A27] hover:bg-[#123D32]/10"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
            <div className="pt-3 border-t border-[#C6A15B]/20 flex flex-col gap-2">
              <Link
                href="/free-trial"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-lg text-sm font-semibold bg-[#123D32] text-[#FAF8F0] border border-[#C6A15B]/50"
              >
                Book Your Free Trial Class
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-lg text-sm font-semibold border border-[#123D32]/30 text-[#123D32]"
                >
                  Portal Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-lg text-sm font-semibold border border-[#C6A15B]/50 text-[#123D32] bg-[#C6A15B]/15"
                >
                  Register
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
