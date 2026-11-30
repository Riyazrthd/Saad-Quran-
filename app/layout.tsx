import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Cormorant_Garamond,
  Amiri,
  Noto_Naskh_Arabic,
} from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

const notoArabic = Noto_Naskh_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Saad Quran Academy | Learn Quran Online Worldwide",
    template: "%s | Saad Quran Academy",
  },
  description:
    "Saad Quran Academy — Your Time. Your Pace. Your Quran Journey. Secure Your Dunya & Akhirah. Learn Noorani Qaida, Quran Reading, Tajweed, Hifz-ul-Quran, and Islamic Studies 1-on-1 with qualified male and female teachers.",
  keywords: [
    "Online Quran Academy",
    "Learn Quran Online",
    "Noorani Qaida Online",
    "Quran with Tajweed",
    "Hifz ul Quran Online",
    "Female Quran Teacher",
    "Saad Quran Academy",
    "Islamic Studies Online",
  ],
  openGraph: {
    title: "Saad Quran Academy | Your Time. Your Pace. Your Quran Journey.",
    description:
      "Connect with qualified male and female Quran teachers worldwide. Flexible timings across India, UK, USA, UAE, Saudi Arabia, Canada, and Australia.",
    type: "website",
    locale: "en_US",
    siteName: "Saad Quran Academy",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${cormorant.variable} ${amiri.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FAF8F0] text-[#242A27] selection:bg-[#C6A15B]/30 selection:text-[#123D32]"
      >
        {children}
      </body>
    </html>
  );
}
