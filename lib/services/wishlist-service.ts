import { getNeonSql } from "@/lib/db/neon";
import type {
  CreateWishlistInput,
} from "@/lib/validations/wishlist";
import type {
  PaginatedWishlistsResponse,
  ReactionType,
  Wishlist,
  WishlistReactions,
} from "@/types/wishlist";

const DEFAULT_REACTIONS: WishlistReactions = { laugh: 0, love: 0, sad: 0 };

interface WishlistRow {
  id: string;
  first_name: string;
  last_name: string;
  items: string[];
  reactions?: Partial<WishlistReactions> | null;
  created_at: string | Date;
}

function normalizeReactions(
  raw?: Partial<WishlistReactions> | null
): WishlistReactions {
  return {
    laugh: typeof raw?.laugh === "number" && raw.laugh >= 0 ? raw.laugh : 0,
    love: typeof raw?.love === "number" && raw.love >= 0 ? raw.love : 0,
    sad: typeof raw?.sad === "number" && raw.sad >= 0 ? raw.sad : 0,
  };
}

function mapRowToWishlist(row: WishlistRow): Wishlist {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    items: Array.isArray(row.items) ? row.items : [],
    reactions: normalizeReactions(row.reactions ?? DEFAULT_REACTIONS),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
  };
}

export async function getWishlists(options?: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<PaginatedWishlistsResponse> {
  const limit = Math.min(Math.max(options?.limit ?? 24, 1), 60);
  const offset = Math.max(options?.offset ?? 0, 0);
  const search = options?.search?.trim() ?? "";

  const sql = getNeonSql();

  if (search.length > 0) {
    const pattern = `%${search}%`;
    const [rowsRaw, countRowsRaw] = await Promise.all([
      sql`
        SELECT id, first_name, last_name, items, reactions, created_at
        FROM public.wishlists
        WHERE
          first_name ILIKE ${pattern}
          OR last_name ILIKE ${pattern}
          OR (first_name || ' ' || last_name) ILIKE ${pattern}
          OR array_to_string(items, ' ') ILIKE ${pattern}
        ORDER BY created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `,
      sql`
        SELECT COUNT(*)::int AS total
        FROM public.wishlists
        WHERE
          first_name ILIKE ${pattern}
          OR last_name ILIKE ${pattern}
          OR (first_name || ' ' || last_name) ILIKE ${pattern}
          OR array_to_string(items, ' ') ILIKE ${pattern}
      `,
    ]);

    const rows = rowsRaw as WishlistRow[];
    const countRows = countRowsRaw as { total: number }[];
    const total = countRows[0]?.total ?? 0;
    return {
      wishlists: rows.map(mapRowToWishlist),
      total,
      hasMore: offset + rows.length < total,
    };
  }

  const [rowsRaw, countRowsRaw] = await Promise.all([
    sql`
      SELECT id, first_name, last_name, items, reactions, created_at
      FROM public.wishlists
      ORDER BY created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `,
    sql`
      SELECT COUNT(*)::int AS total
      FROM public.wishlists
    `,
  ]);

  const rows = rowsRaw as WishlistRow[];
  const countRows = countRowsRaw as { total: number }[];
  const total = countRows[0]?.total ?? 0;
  return {
    wishlists: rows.map(mapRowToWishlist),
    total,
    hasMore: offset + rows.length < total,
  };
}

export async function getNewWishlistsAfter(
  afterIso: string,
  limit = 24
): Promise<Wishlist[]> {
  const sql = getNeonSql();
  const safeLimit = Math.min(Math.max(limit, 1), 60);
  const parsedDate = new Date(afterIso);
  if (Number.isNaN(parsedDate.getTime())) {
    return [];
  }

  const rows = (await sql`
    SELECT id, first_name, last_name, items, reactions, created_at
    FROM public.wishlists
    WHERE created_at > ${parsedDate.toISOString()}::timestamptz
    ORDER BY created_at DESC
    LIMIT ${safeLimit}
  `) as WishlistRow[];

  return rows.map(mapRowToWishlist);
}

export class DuplicateWishlistNameError extends Error {
  constructor(firstName: string, lastName: string) {
    super(
      `A wishlist for ${firstName} ${lastName} has already been submitted! Each person can only submit one wishlist.`
    );
    this.name = "DuplicateWishlistNameError";
  }
}

export async function createWishlist(
  input: Pick<CreateWishlistInput, "firstName" | "lastName" | "items">
): Promise<Wishlist> {
  const sql = getNeonSql();

  const existing = (await sql`
    SELECT id
    FROM public.wishlists
    WHERE LOWER(BTRIM(first_name)) = LOWER(BTRIM(${input.firstName}))
      AND LOWER(BTRIM(last_name)) = LOWER(BTRIM(${input.lastName}))
    LIMIT 1
  `) as { id: string }[];

  if (existing.length > 0) {
    throw new DuplicateWishlistNameError(input.firstName, input.lastName);
  }

  try {
    const rows = (await sql`
      INSERT INTO public.wishlists (first_name, last_name, items)
      VALUES (${input.firstName}, ${input.lastName}, ${input.items})
      RETURNING id, first_name, last_name, items, reactions, created_at
    `) as WishlistRow[];

    if (!rows[0]) {
      throw new Error("Failed to insert wishlist into database.");
    }

    return mapRowToWishlist(rows[0]);
  } catch (error) {
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;
    if (pgCode === "23505") {
      throw new DuplicateWishlistNameError(input.firstName, input.lastName);
    }
    throw error;
  }
}

export async function incrementWishlistReaction(
  id: string,
  reaction: ReactionType
): Promise<WishlistReactions | null> {
  const sql = getNeonSql();
  const rows = (await sql`
    UPDATE public.wishlists
    SET reactions = jsonb_set(
      COALESCE(reactions, '{"laugh":0,"love":0,"sad":0}'::jsonb),
      ARRAY[${reaction}],
      to_jsonb(COALESCE((reactions->>${reaction})::int, 0) + 1)
    )
    WHERE id = ${id}::uuid
    RETURNING reactions
  `) as { reactions: Partial<WishlistReactions> | null }[];

  if (!rows[0]) {
    return null;
  }

  return normalizeReactions(rows[0].reactions);
}
