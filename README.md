# Adarsh Sharma — Full Stack Portfolio & CMS (`portfolio-v1`)

A full-stack personal developer portfolio with a protected **14-module Admin CMS**, **4-theme design system** (`black`, `white`, `signature`, `green`), **MongoDB + Mongoose 9**, **Cloudinary** signed uploads and private signed PDF delivery, configurable **email notifications** (`none` / `resend` / `smtp`), and production-grade **SEO & security headers**.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router · Cache Components · Partial Prefetching · Turbopack)
- **UI & Styling:** React `19.3.1`, TypeScript `5`, Tailwind CSS `v4`, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form, Zod `4`
- **Database:** MongoDB Atlas + Mongoose `9` (15 typed models)
- **Media & Resume Delivery:** Cloudinary (signed uploads + short-lived server-side signed PDF downloads)
- **Email Notifications:** Configurable via `EMAIL_PROVIDER` (`none` | `resend` | `smtp` with Nodemailer)
- **Auth:** Opaque 32-byte CSPRNG DB-backed sessions (SHA-256 hashed in `AdminSession`), `bcryptjs` (cost 12), `HttpOnly; SameSite=Lax; Secure` (prod) cookies, CSRF Origin checks, sliding-window rate limiting
- **Fonts:** `Inter` & `JetBrains Mono` via `next/font/google`

---

## Four-Theme Design System

All public and admin routes share a single CSS-variable theme system with zero-FOUC pre-hydration (`ThemeScript`) and `localStorage` persistence (`portfolio-theme`):

| Theme Key | Name | Role | Palette Highlights |
| --- | --- | --- | --- |
| `black` | Premium Black | Default | `#0D0D0D` · `#151515` · `#FFFFFF` · `#2B2B2B` |
| `white` | Clean White | Light | `#FAFAFA` · `#FFFFFF` · `#111111` · `#DEDED9` |
| `signature` | Navy / Peach / Burgundy | Signature | `#161E2F` · `#242F49` · `#384358` · `#FFA586` · `#B51A2B` · `#541A2E` |
| `green` | Green Theme | Nature | `#0F0F0F` · `#202020` · `#5DD62C` · `#337418` · `#F8F8F8` |

---

## Features

### Public Portfolio (`/`, `/projects/[slug]`)
- Sticky navigation bar with scroll-spy, mobile drawer, and 4-theme switcher
- Asymmetric editorial **Hero** with featured project carousel and verified social pills
- **About** (focal-cropped portrait), **Career Objective**, **Skills Bento** (inverted core card + soft skills strip)
- **Projects** with category filters and dynamic `/projects/[slug]` case study routes (prev/next nav, OG/Twitter metadata)
- **Experience** hairline rows with inverted expand/collapse accordions
- **Education** cards
- **Resume** section with inline PDF preview modal (portaled at `z-[100]`) and download proxy (`/api/public/resume/download`), falling back to `Request Resume` (`mailto:`) when no PDF exists
- **Contact** form with Zod validation, autofill-isolated `inert` honeypot, rate limiting, persistence-first MongoDB storage, and best-effort email alerts
- **Footer**, custom **404**, dynamic `robots.txt`, `sitemap.xml` (empty until a real production domain is set), and escaped `Person` JSON-LD

### Admin CMS (`/admin`, `/admin/login`)
Protected by `src/proxy.ts` and DB-backed `requireAdmin()` across all 14 modules:
1. **Dashboard** — KPIs, service integration health, recent 5 messages
2. **Profile** — Identity, contact info, `showPhonePublicly` privacy toggle, Cloudinary portrait + focal X/Y
3. **About** — Greeting, bio paragraphs, highlight fact cards, portrait toggle
4. **Objective** — Hero statement, highlighted phrases, live preview
5. **Skills** — Category CRUD, technical/soft kind, highlight toggle, reordering
6. **Projects** — Full CRUD, slug generation, draft/published status, featured toggle, cover upload, reordering
7. **Experience** — Full CRUD, dates, current toggle, bullets, reordering
8. **Education** — Full CRUD, dates, notes, visibility
9. **Resume** — PDF upload (`<= 5 MB`), version history, single active resume activation, download counter, preview modal, safe delete
10. **Messages** — Paginated inbox, search/status filter, internal notes, `mailto:` reply, email delivery status badge
11. **Social Links** — CRUD links (empty URLs stay hidden publicly), hero/footer toggles
12. **Website Settings** — Site name, copyright, section visibility toggles, contact form kill-switch, maintenance mode
13. **Theme Settings** — Site-wide default theme, enabled themes, switcher toggle, live 4-theme swatch previews
14. **SEO Settings** — Title template, description, keywords, optional canonical URL, OG image upload, Twitter card, indexing toggle

---

## Project Structure

