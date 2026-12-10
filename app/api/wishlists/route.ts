import { NextRequest, NextResponse } from "next/server";
import { DatabaseConfigError } from "@/lib/db/neon";
import {
  checkAndRecordDuplicate,
  checkRateLimit,
  createSubmissionFingerprint,
} from "@/lib/security/rate-limit";
import {
  createWishlist,
  DuplicateWishlistNameError,
  getNewWishlistsAfter,
  getWishlists,
} from "@/lib/services/wishlist-service";
import { createWishlistSchema } from "@/lib/validations/wishlist";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const after = searchParams.get("after");

    if (after) {
      const wishlists = await getNewWishlistsAfter(after, 24);
      return NextResponse.json(
        { wishlists },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const limitParam = Number(searchParams.get("limit") ?? "24");
    const offsetParam = Number(searchParams.get("offset") ?? "0");
    const search = searchParams.get("search") ?? "";

    const data = await getWishlists({
      limit: Number.isFinite(limitParam) ? limitParam : 24,
      offset: Number.isFinite(offsetParam) ? offsetParam : 0,
      search,
    });

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/wishlists failed:", error);
    const message =
      error instanceof DatabaseConfigError
        ? "The North Pole database is not connected yet. Please configure DATABASE_URL."
        : "Santa's workshop is temporarily busy. Please try again in a moment.";

    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Whoa, Santa's elves are catching up! Please wait ${rate.retryAfterSeconds ?? 30} seconds before sending another wishlist.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds ?? 30),
          },
        }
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

    const parsed = createWishlistSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }

      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Please check your wishlist details and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { firstName, lastName, items } = parsed.data;
    const fingerprint = createSubmissionFingerprint(firstName, lastName, items);
    if (checkAndRecordDuplicate(fingerprint)) {
      return NextResponse.json(
        {
          error:
            "This exact wishlist was just sent to Santa! Please wait a moment before submitting again.",
        },
        { status: 409 }
      );
    }

    const created = await createWishlist({ firstName, lastName, items });
    return NextResponse.json({ wishlist: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateWishlistNameError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error("POST /api/wishlists failed:", error);
    const message =
      error instanceof DatabaseConfigError
        ? "The North Pole database is not connected yet. Please configure DATABASE_URL."
        : "We couldn't send your wishlist to Santa right now. Please try again shortly.";

    return NextResponse.json({ error: message }, { status: 503 });
  }
}
