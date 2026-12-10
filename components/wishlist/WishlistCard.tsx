"use client";

import { WishlistOrnament } from "@/components/christmas/FestiveDecorations";
import type { Wishlist } from "@/types/wishlist";

interface WishlistCardProps {
  wishlist: Wishlist;
  onSelect: (wishlist: Wishlist) => void;
  compact?: boolean;
}

export function WishlistCard({
  wishlist,
  onSelect,
  compact = false,
}: WishlistCardProps) {
  const fullName = `${wishlist.firstName} ${wishlist.lastName}`;

  return (
    <button
      type="button"
      onClick={() => onSelect(wishlist)}
      aria-label={`View ${fullName}'s Christmas wishlist (${wishlist.items.length} ${wishlist.items.length === 1 ? "item" : "items"})`}
      className="group relative flex w-full flex-col justify-between rounded-2xl border border-[#FDE68A]/70 bg-[#FFFDF9]/95 p-4 text-left text-slate-900 shadow-[0_12px_30px_rgba(0,0,0,0.28)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-[#F59E0B] hover:shadow-[0_16px_38px_rgba(245,158,11,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
    >
      {/* Festive top accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-gradient-to-r from-[#C81D25] via-[#F59E0B] to-[#14532D]"
      />

      <div>
        <div className="flex items-start justify-between gap-2.5 pt-1">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C81D25]">
              Wishlist
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
              {wishlist.firstName} {wishlist.lastName}
            </h3>
          </div>
          <WishlistOrnament
            seed={wishlist.id}
            className="w-8 h-8 shrink-0 transition-transform duration-200 group-hover:scale-110"
          />
        </div>

        <ul
          className={`mt-3 space-y-1.5 text-xs sm:text-sm text-slate-700 ${
            compact ? "line-clamp-3" : ""
          }`}
        >
          {wishlist.items.map((item, idx) => (
            <li key={`${wishlist.id}-${idx}`} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14532D]"
              />
              <span className="line-clamp-1 break-words">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-[#14532D]">
        <span>
          {wishlist.items.length}{" "}
          {wishlist.items.length === 1 ? "wish" : "wishes"}
        </span>
        <span className="text-[#C81D25] group-hover:underline">
          Open card →
        </span>
      </div>
    </button>
  );
}
