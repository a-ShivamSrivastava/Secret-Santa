export interface Wishlist {
  id: string;
  firstName: string;
  lastName: string;
  items: string[];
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
