"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Shuffle, Sparkles } from "lucide-react";
import type { Wishlist, WishlistReactions } from "@/types/wishlist";
import { WishlistCard } from "@/components/wishlist/WishlistCard";
import {
  SnowflakeIcon,
  StarIcon,
} from "@/components/christmas/FestiveDecorations";


interface FloatingWishlistCanvasProps {
  wishlists: Wishlist[];
  totalCount: number;
  onSelectWishlist: (wishlist: Wishlist) => void;
  onReactionUpdate: (wishlistId: string, reactions: WishlistReactions) => void;
  hasError?: boolean;
}

function getMotionParams(seed: string, index: number) {
  let hash = index * 17;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const dirX = hash % 2 === 0 ? 1 : -1;
  const dirY = hash % 3 === 0 ? 1 : -1;
  const amplitudeX = 8 + (hash % 10); // 8..17px (safe inside cell)
  const amplitudeY = 8 + ((hash >> 3) % 10); // 8..17px
  const rotateDeg = ((hash % 5) - 2) * 0.9; // -1.8..1.8deg
  const duration = 6.5 + ((hash % 50) / 10); // 6.5s..11.4s
  const delay = (index % 6) * 0.35;

  return {
    x: [0, dirX * amplitudeX, -dirX * (amplitudeX * 0.7), 0],
    y: [0, dirY * amplitudeY, -dirY * (amplitudeY * 0.65), 0],
    rotate: [0, rotateDeg, -rotateDeg * 0.7, 0],
    duration,
    delay,
  };
}

const SKY_MAX_CARDS = 8;
const SKY_MOBILE_CARDS = 6;
const AUTO_CYCLE_INTERVAL_MS = 8_000;

export function FloatingWishlistCanvas({
  wishlists,
  totalCount,
  onSelectWishlist,
  onReactionUpdate,
  hasError = false,
}: FloatingWishlistCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const [skyCap, setSkyCap] = useState(SKY_MAX_CARDS);
  const [offsetIndex, setOffsetIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateCap = () => {
      if (window.innerWidth < 640) {
        setSkyCap(SKY_MOBILE_CARDS);
      } else {
        setSkyCap(SKY_MAX_CARDS);
      }
    };

    updateCap();
    window.addEventListener("resize", updateCap);
    return () => window.removeEventListener("resize", updateCap);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || wishlists.length <= skyCap) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setOffsetIndex((prev) => (prev + skyCap) % wishlists.length);
    }, AUTO_CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, wishlists.length, skyCap]);

  const visibleWishlists = useMemo(() => {
    if (wishlists.length <= skyCap) {
      return wishlists;
    }
    const result: Wishlist[] = [];
    for (let i = 0; i < skyCap; i++) {
      result.push(wishlists[(offsetIndex + i) % wishlists.length]);
    }
    return result;
  }, [wishlists, skyCap, offsetIndex]);

  const handleShuffle = () => {
    if (wishlists.length <= skyCap) return;
    setOffsetIndex((prev) => (prev + skyCap) % wishlists.length);
  };

  return (
    <section
      id="floating-sky"
      aria-labelledby="floating-sky-heading"
      className="relative z-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Live Winter Sky</span>
          </div>
          <h2
            id="floating-sky-heading"
            className="font-display text-3xl sm:text-4xl font-bold text-[#FFFDF9] mt-1"
          >
            Floating Christmas Wishlists
          </h2>
          <p className="mt-1 text-sm text-emerald-100/80">
            Click any floating card to open the full wishlist. Updates
            automatically every minute.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {totalCount > 0 && (
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-emerald-50">
              Showing {visibleWishlists.length} of {totalCount}{" "}
              {totalCount === 1 ? "wish" : "wishes"}
            </span>
          )}

          {wishlists.length > skyCap && (
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A]/40 bg-[#FDE68A]/10 px-4 py-1.5 text-xs font-semibold text-[#FDE68A] hover:bg-[#FDE68A]/20 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cycle Sky</span>
            </button>
          )}
        </div>
      </div>

      {/* Bounded sky container */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#0A1E32]/85 via-[#0E2926]/80 to-[#113127]/85 p-5 sm:p-8 shadow-[inset_0_0_80px_rgba(255,255,255,0.04)]"
      >
        {/* Decorative ambient stars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 left-8 opacity-40"
        >
          <StarIcon className="w-6 h-6" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-8 opacity-35"
        >
          <SnowflakeIcon className="w-8 h-8" />
        </div>

        {hasError && wishlists.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-bold text-[#FDE68A]">
              Santa&apos;s workshop is temporarily unavailable
            </p>
            <p className="mt-2 text-sm text-emerald-100/75 max-w-md mx-auto">
              We couldn&apos;t load the floating wishlists right now. Please
              check back shortly or verify the database connection.
            </p>
          </div>
        ) : visibleWishlists.length === 0 ? (
          <div className="py-16 text-center">
            <SnowflakeIcon className="w-12 h-12 mx-auto mb-3 opacity-80" />
            <p className="font-display text-2xl font-bold text-[#FFFDF9]">
              The winter sky is waiting for the first wish!
            </p>
            <p className="mt-2 text-sm text-emerald-100/80 max-w-md mx-auto">
              Be the first to send your Christmas wishlist to Santa below and
              watch it float right here.
            </p>
          </div>
        ) : (
          <div
            tabIndex={visibleWishlists.length > 4 ? 0 : undefined}
            aria-label={
              visibleWishlists.length > 4
                ? "Scrollable floating wishlists"
                : undefined
            }
            className={
              visibleWishlists.length > 4
                ? "max-h-[34rem] overflow-y-auto px-3 py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] rounded-2xl"
                : ""
            }
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 py-2">
            {visibleWishlists.map((wishlist, index) => {
              const motionParams = getMotionParams(wishlist.id, index);

              return (
                <motion.div
                  key={wishlist.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, scale: 1 }
                      : {
                          opacity: 1,
                          scale: 1,
                          x: motionParams.x,
                          y: motionParams.y,
                          rotate: motionParams.rotate,
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.2 }
                      : {
                          opacity: { duration: 0.4 },
                          scale: { duration: 0.4 },
                          x: {
                            duration: motionParams.duration,
                            repeat: Infinity,
                            repeatType: "mirror",
                            ease: "easeInOut",
                            delay: motionParams.delay,
                          },
                          y: {
                            duration: motionParams.duration * 1.12,
                            repeat: Infinity,
                            repeatType: "mirror",
                            ease: "easeInOut",
                            delay: motionParams.delay,
                          },
                          rotate: {
                            duration: motionParams.duration * 1.25,
                            repeat: Infinity,
                            repeatType: "mirror",
                            ease: "easeInOut",
                            delay: motionParams.delay,
                          },
                        }
                  }
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                  className="will-change-transform"
                >
                  <WishlistCard
                    wishlist={wishlist}
                    onSelect={onSelectWishlist}
                    onReactionUpdate={onReactionUpdate}
                    compact
                  />
                </motion.div>
              );
            })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
