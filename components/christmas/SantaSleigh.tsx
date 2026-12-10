"use client";

import { motion, useReducedMotion } from "framer-motion";

export function SantaSleigh() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full overflow-hidden h-20 sm:h-24 select-none"
    >
      <motion.div
        initial={prefersReducedMotion ? { x: "35%" } : { x: "-25%" }}
        animate={
          prefersReducedMotion
            ? { x: "35%" }
            : {
                x: ["-25%", "115%"],
                y: [6, -6, 4, -5, 6],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                x: {
                  duration: 24,
                  repeat: Infinity,
                  ease: "linear",
                },
                y: {
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }
        }
        className="absolute top-2 left-0 w-64 sm:w-80 opacity-90"
      >
        <svg viewBox="0 0 360 90" fill="none" className="w-full h-auto">
          {/* Magic stardust trail */}
          <circle cx="14" cy="56" r="2" fill="#FDE68A" opacity="0.7" />
          <circle cx="28" cy="50" r="2.5" fill="#FBBF24" opacity="0.8" />
          <circle cx="44" cy="58" r="1.8" fill="#FFFDF9" opacity="0.7" />
          {/* Sleigh runners */}
          <path
            d="M52 72H130C142 72 148 64 146 58"
            stroke="#FBBF24"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Sleigh body */}
          <path
            d="M58 46H122L134 62H62C54 62 50 54 58 46Z"
            fill="#C81D25"
          />
          <path d="M58 46H122" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          {/* Gift sack */}
          <circle cx="76" cy="42" r="11" fill="#166534" />
          <rect x="70" y="32" width="12" height="8" rx="2" fill="#FBBF24" />
          {/* Santa */}
          <circle cx="102" cy="36" r="8" fill="#FDE68A" />
          <path d="M94 34C94 25 110 25 110 34Z" fill="#C81D25" />
          <circle cx="111" cy="27" r="3" fill="#FFFFFF" />
          <path d="M94 42C98 48 106 48 110 42" fill="#FFFFFF" />
          {/* Reins */}
          <path
            d="M124 48C165 54 205 52 248 44"
            stroke="#FDE68A"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {/* Reindeer 1 */}
          <g transform="translate(185, 28)">
            <ellipse cx="22" cy="24" rx="14" ry="8" fill="#92400E" />
            <circle cx="36" cy="16" r="6" fill="#92400E" />
            <path d="M36 10L33 2M36 10L41 3" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 31L10 42M28 31L33 42" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Lead Reindeer (Rudolph) */}
          <g transform="translate(245, 22)">
            <ellipse cx="22" cy="24" rx="14" ry="8" fill="#B45309" />
            <circle cx="36" cy="16" r="6" fill="#B45309" />
            <circle cx="43" cy="16" r="2.8" fill="#EF4444" />
            <path d="M36 10L33 2M36 10L41 3" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 31L10 42M28 31L33 42" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
