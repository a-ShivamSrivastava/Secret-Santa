"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import type { Wishlist, WishlistReactions } from "@/types/wishlist";
import { WishlistCard } from "@/components/wishlist/WishlistCard";

interface WishlistCollectionProps {
  wishlists: Wishlist[];
  total: number;
  hasMore: boolean;
  onLoadMore: () => Promise<void>;
  onSearch: (query: string) => Promise<void>;
  onSelectWishlist: (wishlist: Wishlist) => void;
  onReactionUpdate: (wishlistId: string, reactions: WishlistReactions) => void;
  isLoading: boolean;
}

export function WishlistCollection({
  wishlists,
  total,
  hasMore,
  onLoadMore,
  onSearch,
  onSelectWishlist,
  onReactionUpdate,
  isLoading,
}: WishlistCollectionProps) {
  const [query, setQuery] = useState("");

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSearch(query.trim());
  };

  const handleClear = async () => {
    setQuery("");
    await onSearch("");
  };

  return (
    <section
      id="all-wishlists"
      aria-labelledby="all-wishlists-heading"
      className="relative z-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="all-wishlists-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-[#FFFDF9]"
          >
            Browse All Submitted Wishlists
          </h2>
          <p className="mt-1 text-sm text-emerald-100/75">
            Explore every wish shared on the Amicus Wishboard ({total} total).
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-sm items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-100/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or wish..."
              aria-label="Search wishlists by name or item"
              className="w-full rounded-full border border-white/20 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-emerald-100/50 focus:border-[#FBBF24] focus:outline-none focus:ring-2 focus:ring-[#FBBF24]/30"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-full bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] transition disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
          >
            Search
          </button>
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full border border-white/20 px-3 py-2 text-xs font-medium text-emerald-100 hover:bg-white/10 transition"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {wishlists.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-sm text-emerald-100/75">
          {isLoading
            ? "Searching Santa's list..."
            : "No matching wishlists found."}
        </div>
      ) : (
        <div
          tabIndex={wishlists.length > 4 ? 0 : undefined}
          aria-label={
            wishlists.length > 4 ? "Scrollable submitted wishlists" : undefined
          }
          className={
            wishlists.length > 4
              ? "max-h-[34rem] overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              : ""
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlists.map((wishlist) => (
              <WishlistCard
                key={`collection-${wishlist.id}`}
                wishlist={wishlist}
                onSelect={onSelectWishlist}
                onReactionUpdate={onReactionUpdate}
              />
            ))}
          </div>
        </div>
      )}

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={onLoadMore}
            className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A]/40 bg-[#FDE68A]/10 px-6 py-2.5 text-sm font-semibold text-[#FDE68A] hover:bg-[#FDE68A]/20 transition disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
          >
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isLoading ? "Loading..." : "Load More Wishlists"}</span>
          </button>
        </div>
      )}
    </section>
  );
}
