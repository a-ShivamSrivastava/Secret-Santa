-- Add non-destructive reactions column to existing wishlists table
ALTER TABLE public.wishlists
ADD COLUMN IF NOT EXISTS reactions JSONB NOT NULL DEFAULT '{"laugh":0,"love":0,"sad":0}'::jsonb;
