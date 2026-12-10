import React from "react";

export function Reindeer({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Antlers */}
      <path
        d="M44 36C38 22 30 16 24 12M36 24L39 14M30 18L22 21"
        stroke="#78350F"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M76 36C82 22 90 16 96 12M84 24L81 14M90 18L98 21"
        stroke="#78350F"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ears */}
      <ellipse cx="36" cy="42" rx="9" ry="5" transform="rotate(-25 36 42)" fill="#92400E" />
      <ellipse cx="84" cy="42" rx="9" ry="5" transform="rotate(25 84 42)" fill="#92400E" />
      {/* Body */}
      <ellipse cx="60" cy="92" rx="22" ry="20" fill="#92400E" />
      {/* Scarf */}
      <path
        d="M42 74C52 80 68 80 78 74L75 84C65 88 55 88 45 84Z"
        fill="#C81D25"
      />
      <rect x="65" y="78" width="9" height="18" rx="4" fill="#DC2626" />
      {/* Head */}
      <ellipse cx="60" cy="54" rx="22" ry="21" fill="#B45309" />
      {/* Snout */}
      <ellipse cx="60" cy="64" rx="14" ry="10" fill="#FDE68A" />
      {/* Eyes */}
      <circle cx="50" cy="49" r="3.2" fill="#1E293B" />
      <circle cx="70" cy="49" r="3.2" fill="#1E293B" />
      <circle cx="51" cy="48" r="1" fill="#FFFFFF" />
      <circle cx="71" cy="48" r="1" fill="#FFFFFF" />
      {/* Rudolph's Glowing Red Nose */}
      <circle cx="60" cy="61" r="6" fill="#EF4444" />
      <circle cx="58" cy="59" r="1.8" fill="#FCA5A5" />
      {/* Bell */}
      <circle cx="60" cy="83" r="4" fill="#FBBF24" />
    </svg>
  );
}
