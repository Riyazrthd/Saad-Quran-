import React from "react";

export function BrandCrest({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer 8-point Islamic Star */}
      <path
        d="M32 4L39.5 14.5L52 12L49.5 24.5L60 32L49.5 39.5L52 52L39.5 49.5L32 60L24.5 49.5L12 52L14.5 39.5L4 32L14.5 24.5L12 12L24.5 14.5L32 4Z"
        stroke="#C6A15B"
        strokeWidth="2"
        fill="#123D32"
      />
      {/* Inner Mosque Arch */}
      <path
        d="M22 44V30C22 23.5 27 19 32 16C37 19 42 23.5 42 30V44H22Z"
        stroke="#C6A15B"
        strokeWidth="1.6"
        fill="#185B45"
      />
      {/* Open Quran Motif */}
      <path
        d="M25 36C27.5 34.5 30 35 32 36.5C34 35 36.5 34.5 39 36V41C36.5 39.8 34 40 32 41.5C30 40 27.5 39.8 25 41V36Z"
        stroke="#FAF8F0"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}

export function GoldDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C6A15B]" />
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className="text-[#C6A15B]"
        aria-hidden="true"
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C6A15B]" />
    </div>
  );
}
