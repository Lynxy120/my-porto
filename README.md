# Arzhie.dev — Interactive Portfolio & Dynamic CMS

A production-ready personal portfolio for **Arzhie Zhafran** built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, and Supabase. It ships with a bilingual public site, a secure admin CMS (AAL2 / TOTP MFA), AI-assisted translation, GitHub metadata import, backup/restore, and audit logging.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Actions, Turbopack)
- **UI:** Tailwind CSS v4, shadcn-style components, lucide-react, framer-motion
- **Backend:** Supabase (Postgres, Auth, Storage) with Row Level Security
- **AI & integrations:** Gemini Flash translation, GitHub REST metadata
- **Deployment:** Vercel

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type-check the project |

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (Project Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public site origin, e.g. `https://arzhie.dev`. Used for metadata, `robots.txt`, and `sitemap.xml`. Falls back to `http://localhost:3000`. |
| `GEMINI_API_KEY` | For AI translate | Google AI Studio key used by the Gemini Flash auto-translate service |
| `GITHUB_TOKEN` | Optional | GitHub token to raise REST API rate limits for repo metadata import |
| `AUDIT_HASH_SALT` | Yes (prod) | Long random secret used to HMAC-hash client IPs before audit logging |

> Never commit `.env.local`. Only `NEXT_PUBLIC_*` values are exposed to the browser.

## Supabase Setup

1. Create a Supabase project.
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) with the `postgres` role.
3. Create the admin user in **Authentication → Users** and enroll a TOTP factor (the admin area requires **AAL2**).
4. Copy the project URL and anon key into `.env.local`.

The schema creates:

- Tables `projects`, `experiences`, `certificates`, and `audit_logs` with bilingual `jsonb` constraints.
- **RLS policies:** anon can read only `published` projects plus all experiences/certificates; authenticated admins have full access; `audit_logs` is closed to anon.
- **Security-definer helpers** `log_auth_event()` and `count_recent_login_failures()` for pre-AAL2 auth auditing and login throttling.
- Public storage bucket **`portfolio-assets`** (`image/webp`, `application/pdf`, 5 MB limit) with public read and authenticated write policies.

## Security & Operations

- Production security headers (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are set in `next.config.ts`.
- `src/middleware.ts` skips static/image/font assets and enforces session + AAL2 checks only on `/admin/:path*`. Auth always uses `getUser()` (never `getSession()`).
- Health check endpoint: `GET /api/health` → `{ "status": "ok", "timestamp": "..." }`.
- `robots.txt` allows `/` and disallows `/admin/` and `/login`; `sitemap.xml` is generated from `NEXT_PUBLIC_SITE_URL`.

## Deploy on Vercel

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com/new).
2. Add all environment variables from the table above in **Project → Settings → Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your production domain).
3. Build command: `npm run build`. Output: Next.js default. Framework preset: **Next.js**.
4. Deploy, then add your production domain and point monitoring/uptime checks at `/api/health`.

## Project Structure

```
src/
  app/            # Routes, metadata, error boundaries, robots/sitemap, health API
  actions/        # Server Actions (CMS mutations)
  components/     # Public + admin UI
  repositories/   # Supabase data access & cached public portfolio
  services/       # AI translation, GitHub, rate limiting
  lib/supabase/   # Browser/server Supabase clients
  middleware.ts   # Admin auth + AAL2 enforcement
supabase/
  schema.sql      # Tables, RLS, helpers, storage bucket
```
