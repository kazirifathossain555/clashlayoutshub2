# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
Product: **ClashLayoutsHub** — Clash of Clans base layout library.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 (legacy Vite app only)
- **Database**: PostgreSQL + Drizzle ORM (Neon serverless)
- **Validation**: Zod, drizzle-zod
- **Build**: esbuild (CJS bundle for API server)
- **Legacy Frontend**: React + Vite (artifacts/clash-layouts-hub) — old app, kept for reference
- **Canonical Frontend**: Next.js 14 App Router (artifacts/clash-layouts-hub-next) — new SSR app for Vercel
- **Auth**: Custom JWT (clh_token in localStorage), Google OAuth backend flow
- **Captcha**: Cloudflare Turnstile (VITE_TURNSTILE_SITE_KEY / NEXT_PUBLIC_TURNSTILE_SITE_KEY)
- **AI**: Google Gemini (lib/integrations-gemini-ai)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — build all packages
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run legacy API server locally
- `pnpm --filter @workspace/clash-layouts-hub-next run dev` — run Next.js dev server (port 3001)
- `pnpm --filter @workspace/clash-layouts-hub-next run build` — build Next.js for production

## Artifacts

| Artifact | Dir | Port | Purpose |
|---|---|---|---|
| API Server | artifacts/api-server | 8080 | Legacy Express API (for old Vite app) |
| ClashLayoutsHub (Vite) | artifacts/clash-layouts-hub | 23236 | Legacy Vite frontend |
| ClashLayoutsHub (Next.js) | artifacts/clash-layouts-hub-next | 3001 | Canonical SSR app → deploy to Vercel |

## Next.js App (Canonical)

**Path**: `artifacts/clash-layouts-hub-next/`

### Features
- **TH3–TH18 browsing** — SSR pages with full metadata per town hall
- **Base detail pages** — dynamic `[slug]` routes with SSR SEO
- **Blog** — SSR blog listing + detail pages with AI-generated posts
- **Admin panel** — `/admin/*` routes (Bases, Blog, Submissions, Reports, Analytics)
- **Auth** — Login, Signup, Forgot/Reset Password, Google OAuth
- **Multilingual** — LanguageContext with EN/ES/FR/PT/AR/DE/TR/ID/RU
- **AI Analysis** — Gemini-powered base analysis + blog generation
- **Sitemap/robots** — dynamic `/sitemap.xml` and `/robots.txt`
- **AdSense-ready** — AdUnit components, legal pages (Privacy, Terms, Cookie, DMCA)

### API Routes (all under `app/api/`)
- `/api/auth/*` — login, signup, google, logout, me, forgot-password, reset-password, verify-email, admin-login
- `/api/bases` — list, create, trending, base-of-day, stats, townhall-summary
- `/api/bases/[id]` — get, update, delete, copy, view, similar, today-copies, analyze
- `/api/bases/by-slug/[slug]` — get base by slug
- `/api/blog` — list, create, generate-post, generate-seo
- `/api/blog/[id]` — get, update, delete
- `/api/comments` — list, create
- `/api/reports` — list, create, update
- `/api/submissions` — list, create, update
- `/api/analytics/*` — dashboard, views, top-bases
- `/api/generate-pro-tips`, `/api/suggest-description`, `/api/upload`
- `/sitemap.xml`, `/robots.txt`

### Deployment (Vercel)
- `vercel.json` at repo root of Next.js app
- Build: `pnpm --filter @workspace/clash-layouts-hub-next build`
- Required env vars: `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GEMINI_API_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`

### Build Config Notes
- `next.config.mjs` (not .ts) — must be `.mjs`
- `typescript.ignoreBuildErrors: true` — for workspace package `.js` extension imports
- `webpack extensionAlias: { ".js": [".ts", ".tsx", ".js"] }` — resolves workspace package imports
- `images.remotePatterns` — configured for Cloudinary and i.imgur.com

## Important Constants

- **Brand color**: `#C27400` (CSS: `--primary: 36 100% 38%`)
- **Footer background**: `#111827`
- **Admin email**: ADMIN_EMAIL env var
- **JWT key**: `clh_token` in localStorage
- **Admin token key**: `admin_token` in localStorage
- **Session secret**: `SESSION_SECRET` env var for JWT signing

## Architecture Notes

- All DB access: `lib/db/src/index.ts` (Drizzle + Neon serverless PostgreSQL)
- Auth middleware: `artifacts/clash-layouts-hub-next/lib/auth.ts`
- Gemini client: `lib/integrations-gemini-ai/src/client.ts`
- Image uploads: stored as URLs (Cloudinary or user-provided)

## Pre-launch Audit Status

### Legacy Vite App (artifacts/clash-layouts-hub) — COMPLETED
- CoC-themed 404 page, mobile responsiveness, lazy loading, dynamic sitemap

### Next.js App (artifacts/clash-layouts-hub-next) — COMPLETED
- Build passes (64 pages generated)
- SSR metadata for all pages
- Full admin panel
- All API routes
- Multilingual support
- AI features (Gemini)
