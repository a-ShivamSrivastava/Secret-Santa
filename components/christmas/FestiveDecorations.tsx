import React from "react";

interface IconProps {
  className?: string;
}

export function ChristmasTreeIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 6L17 24H25L13 38H22L10 52H54L42 38H51L39 24H47L32 6Z" fill="#166534" />
      <path d="M32 6L24 24H32V52H54L42 38H51L39 24H47L32 6Z" fill="#14532D" />
      <rect x="28" y="52" width="8" height="8" rx="1.5" fill="#78350F" />
      <path
        d="M32 2L34.2 6.8L39.5 7.4L35.5 11L36.6 16.2L32 13.6L27.4 16.2L28.5 11L24.5 7.4L29.8 6.8L32 2Z"
        fill="#FBBF24"
      />
      <circle cx="26" cy="30" r="2.6" fill="#C81D25" />
      <circle cx="38" cy="34" r="2.6" fill="#FBBF24" />
      <circle cx="23" cy="45" r="2.8" fill="#FBBF24" />
      <circle cx="40" cy="46" r="2.8" fill="#C81D25" />
      <circle cx="32" cy="41" r="2.4" fill="#FFFFFF" />
    </svg>
  );
}

export function GiftBoxIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="12" y="26" width="40" height="30" rx="4" fill="#C81D25" />
      <rect x="9" y="18" width="46" height="10" rx="3" fill="#DC2626" />
      <rect x="29" y="18" width="6" height="38" fill="#FBBF24" />
      <rect x="12" y="37" width="40" height="5" fill="#FBBF24" />
      <path
        d="M32 18C27 10 18 10 19 16C20 19 27 19 32 18Z"
        fill="#F59E0B"
      />
      <path
        d="M32 18C37 10 46 10 45 16C44 19 37 19 32 18Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

export function BellIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 10C22 10 16 18 16 28V39L10 47H54L48 39V28C48 18 42 10 32 10Z"
        fill="#F59E0B"
      />
      <path
        d="M32 10C39 10 44 16 45.5 24H18.5C20 16 25 10 32 10Z"
        fill="#FBBF24"
      />
      <circle cx="32" cy="51" r="5" fill="#B45309" />
      <path d="M24 12C27 7 37 7 40 12" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="10" r="3" fill="#C81D25" />
    </svg>
  );
}

export function SnowflakeIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round">
        <line x1="32" y1="8" x2="32" y2="56" />
        <line x1="11" y1="20" x2="53" y2="44" />
        <line x1="53" y1="20" x2="11" y2="44" />
        <polyline points="26,14 32,20 38,14" />
        <polyline points="26,50 32,44 38,50" />
        <polyline points="16,28 21,26 19,20" />
        <polyline points="48,36 43,38 45,44" />
        <polyline points="45,20 43,26 48,28" />
        <polyline points="19,44 21,38 16,36" />
      </g>
      <circle cx="32" cy="32" r="4" fill="#BAE6FD" />
    </svg>
  );
}

export function StarIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 6L39.6 22.3L57.5 24.6L44.3 37L47.8 54.8L32 46.1L16.2 54.8L19.7 37L6.5 24.6L24.4 22.3L32 6Z"
        fill="#FBBF24"
        stroke="#D97706"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M32 14L36.5 24L47 25.4L39.2 32.8L41.2 43.3L32 38.2L22.8 43.3L24.8 32.8L17 25.4L27.5 24L32 14Z"
        fill="#FDE68A"
      />
    </svg>
  );
}

export function CandyCaneIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M40 24C40 16.5 34 11 27 11C20 11 15 16.5 15 24V27"
        stroke="#FFFFFF"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M40 24V52"
        stroke="#FFFFFF"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M40 24C40 16.5 34 11 27 11C20 11 15 16.5 15 24V27M40 24V52"
        stroke="#C81D25"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray="6 7"
      />
    </svg>
  );
}

const ORNAMENTS = [
  GiftBoxIcon,
  ChristmasTreeIcon,
  BellIcon,
  SnowflakeIcon,
  StarIcon,
  CandyCaneIcon,
];

export function WishlistOrnament({
  seed,
  className = "w-8 h-8",
}: {
  seed: string;
  className?: string;
}) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const Icon = ORNAMENTS[hash % ORNAMENTS.length];
  return <Icon className={className} />;
}
