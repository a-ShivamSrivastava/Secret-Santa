import { describe, expect, it } from "vitest";
import {
  createWishlistSchema,
  ITEM_MAX_LENGTH,
  NAME_MAX_LENGTH,
} from "@/lib/validations/wishlist";

describe("createWishlistSchema", () => {
  it("accepts valid name and one wishlist item", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Clara",
      lastName: "Evergreen",
      items: ["A warm scarf"],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe("Clara");
      expect(result.data.lastName).toBe("Evergreen");
      expect(result.data.items).toEqual(["A warm scarf"]);
    }
  });

  it("accepts valid name and four wishlist items", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Arthur",
      lastName: "Pendleton",
      items: ["Lego set", "Hot cocoa mug", "Wool socks", "Storybook"],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toHaveLength(4);
    }
  });

  it("trims leading and trailing whitespace", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "  Clara  ",
      lastName: "  Claus ",
      items: ["  Snow globe  ", "  Gingerbread house "],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe("Clara");
      expect(result.data.lastName).toBe("Claus");
      expect(result.data.items).toEqual(["Snow globe", "Gingerbread house"]);
    }
  });

  it("rejects empty first name", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "",
      lastName: "Evergreen",
      items: ["A book"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty last name", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Clara",
      lastName: "   ",
      items: ["A book"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects zero wishlist items", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Clara",
      lastName: "Evergreen",
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("prevents five wishlist items", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Clara",
      lastName: "Evergreen",
      items: ["One", "Two", "Three", "Four", "Five"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects whitespace-only wishlist item", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Clara",
      lastName: "Evergreen",
      items: ["   \t\n  "],
    });
    expect(result.success).toBe(false);
  });

  it("rejects excessively long names and items", () => {
    const longName = "A".repeat(NAME_MAX_LENGTH + 1);
    const longItem = "B".repeat(ITEM_MAX_LENGTH + 1);

    expect(
      createWishlistSchema.safeParse({
        firstName: longName,
        lastName: "Claus",
        items: ["Gift"],
      }).success
    ).toBe(false);

    expect(
      createWishlistSchema.safeParse({
        firstName: "Clara",
        lastName: "Claus",
        items: [longItem],
      }).success
    ).toBe(false);
  });

  it("rejects filled honeypot field", () => {
    const result = createWishlistSchema.safeParse({
      firstName: "Bot",
      lastName: "Spam",
      items: ["Free stuff"],
      website: "https://spam.example.com",
    });
    expect(result.success).toBe(false);
  });
});
