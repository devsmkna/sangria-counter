# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager: **pnpm** (lockfile is `pnpm-lock.yaml`).

- `pnpm dev` — run Next.js dev server
- `pnpm build` — production build
- `pnpm start` — run production server
- `pnpm lint` — ESLint

There is no test suite configured.

## Required environment

Supabase credentials must be set (used by both client and server):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Architecture

Next.js 16 App Router + React 19 + TypeScript, Tailwind v4, shadcn/ui (style "new-york", neutral base, RSC enabled), Supabase via `@supabase/ssr`, SWR for client data fetching.

### Data flow

The app is a single-page client UI (`app/page.tsx`) that talks to internal API routes, which talk to Supabase. There is no auth — "users" are just rows in `sangria_users` selected by name from a picker.

- `app/page.tsx` (`"use client"`) holds top-level state: `currentUser` and `activeTab` (`"home" | "stats"`). It fetches `/api/users` with SWR and triggers `mutate()` after writes to revalidate.
- API routes under `app/api/{users,drinks,stats}/route.ts` use `createClient()` from `lib/supabase/server.ts`. Per the comment in that file, **always create a fresh Supabase client inside each request handler** (don't hoist to module scope) — required for Fluid compute.
- `lib/supabase/client.ts` exists for browser-side use, but the current pages route all DB access through the API layer.

### Supabase schema (inferred from queries)

- `sangria_users` — `id`, `name` (unique; `23505` is handled as 409 Conflict), `created_at`
- `sangria_drinks` — `id`, `user_id` (FK to `sangria_users`), `drunk_at` (timestamp)

`DELETE /api/drinks?userId=...` removes only the **most recent** drink (undo), not all drinks.

### Stats endpoint

`GET /api/stats?userId=...` returns `{ totalCount, todayCount, weeklyStats, personalRecord, todayDrinks }`. Day grouping is done in JS by slicing `drunk_at.toISOString().split("T")[0]` — i.e. **UTC day boundaries**, not local time. Week labels are Italian (`LUN..DOM`) and the week is the trailing 7 days ending today. `personalRecord` = max drinks in any single (UTC) day across all history.

### UI

- `components/` — feature components (`home-tab`, `stats-tab`, `user-selection`, `bottom-nav`, `cup-counter`, `sangria-cup`, `drink-history`).
- `components/ui/` — shadcn primitives. Add new ones via `npx shadcn@latest add <component>` (config in `components.json`).
- Path aliases: `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`, `@/hooks`.
- Theming via `next-themes` (`components/theme-provider.tsx`); icons from `lucide-react`.

### Build config caveats

`next.config.mjs` sets `typescript.ignoreBuildErrors: true` and `images.unoptimized: true`. Type errors will not fail the build — run `tsc --noEmit` or rely on the editor for type safety. The repo originated from a v0.app generation (see commit history).
