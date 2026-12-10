-- Christmas Wishlist Database Migration (Neon PostgreSQL)
-- Enforces data integrity at the database level in addition to server-side Zod validation.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.wishlist_items_valid(arr TEXT[])
RETURNS BOOLEAN
LANGUAGE SQL
IMMUTABLE
STRICT
AS $$
  SELECT
    cardinality(arr) BETWEEN 1 AND 4
    AND NOT EXISTS (
      SELECT 1
      FROM unnest(arr) AS item
      WHERE item IS NULL OR char_length(btrim(item)) NOT BETWEEN 1 AND 120
    );
$$;

CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  items TEXT[] NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT first_name_non_empty CHECK (char_length(btrim(first_name)) BETWEEN 1 AND 50),
  CONSTRAINT last_name_non_empty CHECK (char_length(btrim(last_name)) BETWEEN 1 AND 50),
  CONSTRAINT items_count_valid CHECK (cardinality(items) BETWEEN 1 AND 4),
  CONSTRAINT items_elements_valid CHECK (public.wishlist_items_valid(items))
);

CREATE INDEX IF NOT EXISTS idx_wishlists_created_at_desc
  ON public.wishlists (created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_wishlists_unique_full_name
  ON public.wishlists (LOWER(BTRIM(first_name)), LOWER(BTRIM(last_name)));
