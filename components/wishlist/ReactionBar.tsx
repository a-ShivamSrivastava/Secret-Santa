"use client";

import { useState, useSyncExternalStore } from "react";
import type { ReactionType, WishlistReactions } from "@/types/wishlist";

const STORAGE_KEY = "amicus_wishlist_reactions_v1";
const SYNC_EVENT = "amicus-reaction-sync";
const EMPTY_REACTIONS: ReactionType[] = [];

const REACTION_OPTIONS: {
  type: ReactionType;
  emoji: string;
  label: string;
}[] = [
  { type: "laugh", emoji: "😂", label: "Laugh" },
  { type: "love", emoji: "😍", label: "Love" },
  { type: "sad", emoji: "😢", label: "Sad" },
];

const cachedSnapshots = new Map<string, { raw: string | null; list: ReactionType[] }>();

function getStoredReactionsForCard(wishlistId: string): ReactionType[] {
  if (typeof window === "undefined") return EMPTY_REACTIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const cached = cachedSnapshots.get(wishlistId);
    if (cached && cached.raw === raw) {
      return cached.list;
    }

    if (!raw) {
      cachedSnapshots.set(wishlistId, { raw, list: EMPTY_REACTIONS });
      return EMPTY_REACTIONS;
    }

    const parsed = JSON.parse(raw) as Record<string, ReactionType[]>;
    const list = Array.isArray(parsed[wishlistId]) ? parsed[wishlistId] : EMPTY_REACTIONS;
    cachedSnapshots.set(wishlistId, { raw, list });
    return list;
  } catch {
    return EMPTY_REACTIONS;
  }
}

function subscribeToReactions(callback: () => void) {
  window.addEventListener(SYNC_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SYNC_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function saveStoredReaction(wishlistId: string, reaction: ReactionType) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw
      ? (JSON.parse(raw) as Record<string, ReactionType[]>)
      : {};
    const existing = Array.isArray(parsed[wishlistId]) ? parsed[wishlistId] : [];
    if (!existing.includes(reaction)) {
      parsed[wishlistId] = [...existing, reaction];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface ReactionBarProps {
  wishlistId: string;
  reactions: WishlistReactions;
  onReactionUpdate: (wishlistId: string, reactions: WishlistReactions) => void;
  size?: "sm" | "md";
}

export function ReactionBar({
  wishlistId,
  reactions,
  onReactionUpdate,
  size = "sm",
}: ReactionBarProps) {
  const reacted = useSyncExternalStore(
    subscribeToReactions,
    () => getStoredReactionsForCard(wishlistId),
    () => EMPTY_REACTIONS
  );
  const [pending, setPending] = useState<ReactionType | null>(null);

  const handleReact = async (
    event: React.MouseEvent<HTMLButtonElement>,
    type: ReactionType
  ) => {
    event.stopPropagation();
    if (reacted.includes(type) || pending === type) return;

    setPending(type);
    const optimistic: WishlistReactions = {
      ...reactions,
      [type]: (reactions[type] ?? 0) + 1,
    };
    onReactionUpdate(wishlistId, optimistic);
    saveStoredReaction(wishlistId, type);

    try {
      const res = await fetch(`/api/wishlists/${wishlistId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: type }),
      });

      if (res.ok) {
        const data = (await res.json()) as { reactions?: WishlistReactions };
        if (data.reactions) {
          onReactionUpdate(wishlistId, data.reactions);
        }
      }
    } catch {
      // Keep optimistic count if offline; next poll syncs
    } finally {
      setPending(null);
    }
  };

  const buttonClasses =
    size === "md"
      ? "px-3 py-1.5 text-sm gap-1.5"
      : "px-2 py-1 text-xs gap-1";

  return (
    <div
      className="flex items-center gap-1.5"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {REACTION_OPTIONS.map(({ type, emoji, label }) => {
        const hasReacted = reacted.includes(type);
        const count = reactions[type] ?? 0;

        return (
          <button
            key={type}
            type="button"
            disabled={hasReacted || pending === type}
            aria-pressed={hasReacted}
            aria-label={`${label} reaction (${count})${hasReacted ? ", already reacted" : ""}`}
            onClick={(e) => handleReact(e, type)}
            className={`inline-flex items-center rounded-full border font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C81D25] ${buttonClasses} ${
              hasReacted
                ? "border-[#C81D25]/40 bg-red-50 text-[#991B1B] cursor-default"
                : "border-slate-200 bg-white text-slate-700 hover:border-[#F59E0B] hover:bg-amber-50 active:scale-95"
            }`}
          >
            <span aria-hidden="true">{emoji}</span>
            <span className="tabular-nums">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
