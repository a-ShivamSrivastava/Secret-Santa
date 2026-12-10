import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { resetRateLimitState } from "@/lib/security/rate-limit";
import { DatabaseConfigError } from "@/lib/db/neon";

const mockGetWishlists = vi.fn();
const mockGetNewWishlistsAfter = vi.fn();
const mockCreateWishlist = vi.fn();

const { MockDuplicateWishlistNameError } = vi.hoisted(() => ({
  MockDuplicateWishlistNameError: class extends Error {
    constructor(firstName: string, lastName: string) {
      super(
        `A wishlist for ${firstName} ${lastName} has already been submitted! Each person can only submit one wishlist.`
      );
      this.name = "DuplicateWishlistNameError";
    }
  },
}));

vi.mock("@/lib/services/wishlist-service", () => ({
  DuplicateWishlistNameError: MockDuplicateWishlistNameError,
  getWishlists: (...args: unknown[]) => mockGetWishlists(...args),
  getNewWishlistsAfter: (...args: unknown[]) =>
    mockGetNewWishlistsAfter(...args),
  createWishlist: (...args: unknown[]) => mockCreateWishlist(...args),
}));

import * as route from "@/app/api/wishlists/route";

describe("/api/wishlists route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitState();
  });

  it("does not export PUT, PATCH, or DELETE handlers", () => {
    expect("PUT" in route).toBe(false);
    expect("PATCH" in route).toBe(false);
    expect("DELETE" in route).toBe(false);
  });

  it("returns 201 on valid wishlist POST", async () => {
    mockCreateWishlist.mockResolvedValueOnce({
      id: "11111111-1111-1111-1111-111111111111",
      firstName: "Clara",
      lastName: "Evergreen",
      items: ["Knitted sweater"],
      createdAt: "2026-12-10T12:00:00.000Z",
    });

    const req = new NextRequest("http://localhost:3000/api/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.1",
      },
      body: JSON.stringify({
        firstName: "  Clara ",
        lastName: " Evergreen ",
        items: [" Knitted sweater "],
      }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.wishlist.firstName).toBe("Clara");
    expect(mockCreateWishlist).toHaveBeenCalledWith({
      firstName: "Clara",
      lastName: "Evergreen",
      items: ["Knitted sweater"],
    });
  });

  it("returns 400 on invalid payload", async () => {
    const req = new NextRequest("http://localhost:3000/api/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.2",
      },
      body: JSON.stringify({
        firstName: "",
        lastName: "Evergreen",
        items: [],
      }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(400);
    expect(mockCreateWishlist).not.toHaveBeenCalled();
  });

  it("returns 409 on immediate duplicate submission", async () => {
    mockCreateWishlist.mockResolvedValue({
      id: "22222222-2222-2222-2222-222222222222",
      firstName: "Leo",
      lastName: "Frost",
      items: ["Ice skates"],
      createdAt: "2026-12-10T12:00:00.000Z",
    });

    const payload = JSON.stringify({
      firstName: "Leo",
      lastName: "Frost",
      items: ["Ice skates"],
    });

    const req1 = new NextRequest("http://localhost:3000/api/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.3",
      },
      body: payload,
    });
    const req2 = new NextRequest("http://localhost:3000/api/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.3",
      },
      body: payload,
    });

    const res1 = await route.POST(req1);
    const res2 = await route.POST(req2);
    expect(res1.status).toBe(201);
    expect(res2.status).toBe(409);
  });

  it("returns 409 when a person with the same first and last name already exists", async () => {
    mockCreateWishlist.mockRejectedValueOnce(
      new MockDuplicateWishlistNameError("Harsh", "Gupta")
    );

    const req = new NextRequest("http://localhost:3000/api/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.4",
      },
      body: JSON.stringify({
        firstName: "Harsh",
        lastName: "Gupta",
        items: ["Coffee maker"],
      }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toContain("Harsh Gupta");
  });

  it("returns 503 with friendly error when database is unavailable", async () => {
    mockGetWishlists.mockRejectedValueOnce(
      new DatabaseConfigError("Missing DATABASE_URL")
    );

    const req = new NextRequest("http://localhost:3000/api/wishlists");
    const res = await route.GET(req);
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data.error).toContain("North Pole database");
  });
});
