import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DatabaseConfigError } from "@/lib/db/neon";
import { incrementWishlistReaction } from "@/lib/services/wishlist-service";
import { reactionSchema } from "@/lib/validations/wishlist";

const uuidSchema = z.string().uuid();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid wishlist identifier." },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = reactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Unsupported reaction type." },
        { status: 400 }
      );
    }

    const reactions = await incrementWishlistReaction(id, parsed.data.reaction);
    if (!reactions) {
      return NextResponse.json(
        { error: "Wishlist not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ reactions }, { status: 200 });
  } catch (error) {
    console.error("POST /api/wishlists/[id]/react failed:", error);
    const message =
      error instanceof DatabaseConfigError
        ? "Database is not configured."
        : "Could not save your reaction right now.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
