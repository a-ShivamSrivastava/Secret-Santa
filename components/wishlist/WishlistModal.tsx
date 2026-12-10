"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import type { Wishlist, WishlistReactions } from "@/types/wishlist";
import { ReactionBar } from "@/components/wishlist/ReactionBar";
import {
  ChristmasTreeIcon,
  StarIcon,
  WishlistOrnament,
} from "@/components/christmas/FestiveDecorations";

interface WishlistModalProps {
  wishlist: Wishlist | null;
  onClose: () => void;
  onReactionUpdate: (wishlistId: string, reactions: WishlistReactions) => void;
}

export function WishlistModal({
  wishlist,
  onClose,
  onReactionUpdate,
}: WishlistModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!wishlist) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [wishlist, onClose]);

  return (
    <AnimatePresence>
      {wishlist && (
        <motion.div
          key="wishlist-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            key={wishlist.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wishlist-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, y: 16 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border-2 border-[#FDE68A] bg-[#FFFDF9] p-6 sm:p-8 text-slate-900 shadow-[0_28px_80px_rgba(0,0,0,0.6)]"
          >
            {/* Top festive ribbon */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-3 bg-gradient-to-r from-[#C81D25] via-[#F59E0B] to-[#14532D]"
            />

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close wishlist modal"
              className="absolute right-4 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:text-[#C81D25] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C81D25]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3.5 pt-2 pr-10">
              <WishlistOrnament seed={wishlist.id} className="w-12 h-12 shrink-0" />
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C81D25]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Christmas Wishlist</span>
                </p>
                <h3
                  id="wishlist-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
                >
                  {wishlist.firstName} {wishlist.lastName}
                </h3>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/40 p-4 sm:p-5">
              <ol className="space-y-3">
                {wishlist.items.map((item, idx) => (
                  <li
                    key={`${wishlist.id}-modal-${idx}`}
                    className="flex items-start gap-3 text-base text-slate-800"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-xs font-bold text-white mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="break-words leading-relaxed font-medium">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <ReactionBar
                wishlistId={wishlist.id}
                reactions={wishlist.reactions}
                onReactionUpdate={onReactionUpdate}
                size="md"
              />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#14532D]">
                <ChristmasTreeIcon className="w-5 h-5" />
                <span>Sent to Santa&apos;s Workshop</span>
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                <StarIcon className="w-4 h-4" />
                <span>
                  {new Date(wishlist.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
