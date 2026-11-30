"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const cleanNumber = rawNumber.replace(/[^0-9]/g, "");
  const message = encodeURIComponent(
    "Assalamu Alaikum, I would like to enquire about online Quran classes at Saad Quran Academy."
  );

  return (
    <a
      href={`https://wa.me/${cleanNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact Saad Quran Academy on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#185B45] hover:bg-[#123D32] text-[#FAF8F0] px-4 py-3 rounded-full shadow-lg border border-[#C6A15B]/60 transition-all duration-300 hover:scale-105 group"
    >
      <MessageCircle className="w-5 h-5 text-[#C6A15B]" />
      <span className="hidden sm:inline text-sm font-semibold tracking-wide">
        WhatsApp Us
      </span>
    </a>
  );
}
