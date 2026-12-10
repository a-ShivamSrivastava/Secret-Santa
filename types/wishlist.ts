export type ReactionType = "laugh" | "love" | "sad";

export interface WishlistReactions {
  laugh: number;
  love: number;
  sad: number;
}

export interface Wishlist {
  id: string;
  firstName: string;
  lastName: string;
  items: string[];
  reactions: WishlistReactions;
  createdAt: string;
}

export interface CreateWishlistPayload {
  firstName: string;
  lastName: string;
  items: string[];
  website?: string;
}

export interface PaginatedWishlistsResponse {
  wishlists: Wishlist[];
  total: number;
  hasMore: boolean;
}
