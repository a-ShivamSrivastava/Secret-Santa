# Amicus Wishlist — Amicus Wishboard

An interactive, Christmas-themed web application where visitors can submit their holiday wishlists (1–4 items) and see everyone's wishes floating across a snowy winter sky.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion + lightweight `<canvas>` snowfall
- **Forms & Validation**: React Hook Form + Zod
- **Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`)
- **Testing**: Vitest

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and set your Neon PostgreSQL connection string:

```bash
cp .env.example .env.local
```

```env
DATABASE_URL=postgresql://user:password@ep-your-neon-host.us-east-2.aws.neon.tech/neondb?sslmode=require
```

> `DATABASE_URL` is strictly server-side and never exposed to the browser.

### 3. Run the Neon PostgreSQL Migration

Execute the SQL migration in [0001_create_wishlists.sql](db/migrations/0001_create_wishlists.sql) against your Neon database (via the Neon SQL Editor or `psql`):

```bash
psql "$DATABASE_URL" -f db/migrations/0001_create_wishlists.sql
```

This creates `public.wishlists` with database-level `CHECK` constraints for non-empty names, 1–4 non-empty wishlist items, character limits, and a `created_at DESC` index.

### 4. Local Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Run Tests, Typecheck, Lint, and Build

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Vercel Deployment

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add the `DATABASE_URL` environment variable in Vercel Project Settings (Production & Preview).
4. Deploy.
