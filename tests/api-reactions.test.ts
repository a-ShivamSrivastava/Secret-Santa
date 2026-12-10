import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { reactionSchema } from "@/lib/validations/wishlist";

const mockIncrementWishlistReaction = vi.fn();

vi.mock("@/lib/services/wishlist-service", () => ({
  incrementWishlistReaction: (...args: unknown[]) =>
    mockIncrementWishlistReaction(...args),
}));

import { POST } from "@/app/api/wishlists/[id]/react/route";

describe("reactions validation and API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates supported reaction types", () => {
    expect(reactionSchema.safeParse({ reaction: "laugh" }).success).toBe(true);
    expect(reactionSchema.safeParse({ reaction: "love" }).success).toBe(true);
    expect(reactionSchema.safeParse({ reaction: "sad" }).success).toBe(true);
    expect(reactionSchema.safeParse({ reaction: "angry" }).success).toBe(false);
  });

  it("increments reaction and returns 200", async () => {
    mockIncrementWishlistReaction.mockResolvedValueOnce({
      laugh: 1,
      love: 0,
      sad: 0,
    });

    const id = "11111111-1111-4111-8111-111111111111";
    const req = new NextRequest(`http://localhost:3000/api/wishlists/${id}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reaction: "laugh" }),
    });

    const res = await POST(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.reactions).toEqual({ laugh: 1, love: 0, sad: 0 });
    expect(mockIncrementWishlistReaction).toHaveBeenCalledWith(id, "laugh");
  });

  it("returns 400 for invalid UUID or unsupported emoji", async () => {
    const reqBadId = new NextRequest(
      "http://localhost:3000/api/wishlists/not-a-uuid/react",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: "love" }),
      }
    );
    const resBadId = await POST(reqBadId, {
      params: Promise.resolve({ id: "not-a-uuid" }),
    });
    expect(resBadId.status).toBe(400);

    const validId = "11111111-1111-4111-8111-111111111111";
    const reqBadReaction = new NextRequest(
      `http://localhost:3000/api/wishlists/${validId}/react`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: "invalid" }),
      }
    );
    const resBadReaction = await POST(reqBadReaction, {
      params: Promise.resolve({ id: validId }),
    });
    expect(resBadReaction.status).toBe(400);
  });
});
