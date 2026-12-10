import { z } from "zod";

export const NAME_MAX_LENGTH = 50;
export const ITEM_MAX_LENGTH = 120;
export const MAX_WISHLIST_ITEMS = 4;
export const MIN_WISHLIST_ITEMS = 1;

const trimmedRequiredString = (label: string, maxLength: number) =>
  z
    .string({
      error: `${label} is required`,
    })
    .transform((val) => val.trim())
    .pipe(
      z
        .string()
        .min(1, `${label} cannot be empty`)
        .max(maxLength, `${label} must be at most ${maxLength} characters`)
    );

export const wishlistItemSchema = trimmedRequiredString(
  "Wishlist item",
  ITEM_MAX_LENGTH
);

export const createWishlistSchema = z.object({
  firstName: trimmedRequiredString("First name", NAME_MAX_LENGTH),
  lastName: trimmedRequiredString("Last name", NAME_MAX_LENGTH),
  items: z
    .array(wishlistItemSchema, {
      error: "Please add between 1 and 4 wishlist items",
    })
    .min(MIN_WISHLIST_ITEMS, "At least one wishlist item is required")
    .max(MAX_WISHLIST_ITEMS, `You can add at most ${MAX_WISHLIST_ITEMS} items`),
  // Honeypot field: real visitors leave this empty
  website: z
    .string()
    .optional()
    .transform((val) => val?.trim() ?? "")
    .refine((val) => val.length === 0, {
      message: "Invalid submission",
    }),
});

export type CreateWishlistInput = z.infer<typeof createWishlistSchema>;

export const wishlistFormSchema = z.object({
  firstName: trimmedRequiredString("First name", NAME_MAX_LENGTH),
  lastName: trimmedRequiredString("Last name", NAME_MAX_LENGTH),
  items: z
    .array(
      z.object({
        value: wishlistItemSchema,
      })
    )
    .min(MIN_WISHLIST_ITEMS, "At least one wishlist item is required")
    .max(MAX_WISHLIST_ITEMS, `You can add at most ${MAX_WISHLIST_ITEMS} items`),
  website: z.string().optional(),
});

export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;

export const reactionSchema = z.object({
  reaction: z.enum(["laugh", "love", "sad"], {
    error: "Invalid reaction type",
  }),
});

export type ReactionInput = z.infer<typeof reactionSchema>;
