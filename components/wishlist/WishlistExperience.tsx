"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Wishlist, WishlistReactions } from "@/types/wishlist";
import { FloatingWishlistCanvas } from "@/components/wishlist/FloatingWishlistCanvas";
import { WishlistForm } from "@/components/wishlist/WishlistForm";
import { WishlistCollection } from "@/components/wishlist/WishlistCollection";
import { WishlistModal } from "@/components/wishlist/WishlistModal";

const POLL_INTERVAL_MS = 60_000; // Poll Neon every 1 minute

interface WishlistExperienceProps {
  initialWishlists: Wishlist[];
  initialTotal: number;
  initialHasMore: boolean;
  initialError?: boolean;
}

export function WishlistExperience({
  initialWishlists,
  initialTotal,
  initialHasMore,
  initialError = false,
}: WishlistExperienceProps) {
  const [wishlists, setWishlists] = useState<Wishlist[]>(initialWishlists);
  const [total, setTotal] = useState<number>(initialTotal);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [selectedWishlist, setSelectedWishlist] = useState<Wishlist | null>(
    null
  );
  const [isLoadingCollection, setIsLoadingCollection] = useState(false);
  const [activeSearch, setActiveSearch] = useState("");
  const latestTimestampRef = useRef<string>(
    initialWishlists[0]?.createdAt ?? new Date(0).toISOString()
  );

  // Merge new wishlists without duplicates
  const prependWishlists = useCallback((incoming: Wishlist[]) => {
    if (incoming.length === 0) return;

    setWishlists((prev) => {
      const existingIds = new Set(prev.map((w) => w.id));
      const uniqueIncoming = incoming.filter((w) => !existingIds.has(w.id));
      if (uniqueIncoming.length === 0) return prev;

      setTotal((t) => t + uniqueIncoming.length);
      const newest = uniqueIncoming[0]?.createdAt;
      if (newest && newest > latestTimestampRef.current) {
        latestTimestampRef.current = newest;
      }
      return [...uniqueIncoming, ...prev];
    });
  }, []);

  // Poll Neon every 60 seconds for newly submitted wishlists
  useEffect(() => {
    const pollForUpdates = async () => {
      if (document.visibilityState === "hidden") return;
      if (activeSearch.length > 0) return;

      try {
        const after = encodeURIComponent(latestTimestampRef.current);
        const res = await fetch(`/api/wishlists?after=${after}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { wishlists?: Wishlist[] };
        if (Array.isArray(data.wishlists) && data.wishlists.length > 0) {
          prependWishlists(data.wishlists);
        }
      } catch {
        // Silent retry on next 1-minute interval
      }
    };

    const intervalId = window.setInterval(pollForUpdates, POLL_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [activeSearch, prependWishlists]);

  const handleWishlistCreated = useCallback(
    (created: Wishlist) => {
      prependWishlists([created]);
    },
    [prependWishlists]
  );

  const handleLoadMore = useCallback(async () => {
    setIsLoadingCollection(true);
    try {
      const params = new URLSearchParams({
        limit: "24",
        offset: String(wishlists.length),
      });
      if (activeSearch) {
        params.set("search", activeSearch);
      }

      const res = await fetch(`/api/wishlists?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        wishlists: Wishlist[];
        total: number;
        hasMore: boolean;
      };

      setWishlists((prev) => {
        const existingIds = new Set(prev.map((w) => w.id));
        const next = data.wishlists.filter((w) => !existingIds.has(w.id));
        return [...prev, ...next];
      });
      setTotal(data.total);
      setHasMore(data.hasMore);
    } finally {
      setIsLoadingCollection(false);
    }
  }, [wishlists.length, activeSearch]);

  const handleSearch = useCallback(async (query: string) => {
    setActiveSearch(query);
    setIsLoadingCollection(true);
    try {
      const params = new URLSearchParams({
        limit: "24",
        offset: "0",
      });
      if (query) {
        params.set("search", query);
      }

      const res = await fetch(`/api/wishlists?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        wishlists: Wishlist[];
        total: number;
        hasMore: boolean;
      };

      setWishlists(data.wishlists);
      setTotal(data.total);
      setHasMore(data.hasMore);
    } finally {
      setIsLoadingCollection(false);
    }
  }, []);

  const handleReactionUpdate = useCallback(
    (wishlistId: string, reactions: WishlistReactions) => {
      setWishlists((prev) =>
        prev.map((w) => (w.id === wishlistId ? { ...w, reactions } : w))
      );
      setSelectedWishlist((prev) =>
        prev && prev.id === wishlistId ? { ...prev, reactions } : prev
      );
    },
    []
  );

  return (
    <>
      <FloatingWishlistCanvas
        wishlists={wishlists}
        totalCount={total}
        onSelectWishlist={setSelectedWishlist}
        onReactionUpdate={handleReactionUpdate}
        hasError={initialError}
      />

      <WishlistForm onWishlistCreated={handleWishlistCreated} />

      <WishlistCollection
        wishlists={wishlists}
        total={total}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
        onSearch={handleSearch}
        onSelectWishlist={setSelectedWishlist}
        onReactionUpdate={handleReactionUpdate}
        isLoading={isLoadingCollection}
      />

      <WishlistModal
        wishlist={selectedWishlist}
        onClose={() => setSelectedWishlist(null)}
        onReactionUpdate={handleReactionUpdate}
      />
    </>
  );
}