```text
portfolio-v1/
├── public/images/               # Local fallback portrait asset
├── scripts/
│   ├── seed-admin.ts            # Idempotent admin account seed (never overwrites existing password)
│   └── seed-portfolio.ts        # Idempotent verified resume seed ($setOnInsert)
├── src/
│   ├── proxy.ts                 # Next.js 16 route guard proxy for /admin/*
│   ├── app/                     # App Router pages, sitemap.ts, robots.ts, and 31 API routes
│   ├── components/
│   │   ├── admin/               # AdminShell, LoginForm, CloudinaryUploader, 14 CMS modules
│   │   ├── public/              # 11 public portfolio sections, carousel, JSON-LD
│   │   ├── theme/               # ThemeScript, ThemeProvider, ThemeSwitcher, MotionProvider
│   │   └── ui/                  # Shared accessible primitives (Modal portal, Toast, Input, Select, etc.)
│   ├── data/resume-seed.ts      # Verified resume data source
│   ├── lib/                     # db-core, db, auth, auth-crypto, cloudinary, email, revalidate, seo, rate-limit, env
│   ├── models/                  # 15 Mongoose 9 schemas & barrel export
│   ├── services/                # auth & sanitized cached public content services
│   ├── types/                   # ThemeName & public portfolio DTOs
│   └── validations/             # Shared Zod 4 schemas
├── tests/                       # Stage 3, 5, and 6 automated test suites (20 tests)
├── .env.example                 # Environment variable template (no real secrets)
├── DEPLOYMENT.md                # Vercel production deployment & rollback guide
└── next.config.ts               # CSP, HSTS, COOP, framing rules, X-Robots-Tag, Turbopack config
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):

- **Database:** `MONGODB_URI`, `MONGODB_DB_NAME`
- **Sessions:** `SESSION_TTL_DAYS` *(default `7`)*
- **Initial Admin Seed:** `ADMIN_EMAIL`, `ADMIN_PASSWORD` *(min 10 characters; rotate before production)*
- **Cloudinary *(optional)*:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Email *(optional)*:** `EMAIL_PROVIDER` (`none` | `resend` | `smtp`), `CONTACT_NOTIFY_TO`, `CONTACT_NOTIFY_FROM`, `RESEND_API_KEY` (or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`)
- **Production Domain *(optional)*:** `NEXT_PUBLIC_SITE_URL` *(leave unset until a real HTTPS custom domain is connected — `localhost` is intentionally ignored by `sitemap.ts` and `robots.ts`)*

### 3. Seed MongoDB (Optional / First Setup)
```bash
npm run seed:admin
npm run seed:portfolio
# or both:
npm run seed:all
```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the public site and `/admin/login` for the CMS.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`50/50` routes) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript type check |
| `npm run test:stage3` | Run backend DB/auth/seed/rate-limit tests |
| `npm run test:stage5` | Run email/upload/validation tests |
| `npm run test:stage6` | Run SEO/security/headers/Green theme tests |
| `npm run test:all` | Run all automated tests (`20/20`) |
| `npm run seed:admin` | Create initial admin user (idempotent) |
| `npm run seed:portfolio` | Seed verified portfolio data (idempotent) |

---

## Security & SEO Highlights

- **HTTP Security Headers (`next.config.ts`):** `Content-Security-Policy`, `Strict-Transport-Security` (prod), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (`SAMEORIGIN` + `frame-ancestors 'self'` exception solely on `/api/public/resume/download` for inline PDF previews), `Cross-Origin-Opener-Policy: same-origin`, `Referrer-Policy`, `Permissions-Policy`, and `poweredByHeader: false`.
- **Indexing Controls:** `X-Robots-Tag: noindex, nofollow` and HTML meta `robots: noindex, nofollow` on admin routes; `robots.txt` blocks `/admin` and `/api`; draft projects excluded from `sitemap.xml`.
- **Privacy:** Phone number hidden publicly by default (`showPhonePublicly: false`); no `/admin` links rendered on public HTML; no fake URLs or invented domains.
- **SSRF & Abuse Protection:** `https://` + private/loopback host rejection on resume proxy, CSRF `Origin` checks, sliding-window rate limiting on login & contact, and escaped HTML in email templates.

---

## Deployment

Follow the complete Vercel setup, environment variable checklist, admin password rotation steps, custom domain activation, and rollback instructions in [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Documentation Index

- **Stage Blueprints:** [Stage 1](STAGE_1_BLUEPRINT.md) · [Stage 2](STAGE_2_BLUEPRINT.md) · [Stage 3](STAGE_3_BLUEPRINT.md) · [Stage 4](STAGE_4_BLUEPRINT.md) · [Stage 5](STAGE_5_BLUEPRINT.md) · [Stage 6](STAGE_6_BLUEPRINT.md) · [Stage 7](STAGE_7_BLUEPRINT.md)
- **Reports & Guides:** [DEPLOYMENT.md](DEPLOYMENT.md) · [STAGE_7_FINAL_REPORT.md](STAGE_7_FINAL_REPORT.md) · [FINAL_AUDIT_REPORT.md](FINAL_AUDIT_REPORT.md) · [FINAL_UI_UX_RESPONSIVE_AUDIT.md](FINAL_UI_UX_RESPONSIVE_AUDIT.md) · [GREEN_THEME_REPORT.md](GREEN_THEME_REPORT.md)
