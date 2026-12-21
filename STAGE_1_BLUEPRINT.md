# Stage 1 — Portfolio Design Analysis & Development Blueprint

**Owner:** Adarsh Sharma — Full Stack Web Developer  
**Target Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · MongoDB + Mongoose · Cloudinary  
**Stage Status:** Finalized & Approved (all 9 owner decisions incorporated)

> [!IMPORTANT]
> Every personal detail, date, role, skill, and project bullet below is extracted strictly from the provided resume. Missing URLs and resume ambiguities follow the finalized owner decisions documented in [Finalized Owner Decisions](#finalized-owner-decisions-approved).

---

## 1. Reference Design Analysis

### Provided Visual Assets
- **Portfolio Layout Reference:** Minimalist editorial dark framed portfolio layout with orbital background rings, asymmetric monospace display typography, pill CTA + detached circular arrow, 3-card fading project showcase, inverted skill bento highlight card, rounded portrait crop, and full-width hairline experience rows with inverted hover/active state.
- **Custom Palette Reference (`@codesmashers`):** 6-color stacked pill swatch card (exact printed hex codes verified below).
- **Professional Portrait Photograph:** Landscape `16:9` outdoor portrait with Adarsh framed slightly right of center looking left toward open negative space (fallback copy stored locally at `public/images/adarsh-portrait-fallback.jpg`).
- **Latest Resume PDF:** Single-page Full Stack Web Developer resume for Adarsh Sharma.

### Visual Direction & Signature Patterns

| Design Element | Observation from Reference Screenshot | Adaptation for Adarsh's Portfolio |
| --- | --- | --- |
| **Outer Frame & Depth** | Dark canvas framing a large rounded container (`24–32px` radius, `1px` hairline border) with oversized, ultra-subtle circular arc strokes (`2–5%` opacity) in the background | Replicate the clean outer editorial frame on desktop with full-bleed fluid adaptation on mobile (`< 768px`), plus faint decorative orbital rings tinted by the active theme border token |
| **Typography Pairing** | Monumental **monospace** display headings (`Full-stack` / `Developer` / `Work`) paired with crisp **grotesque sans** body copy and italic accent phrases | Use `JetBrains Mono` (display headings, comment labels like `... /About me ...`, skill slash lists, metadata) + `Inter` (body, nav, forms, admin tables) with subtle italic accents |
| **Hero Composition** | Asymmetric 2-line split title (`Full-stack` left + giant pill CTA right; short italic mission left + `Developer` right), social pills row below, and a 3-card fading horizontal showcase carousel | Preserve the exact asymmetric hero rhythm; map the giant pill CTA to **Projects** + circular `→` button, social pills to GitHub / LinkedIn / Email / Resume (shown only when valid URL exists), and the 3-card carousel to **Featured Projects** preview |
| **Section Labels** | Editorial code-comment markers (`... /About me ...`) in muted monospace | Use consistently across sections: `... /About me ...`, `... /Projects ...`, `... /Experience ...`, `... /Education ...`, `... /Resume ...`, `... /Contact ...` |
| **Skill Bento & Contrast Inversion** | Left column shows rounded-outline category cards (`20–24px` radius) with slash-separated stacks; the **top primary card is solidly inverted** (high-contrast fill + dark text); playful dual-circle arrow CTA bridges the gap | Highlight the primary category (`Frontend Development`) with the inverted accent card; arrange remaining categories (`Programming Languages`, `Backend Development`, `Database Management`, `Authentication & Security`, `Cloud & DevOps`, `Tools & Technologies`, `AI Tools`, `Soft Skills`) in clean hairline-bordered rounded cards |
| **Portrait Photography** | Square rounded monochrome portrait (`~1:1` / `4:5` crop) positioned beside the skill bento cluster | Source image is **landscape (`16:9`)** with Adarsh framed slightly right of center. Store focal-point coordinates (`x: 56%`, `y: 26%`) in MongoDB/Cloudinary so it crops cleanly across desktop (`4:5` or `1:1`) and mobile without cutting off head/shoulders. Keep theme-aware treatment: monochrome in `black`, clean natural in `white`, subtle warm contrast in `signature` |
| **Experience List** | Massive right-aligned `Work` title above full-width hairline rows (Date + duration \| Company \| Role & stack). **Active/hover row inverts completely** to solid high-contrast fill | Exact pattern for Experience + clean expandable accordion drawer per row to reveal Adarsh's resume bullets without cluttering the table |
| **Top-Right Toggle** | Stacked minimal 2-line switcher (`En` / `Ge`) | Replace with a compact, always-accessible **3-theme switcher** (`Black` · `White` · `Signature`) styled in the exact hairline-pill / minimal aesthetic |

### Verified Custom Palette Hex Codes

Zooming into the `@codesmashers` palette card confirms the **6 exact printed hex values** (minor JPEG compression drift from pixel sampling is disregarded in favor of the printed labels):

| Swatch | Exact Printed Hex | Visual Role in `signature` Theme |
| --- | --- | --- |
| Deep Midnight Navy | `#161E2F` | Primary page background / outer canvas |
| Slate Navy | `#242F49` | Elevated card surface, modal/drawer background, admin sidebar |
| Steel Blue-Gray | `#384358` | Hairline borders, inputs, tertiary surface, subtle dividers |
| Warm Peach | `#FFA586` | Primary accent, highlighted card fill, primary CTA background, hover row inversion, active indicator |
| Crimson Red | `#B51A2B` | Secondary accent, CTA hover/active highlight badge, destructive/status dot, validation error accent (with white text only — never raw text on navy) |
| Deep Burgundy | `#541A2E` | Rich accent surface, featured glow/gradient stop, secondary pill badge fill, active nav highlight tint |

---

## 2. Final Three-Theme Design System

The site supports all three themes via a single `data-theme` attribute on `<html>` using clear internal identifiers: **`"black"`**, **`"white"`**, and **`"signature"`**, persisted in `localStorage` with an inline pre-hydration script (zero flash of unstyled theme) and backed by a **MongoDB `ThemeSettings` document** defining the site-wide default theme and allowed switcher options.

> [!NOTE]
> **Finalized Theme Mapping:**
> - `black` — **Premium Black** (**Default theme** on first visit)
> - `white` — **Clean White** (Light alternative)
> - `signature` — **Custom Navy / Peach / Burgundy** (Signature theme — distinct from the default theme)

### 2.1 Color Variables (Semantic CSS Custom Properties)

| Semantic Token | `black` — Premium Black *(Default)* | `white` — Clean White *(Light)* | `signature` — Custom Navy / Peach / Burgundy |
| --- | --- | --- | --- |
| `--bg-canvas` | `#080808` | `#EFEFEC` | `#111827` *(deepened navy frame)* |
| `--bg-page` | `#0D0D0D` | `#FAFAFA` | `#161E2F` |
| `--bg-surface` | `#151515` | `#FFFFFF` | `#242F49` |
| `--bg-surface-elevated` | `#1C1C1C` | `#F5F5F3` | `#2C3856` |
| `--bg-surface-subtle` | `#222222` | `#ECECE8` | `#384358` |
| `--bg-accent-surface` | `#262626` | `#E6E6E1` | `#541A2E` *(burgundy)* |
| `--border-subtle` | `rgba(255, 255, 255, 0.10)` | `rgba(17, 17, 17, 0.09)` | `rgba(255, 255, 255, 0.10)` |
| `--border-default` | `#2B2B2B` | `#DEDED9` | `#384358` |
| `--border-strong` | `#FFFFFF` | `#111111` | `#FFA586` |
| `--text-primary` | `#F5F5F5` | `#111111` | `#F8F4F0` |
| `--text-secondary` | `#A8A8A8` | `#4A4A4A` | `#CBD2DE` |
| `--text-muted` | `#7A7A7A` | `#666666` | `#96A2B8` |
| `--accent-primary` | `#FFFFFF` | `#111111` | `#FFA586` *(peach)* |
| `--accent-primary-fg` | `#0D0D0D` | `#FFFFFF` | `#161E2F` |
| `--accent-primary-hover` | `#E6E6E6` | `#2B2B2B` | `#FFB89F` |
| `--accent-secondary` | `#2E2E2E` | `#E5E5E0` | `#B51A2B` *(crimson)* |
| `--accent-secondary-fg` | `#F5F5F5` | `#111111` | `#FFFFFF` |
| `--ring-orbital` | `rgba(255, 255, 255, 0.055)` | `rgba(17, 17, 17, 0.055)` | `rgba(255, 165, 134, 0.09)` |
| `--row-invert-bg` | `#FFFFFF` | `#111111` | `#FFA586` |
| `--row-invert-fg` | `#0D0D0D` | `#FFFFFF` | `#161E2F` |
| `--status-success` | `#4ADE80` | `#15803D` | `#34D399` |
| `--status-warning` | `#FACC15` | `#B45309` | `#FBBF24` |
| `--status-danger` | `#EF4444` | `#DC2626` | `#B51A2B` *(fill + white fg)* |
| `--focus-ring` | `#FFFFFF` | `#111111` | `#FFA586` |
| `--ambient-glow` | `subtle white haze` | `subtle ink haze` | `radial-gradient(circle, rgba(84,26,46,0.42), transparent 70%)` |

#### Verified WCAG Contrast Ratios

| Pairing | Computed Ratio | Rating |
| --- | --- | --- |
| Signature: `#F8F4F0` on `#161E2F` (body/heading) | `15.22 : 1` | AAA |
| Signature: `#CBD2DE` on `#161E2F` (secondary text) | `10.95 : 1` | AAA |
| Signature: `#96A2B8` on `#161E2F` (muted labels) | `6.47 : 1` | AA |
| Signature: `#FFA586` on `#161E2F` (accent text) | `8.71 : 1` | AAA |
| Signature: `#161E2F` on `#FFA586` (primary CTA / inverted row) | `8.71 : 1` | AAA |
| Signature: `#FFA586` on `#242F49` (accent on card) | `6.96 : 1` | AA |
| Signature: `#F8F4F0` on `#242F49` (card body) | `12.16 : 1` | AAA |
| Signature: `#FFFFFF` on `#B51A2B` (crimson badge/alert) | `6.67 : 1` | AA |
| Signature: `#FFFFFF` on `#541A2E` (burgundy surface) | `13.43 : 1` | AAA |
| Signature: `#FFA586` on `#541A2E` (peach on burgundy) | `7.02 : 1` | AAA |
| Black: `#F5F5F5` on `#0D0D0D` | `17.83 : 1` | AAA |
| Black: `#A8A8A8` on `#0D0D0D` | `8.17 : 1` | AAA |
| Black: `#7A7A7A` on `#0D0D0D` | `4.53 : 1` | AA |
| Black: `#0D0D0D` on `#FFFFFF` (CTA / inverted row) | `19.44 : 1` | AAA |
| White: `#111111` on `#FAFAFA` | `18.09 : 1` | AAA |
| White: `#4A4A4A` on `#FAFAFA` | `8.49 : 1` | AAA |
| White: `#666666` on `#FAFAFA` | `5.50 : 1` | AA |
| White: `#FFFFFF` on `#111111` (CTA / inverted row) | `18.88 : 1` | AAA |

> [!TIP]
> **Contrast rule for Crimson (`#B51A2B`):** Never render `#B51A2B` as plain text on `#161E2F` or `#242F49`. Reserve `#B51A2B` for solid fills paired with `#FFFFFF` text, active dot indicators, subtle focus/hover borders, or burgundy-to-crimson gradient highlights.

### 2.2 Typography & Type Scale

Loaded via `next/font/google` (zero layout shift, self-hosted automatically by Next.js):

- **Display & Monospace (`--font-mono`):** `JetBrains Mono` (weights `400`, `500`, `600`, `700`, italic `400`) — Hero headline, section titles (`Work`, `Projects`, `Contact`), comment breadcrumbs (`... /About me ...`), skill tags, dates, code metrics, admin table headers.
- **Body & UI Sans (`--font-sans`):** `Inter` (weights `400`, `500`, `600`, `700`, italic `400`) — Paragraph copy, navigation items, buttons, project descriptions, admin dashboard forms/controls.

| Role | Mobile (`< 640px`) | Tablet (`768px`) | Desktop (`1280px+`) | Weight / Font | Line Height / Tracking |
| --- | --- | --- | --- | --- | --- |
| Hero Display (`Full-stack` / `Developer`) | `2.5rem` (40px) | `4.25rem` (68px) | `clamp(4.5rem, 6.8vw, 6.25rem)` (72–100px) | 600 Mono | `0.98` / `-0.04em` |
| Section Display (`Work`, `Projects`, etc.) | `2.25rem` (36px) | `3.25rem` (52px) | `clamp(3.25rem, 4.8vw, 4.5rem)` | 600 Mono | `1.02` / `-0.03em` |
| H2 (Card / Admin Page Title) | `1.375rem` (22px) | `1.625rem` (26px) | `1.75rem` (28px) | 600 Sans/Mono | `1.2` / `-0.02em` |
| H3 (Sub-section / Skill Category) | `1.125rem` (18px) | `1.25rem` (20px) | `1.25rem` (20px) | 500 Mono | `1.3` / `-0.01em` |
| Body Large (Intro / Mission) | `1rem` (16px) | `1.125rem` (18px) | `1.125rem` (18px) | 400 Sans (italic accent) | `1.6` / `0` |
| Body Default | `0.9375rem` (15px) | `0.9375rem` (15px) | `1rem` (16px) | 400 Sans | `1.65` / `0` |
| Label / Meta / Tech List | `0.8125rem` (13px) | `0.8125rem` (13px) | `0.875rem` (14px) | 400 Mono | `1.5` / `0.01em` |
| Comment Breadcrumb (`... /About me ...`) | `0.75rem` (12px) | `0.8125rem` (13px) | `0.8125rem` (13px) | 400 Mono | `1.4` / `0.04em` |

### 2.3 Spacing, Radius, Cards, Buttons & Shadows

- **Spacing System:** `4px` base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128px`).
  - Outer editorial frame horizontal padding: `16px` (mobile), `32px` (tablet), `48–56px` (desktop).
  - Container max width: `1280px` public editorial frame; `1440px` fluid workspace in admin dashboard.
  - Vertical section rhythm: `64px` (mobile), `96px` (tablet), `112–128px` (desktop).
- **Border Radius Scale:**
  - Outer portfolio frame: `28px` (desktop), `0px` (mobile full-bleed)
  - Feature cards & portrait container: `24px`
  - Skill bento cards & admin panels: `20px`
  - Form inputs & dropdowns: `12px`
  - Buttons, social pills, theme switcher, arrow circles: `9999px` (full pill)
- **Card Styles:**
  - **Hairline Card:** `1px solid var(--border-default)`, background `var(--bg-surface)`.
  - **Inverted Highlight Card (Signature):** background `var(--accent-primary)`, text `var(--accent-primary-fg)`, border `none` — used strictly for 1 hero skill card (`Frontend Development`) and hovered/expanded Experience rows.
  - **Accent Burgundy Card (`signature` theme):** subtle gradient `linear-gradient(145deg, #242F49, #541A2E)` reserved sparingly for the Resume highlight card or featured panels.
- **Button Styles:**
  - **Primary Editorial Pill + Detached Arrow:** Pill (`h-12` to `h-16` in Hero, `px-8`, `bg-accent`, `text-accent-fg`, italic/medium label) paired with a circular icon button (`w-12 h-12` / `w-16 h-16`, `rounded-full`).
  - **Secondary Outlined Pill:** `border border-border-default`, transparent/surface fill, shifts to `border-border-strong` on hover.
  - **Social Pill:** Compact (`h-9`, `px-4`, icon + label, `rounded-full`, `text-xs/sm`).
  - **Destructive Button (Admin only):** Solid `#B51A2B` (`signature`) / semantic red fill with white text, always behind a confirmation modal.
- **Shadows (Restrained, Editorial):**
  - Default surface cards rely primarily on crisp `1px` borders instead of heavy drop shadows.
  - **`white` theme:** `0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.05)` on elevated surfaces.
  - **`black` theme:** `0 0 0 1px rgba(255,255,255,0.08), 0 16px 40px rgba(0,0,0,0.55)`.
  - **`signature` theme:** `0 12px 36px rgba(10, 14, 24, 0.42)` + subtle burgundy/crimson ambient glow behind hero showcase.

### 2.4 Responsive Breakpoints

| Breakpoint | Width | Layout Strategy |
| --- | --- | --- |
| Base (Mobile) | `< 640px` | Single-column editorial flow, full-bleed frame, slide-over hamburger nav drawer, stacked Hero CTA, swipeable single-card project carousel |
| `sm` | `640px` | 2-column compact skill pills, side-by-side contact meta |
| `md` | `768px` | Tablet frame margins, 2-column Projects grid, split About/Portrait starts |
| `lg` | `1024px` | Full asymmetric Hero (`Full-stack` + pill / mission + `Developer`), 3-card fading carousel, bento Skills + Portrait side by side, persistent Admin Sidebar (`260px`) |
| `xl` | `1280px` | Full `1280px` centered editorial frame with orbital rings and comfortable whitespace |
| `2xl` | `1536px` | Admin data tables comfortable multi-column spacing; public frame stays gracefully capped at `1280–1320px` |

### 2.5 Animation & Motion Guidelines

- **Library:** Framer Motion (`framer-motion`) with global `<MotionConfig reducedMotion="user">`.
- **Timing Philosophy:** Crisp, architectural easing `[0.22, 1, 0.36, 1]` — zero bouncy/cartoonish springs.
- **Core Interactions:** Hero staggered reveal (`0.5s` fade + `16px` settle), subtle orbital drift, `200ms` theme crossfade, spring-damped project carousel, crisp `180ms` experience row inversion + accordion expand, `viewport={{ once: true, amount: 0.2 }}` scroll reveals.
- **Rule:** Stick to `transform` and `opacity` — avoid animating heavy blurs or shadows on scroll.

### 2.6 Consistent Cross-App Theming (Public Site + Admin Dashboard)

Both the public portfolio (`/`) and admin dashboard (`/admin/*`) live inside the same root `ThemeProvider` and consume identical Tailwind CSS v4 `@theme inline` tokens wired to semantic CSS custom properties:

- A single `globals.css` declares `:root, [data-theme="black"]` (default), `[data-theme="white"]`, and `[data-theme="signature"]`.
- Changing a theme in the **Admin Navbar** updates the entire admin UI immediately for visual previewing.
- Changing the **Default Active Theme** in **Admin → Theme Settings** writes to MongoDB (`ThemeSettings`), revalidates the public cache, and determines what first-time visitors (with no personal override in `localStorage`) see.
- Public visitors can override their own view via the navbar switcher (`black` / `white` / `signature`) without affecting the DB or other visitors.

---

## 3. Public Website Wireframe Description

### 3.1 Navbar
- **Left:** Two-line stacked brand name (`Adarsh` / `Sharma`) — clicking scrolls to top.
- **Center (Desktop):** Minimal links — `About`, `Skills`, `Projects`, `Experience`, `Education`, `Resume`, `Contact` (active link tracks via `IntersectionObserver`).
- **Right:** Compact 3-mode **Theme Switcher** (`Black` · `White` · `Signature`).
- **Mobile:** Compact name + theme switcher + hamburger drawer overlay with large tap targets (`>= 44px`).
- **Sticky Behavior:** Translucent blurred bar (`backdrop-blur-md`) with hairline bottom border appearing after scrolling past `24px`.

### 3.2 Hero
- **Upper Band:**
  - Row 1: Massive left-aligned `Full-stack` + right-aligned solid pill CTA (`Projects` + detached circular `→` arrow button).
  - Row 2: Left-aligned short italic **Objective** statement (from MongoDB `AboutContent.objective`) + massive right-aligned `Developer`.
- **Social Links Row:** Centered horizontal wrap of outlined pill buttons fetched from `SocialLink` (links with empty URLs are automatically hidden).
- **Lower Showcase Carousel (Featured Projects Preview):** 3-card horizontal slider with active center card in full contrast, dimmed left/right neighbor cards, circular `←` / `→` arrows, touch-swipe & keyboard support.

### 3.3 About Me
- **Header:** `... /About me ...` label + concise greeting headline.
- **Body Layout:** Asymmetric split — Left: bio paragraphs, fact strip, quick Resume action. Right: rounded (`24px`) portrait card cropped via saved focal coordinates (`focalX: 56%`, `focalY: 26%`).

### 3.4 Skills
- **Inverted Primary Card:** `Frontend Development` (solid accent fill, high-contrast foreground).
- **Hairline Rounded Cards:** `Programming Languages`, `Backend Development`, `Database Management`, `Authentication & Security`, `Cloud & DevOps`, `Tools & Technologies`, `AI Tools`.
- **Soft Skills Strip:** Minimal horizontal mono-tag list separated by `|` pipes matching the resume.

### 3.5 Featured Projects
- **Header:** `... /Projects ...` breadcrumb + right-aligned `Projects` heading + category filter pills.
- **Grid:** 1 col mobile / 2 col tablet / 3 col desktop (cover image or tasteful fallback, title, short description, tech pills, `Case study` link; `GitHub` / `Live Demo` buttons hidden when URL is empty).
- **Detail Route (`/projects/[slug]`):** Dedicated SEO-friendly case study page.

### 3.6 Experience
- **Header:** Massive right-aligned `Work` heading + `... /Experience ...` breadcrumb.
- **Table Rows:** Full-width hairline-divided rows (Date range + auto-calculated duration \| Company \| Role & focus). Hover/focus/click inverts the entire strip and smoothly expands bullet points.
- **Footer Summary:** Dynamic total experience duration calculated from MongoDB dates.

### 3.7 Education
- Clean hairline card matching Experience grammar (`Jul 2023 – Apr 2026`, B.Sc. IT, D.G. Ruparel College of Arts, Science & Commerce, Mahim, Mumbai – 400016).

### 3.8 Resume
- Highlighted split card (`signature` burgundy gradient / calm tonal elevation in `black`/`white`) with active resume metadata, `Download PDF` pill CTA (routes through `/api/public/resume/download` to increment counter & set clean headers), and `Preview Resume` inline modal viewer.

### 3.9 Contact
- Left: Email `adarshsharma6222@gmail.com` with one-click Copy button + toast, **Phone hidden by default** unless `showPhonePublicly` is toggled on in Admin, Location (Mumbai, Maharashtra), availability badge, active social pills.
- Right: Minimalist form (`Name`, `Email`, `Subject`, `Message`, honeypot anti-spam field). Always saves to MongoDB `ContactMessage` first, then triggers best-effort configurable email notification.

### 3.10 Footer
- Hairline top divider, stacked name + copyright, quick section links, toggleable Admin lock link, active social icons, and `Back to top ↑` pill button.

---

## 4. Admin Dashboard Wireframe Description

### Layout Shell (`/admin/*`)
- **Authentication Gate:** Unauthenticated requests redirect to `/admin/login` via Next.js 16 `proxy.ts`, backed by `requireAdmin()` against MongoDB inside every admin route/API.
- **Persistent Left Sidebar (`260px`, collapsible on mobile):**
  1. **Overview:** `Dashboard`
  2. **Content:** `Profile`, `About`, `Objective`, `Skills`, `Projects`, `Experience`, `Education`, `Resume`
  3. **Engagement:** `Messages` *(with unread badge)*, `Social Links`
  4. **Configuration:** `Website Settings`, `Theme Settings`, `SEO Settings`
- **Top Admin Bar:** Title/breadcrumb, `"View live site ↗"`, shared **3-theme switcher**, admin identity + `Sign out`.

### Complete 14-Module Management & MongoDB Matrix

| # | Admin Module | Route | Core Capabilities | MongoDB Collection(s) | API Endpoints |
| --- | --- | --- | --- | --- | --- |
| 1 | **Dashboard** | `/admin` | KPI summary cards, recent 5 messages, quick links, service health indicator | Aggregates `Project`, `SkillCategory`, `Experience`, `Education`, `ContactMessage`, `ResumeAsset`, `ThemeSettings` | `GET /api/admin/dashboard/summary` |
| 2 | **Profile** | `/admin/profile` | Name, headline, email, phone, **`showPhonePublicly` toggle (default `false`)**, location, availability, Cloudinary portrait + focal picker | `SiteProfile` (singleton) | `GET/PATCH /api/admin/profile`, `POST /api/admin/uploads/sign` |
| 3 | **About** | `/admin/about` | Intro greeting, bio paragraphs, highlights, portrait visibility toggle | `AboutContent` (singleton) | `GET/PATCH /api/admin/about` |
| 4 | **Objective** | `/admin/objective` | Hero objective statement + emphasized phrases + live preview | `AboutContent` | `GET/PATCH /api/admin/objective` |
| 5 | **Skills** | `/admin/skills` | CRUD categories, `isHighlighted` toggle, technical/soft kind, reorder | `SkillCategory` | `GET/POST /api/admin/skills`, `PATCH/DELETE /api/admin/skills/[id]`, `PATCH /api/admin/skills/reorder` |
| 6 | **Projects** | `/admin/projects` | Full CRUD, slug, bullets, tech stack, GitHub/Live URLs, Cloudinary cover/gallery, featured/status toggles, reorder | `Project` | `GET/POST /api/admin/projects`, `GET/PATCH/DELETE /api/admin/projects/[id]`, `PATCH /api/admin/projects/reorder` |
| 7 | **Experience** | `/admin/experience` | CRUD work entries (editable provisional dates, `isCurrent`, bullets, reorder) | `Experience` | `GET/POST /api/admin/experience`, `PATCH/DELETE /api/admin/experience/[id]`, `PATCH /api/admin/experience/reorder` |
| 8 | **Education** | `/admin/education` | CRUD academic entries, reorder, visibility | `Education` | `GET/POST /api/admin/education`, `PATCH/DELETE /api/admin/education/[id]`, `PATCH /api/admin/education/reorder` |
| 9 | **Resume** | `/admin/resume` | Upload PDF to Cloudinary, version history, activate one resume, download counter, safe delete | `ResumeAsset` | `GET/POST /api/admin/resume`, `PATCH/DELETE /api/admin/resume/[id]`, `PATCH /api/admin/resume/[id]/activate` |
| 10 | **Messages** | `/admin/messages` | Search/filter (`unread`, `read`, `replied`, `archived`), drawer, `mailto:` reply, notes, email notification status badge | `ContactMessage` | `GET /api/admin/messages`, `PATCH/DELETE /api/admin/messages/[id]` |
| 11 | **Social Links** | `/admin/social-links` | CRUD links, icon key, empty URL allowed (hidden publicly), hero/footer toggles, reorder | `SocialLink` | `GET/POST /api/admin/social-links`, `PATCH/DELETE /api/admin/social-links/[id]`, `PATCH /api/admin/social-links/reorder` |
| 12 | **Website Settings** | `/admin/settings/website` | Site name, copyright, section visibility toggles, admin footer link, contact form toggle, maintenance mode | `SiteSettings` (singleton) | `GET/PATCH /api/admin/settings/website` |
| 13 | **Theme Settings** | `/admin/settings/theme` | Default theme (`black` / `white` / `signature`), enabled themes, switcher toggle, live swatch preview | `ThemeSettings` (singleton) | `GET/PATCH /api/admin/settings/theme` |
| 14 | **SEO Settings** | `/admin/settings/seo` | Title template, description, keywords, canonical URL, OG image upload, Twitter card, indexing toggle | `SeoSettings` (singleton) | `GET/PATCH /api/admin/settings/seo` |

---

## 5. Resume-Derived Professional Information

Extracted strictly from `ADARSH SHARMA` resume PDF (zero invented facts):

### Contact & Identity
- **Full Name:** Adarsh Sharma
- **Title:** Full Stack Web Developer
- **Location:** Mumbai, Maharashtra
- **Phone:** `+91 9321762587` *(stored privately in `SiteProfile` with `showPhonePublicly: false` by default)*
- **Email:** `adarshsharma6222@gmail.com`
- **External URLs:** `LinkedIn` (`""`), `GitHub` (`""`), `Portfolio` (`""`) — kept empty until owner provides actual URLs.

### Professional Summary
> Full Stack Web Developer with hands-on experience building responsive and scalable web applications using React.js, Node.js, Express.js, JavaScript (ES6+), and MongoDB. Experienced in developing RESTful APIs, integrating frontend and backend services, database management, JWT authentication, and Google OAuth 2.0. Currently working as a Web Developer Intern at Simtrak Solutions, contributing to production web applications and the JobOne career marketplace. Skilled in debugging, application optimization, Git version control, and building user-focused web solutions. Eager to contribute to full-stack development projects and learn modern software engineering practices.

### Technical Skills
- **Programming Languages:** JavaScript (ES6+), TypeScript
- **Frontend Development:** HTML5, CSS3, React.js, Next.js, Tailwind CSS, Responsive Web Design
- **Backend Development:** Node.js, Express.js, FastAPI, RESTful APIs, API Integration
- **Database Management:** MongoDB, PostgreSQL, Database Design, CRUD Operations
- **Authentication & Security:** JWT Authentication, Google OAuth 2.0, Role-Based Access Control
- **Cloud & DevOps:** Vercel, Render, Git, GitHub
- **Tools & Technologies:** Postman, VS Code, Antigravity *(duplicate `JWT Authentication` and `Google OAuth 2.0` removed)*
- **AI Tools:** Claude AI, OpenAI Codex

### Soft Skills
Problem-Solving · Analytical Thinking · Debugging · Team Collaboration · Adaptability · Time Management · Continuous Learning

### Education
- **Degree:** Bachelor of Science in Information Technology
- **Duration:** Jul 2023 – Apr 2026
- **Institution:** D.G. Ruparel College of Arts, Science & Commerce, Mahim, Mumbai – 400016

### Experience
- **Role:** Web Developer Intern
- **Company:** Simtrak Solutions
- **Dates:** 25 September 2026 – Present *(provisional per resume; editable in Admin)*
- **Responsibilities:**
  - Contributing to the development and maintenance of production web applications using modern web technologies.
  - Working on JobOne, a full-stack career marketplace and Applicant Tracking System (ATS), implementing and enhancing candidate and employer features.
  - Developing responsive user interfaces and integrating frontend components with backend APIs.
  - Debugging application issues, improving application performance, and optimizing frontend and backend functionality.
  - Working with authentication, registration, navigation, and role-based application workflows.
  - Collaborating with developers to troubleshoot issues, implement improvements, and maintain code quality.
  - Using Git and GitHub for version control and collaborative development workflows.

### Projects

| Project Title | Stack | External Links | Verified Resume Bullet Points |
| --- | --- | --- | --- |
| **JobOne – Recruitment Marketplace & ATS** | React.js, Node.js, Express.js, MongoDB, AWS S3, Gemini AI | Empty until supplied | • Developed a full-stack recruitment platform with Candidate, Employer, and Admin dashboards.<br>• Implemented JWT authentication, Google OAuth 2.0, email OTP verification, and role-based access control.<br>• Integrated AI-powered resume parsing, job recommendations, and application tracking workflows. |
| **Finance Manager** | React.js, FastAPI, PostgreSQL, JWT, Google OAuth | Empty until supplied | • Developed a full-stack finance management application with budget tracking and interactive analytics.<br>• Built REST APIs using FastAPI and PostgreSQL for CRUD operations and financial data management. |
| **AI-Chatbot** | Next.js, TypeScript, Google Gemini, MongoDB, Tailwind CSS | Empty until supplied | • Developed an AI-powered chatbot using Google Gemini API with persistent MongoDB chat history.<br>• Implemented conversation management features including create, rename, delete, and clear.<br>• Added server-side API validation and error handling for user-specific conversations. |

---

## 6. Database & Backend Architecture

### 6.1 Entity Relationship Diagram (MongoDB + Mongoose)

```mermaid
erDiagram
    ADMIN_USER ||--o{ ADMIN_SESSION : "creates"
    ADMIN_USER ||--o{ AUDIT_LOG : "performs"
    PROJECT }o--o{ SKILL_CATEGORY : "tagged with (string keys)"
    RESUME_ASSET ||--o| SITE_SETTINGS : "active resume pointer"

    ADMIN_USER {
        ObjectId _id
        string email UK
        string passwordHash
        string name
        string role
        datetime lastLoginAt
    }

    ADMIN_SESSION {
        ObjectId _id
        ObjectId userId FK
        string tokenHash UK
        datetime expiresAt
        datetime lastActiveAt
        string userAgent
        string ipHash
    }

    SITE_PROFILE {
        ObjectId _id
        string key UK
        string fullName
        string headline
        string email
        string phone
        boolean showPhonePublicly
        string location
        object photo
    }

    ABOUT_CONTENT {
        ObjectId _id
        string key UK
        string greeting
        string[] paragraphs
        string objective
        string[] objectiveHighlights
        object[] highlights
        boolean showPortrait
    }

    SKILL_CATEGORY {
        ObjectId _id
        string title
        string kind
        string[] items
        boolean isHighlighted
        boolean isVisible
        number displayOrder
    }

    PROJECT {
        ObjectId _id
        string slug UK
        string title
        string shortDescription
        string[] bullets
        string[] techStack
        string category
        string githubUrl
        string liveUrl
        object coverImage
        object[] gallery
        boolean isFeatured
        string status
        number displayOrder
    }

    EXPERIENCE {
        ObjectId _id
        string company
        string role
        string stackFocus
        date startDate
        date endDate
        boolean isCurrent
        string[] bullets
        boolean isVisible
        number displayOrder
    }

    EDUCATION {
        ObjectId _id
        string degree
        string institution
        string location
        date startDate
        date endDate
        boolean isCurrent
        string gradeOrNote
        boolean isVisible
        number displayOrder
    }

    RESUME_ASSET {
        ObjectId _id
        string label
        string versionTag
        string publicId
        string secureUrl
        number fileSizeBytes
        number downloadCount
        boolean isActive
        datetime uploadedAt
    }

    CONTACT_MESSAGE {
        ObjectId _id
        string name
        string email
        string subject
        string message
        string status
        string adminNotes
        string ipHash
        string emailNotificationStatus
        string emailNotificationError
        datetime createdAt
    }

    SOCIAL_LINK {
        ObjectId _id
        string platform
        string label
        string iconKey
        string url
        boolean showInHero
        boolean showInFooter
        boolean isVisible
        number displayOrder
    }

    SITE_SETTINGS {
        ObjectId _id
        string key UK
        string siteName
        string copyrightText
        object sectionVisibility
        boolean showFooterAdminLink
        boolean contactFormEnabled
        boolean maintenanceMode
    }

    THEME_SETTINGS {
        ObjectId _id
        string key UK
        string defaultTheme
        string[] enabledThemes
        boolean allowUserSwitching
    }

    SEO_SETTINGS {
        ObjectId _id
        string key UK
        string titleTemplate
        string defaultTitle
        string metaDescription
        string[] keywords
        string canonicalUrl
        object ogImage
        string twitterCard
        boolean allowIndexing
    }

    AUDIT_LOG {
        ObjectId _id
        ObjectId actorId FK
        string action
        string entityType
        string entityId
        datetime createdAt
    }
```

### 6.2 Security, Auth, Uploads & Email Notifications
- **Opaque DB-Backed Sessions:** 32-byte CSPRNG token stored SHA-256 hashed in `AdminSession` (with TTL auto-expiry), delivered via `HttpOnly; SameSite=Lax; Secure` (prod) cookie. Password hashing via `bcryptjs` (cost 12).
- **Authorization:** Next.js 16 `src/proxy.ts` redirects unauthenticated `/admin/*` UI requests to `/admin/login`. Every `/api/admin/**` route and Server Action enforces `requireAdmin()` + CSRF Origin check against MongoDB.
- **Cloudinary Integration:** Server-side signed uploads (`POST /api/admin/uploads/sign`); API secret never leaves the server. Folders: `portfolio/profile`, `portfolio/projects`, `portfolio/og`, `portfolio/resume`.
- **PDF Resume Delivery:** Proxied via `GET /api/public/resume/download` (atomic `downloadCount` increment + explicit `Content-Type: application/pdf` and `Content-Disposition` headers). Partial unique index guarantees at most one active resume.
- **Contact Form + Configurable Email Alerts:** Rate limiting + honeypot + Zod validation. **Always persists `ContactMessage` to MongoDB first**, then attempts notification via `EMAIL_PROVIDER` (`none` / `resend` / `smtp`) and records `emailNotificationStatus` (`pending` / `sent` / `failed` / `skipped`) without ever failing the user submission.

---

## 7. Project Folder Structure

```text
portfolio-v1/
├── public/images/
├── scripts/
│   ├── seed-admin.ts
│   └── seed-portfolio.ts
├── src/
│   ├── proxy.ts                         # Next.js 16 route guard proxy for /admin/*
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── (public)/                    # Public portfolio & /projects/[slug]
│   │   ├── admin/                       # /admin/login & /admin/(dashboard)/* (14 modules)
│   │   └── api/                         # /api/public/* & /api/admin/*
│   ├── components/
│   │   ├── ui/                          # Shared primitives (Button, PillCTA, Card, Modal, Toast, etc.)
│   │   ├── theme/                       # ThemeProvider, ThemeScript, ThemeSwitcher, MotionProvider
│   │   ├── public/                      # 10 public sections + carousels & modals
│   │   └── admin/                       # Sidebar, TopBar, Uploaders, Forms
│   ├── data/resume-seed.ts              # Verified factual resume seed source
│   ├── lib/                             # env, db, auth, auth-crypto, rate-limit, api-response, cloudinary, email, revalidate, utils
│   ├── models/                          # 15 Mongoose models + shared schema + barrel export
│   ├── services/                        # Business logic & DB query layer
│   ├── validations/                     # Shared Zod schemas
│   └── types/                           # theme.ts & portfolio.ts DTOs
├── STAGE_1_BLUEPRINT.md
├── .env.example
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 8. Development Roadmap

| Stage | Objectives | Status |
| --- | --- | --- |
| **Stage 1: Design & Blueprint** | Analyze assets, lock 3-theme system, wireframes, DB schema, roadmap | Complete |
| **Stage 2: Foundation & Theme System** | Scaffold Next.js 16 + TS + Tailwind v4, fonts, `black`/`white`/`signature` tokens, zero-flash switcher, core UI primitives | Complete |
| **Stage 3: Database, Models & Auth** | 15 Mongoose models + indexes, cookie-session auth, `src/proxy.ts`, rate limiter, idempotent seed scripts | In Progress |
| **Stage 4: Backend APIs, Cloudinary & Email** | Public & admin REST endpoints, Zod validation, Cloudinary signed uploads, PDF download proxy, configurable email notifier, cache revalidation | Pending |
| **Stage 5: Public Portfolio Website** | All 10 public sections + `/projects/[slug]` case study route powered by MongoDB | Pending |
| **Stage 6: Admin Dashboard (14 Modules)** | Login + full CRUD/settings CMS across all 14 modules | Pending |
| **Stage 7: SEO, Performance & Security QA** | Dynamic metadata, sitemap, robots, JSON-LD, Lighthouse & security audit | Pending |
| **Stage 8: Production Deployment** | Vercel deploy, Atlas/Cloudinary/Email env vars, production smoke test | Pending |

---

## 9. Potential Technical Risks & Solutions

| Risk | Impact | Mitigation Strategy |
| --- | --- | --- |
| Landscape portrait (`16:9`) cropped poorly | Head/shoulders clipped | Focal coordinates (`56%, 26%`) stored in `SiteProfile` + dynamic `object-position` |
| Theme flash (FOUC) | Brief wrong-theme blink | Synchronous inline `ThemeScript` sets `data-theme` before first paint |
| Cloudinary PDF preview/download quirks | Broken filename or iframe error | Proxy via `/api/public/resume/download` with explicit PDF headers |
| Stale cache after admin edits | Old content visible | Centralized `revalidateTag(...)` + `revalidatePath("/")` on mutations |
| Serverless DB connection exhaustion | Cold-start failures | Global cached Mongoose instance (`bufferCommands: false`, `maxPoolSize: 10`) |
| Unauthorized admin access / brute force | Compromised CMS | Opaque hashed DB sessions in `HttpOnly; SameSite=Lax` cookies, `requireAdmin()`, Origin checks, login rate limiting |
| Contact email provider failure | Lost lead | Always save to MongoDB **before** email dispatch; track delivery status |
| Crimson (`#B51A2B`) low contrast on navy | Accessibility failure | Use strictly as solid fill with `#FFFFFF` text (`6.67:1`), dots, or borders |

---

## Finalized Owner Decisions (Approved)

1. **Theme IDs & Default:** `black` (Premium Black — **Default**), `white` (Clean White — Light), `signature` (Custom Navy / Peach / Burgundy — Signature).
2. **Social & Project URLs:** Stored empty (`""`) until supplied; incomplete links are never published publicly.
3. **Finance Manager Bullet:** Repeated 3rd bullet removed; only the 2 verified resume bullets are retained.
4. **Technical Skills:** Duplicate `JWT Authentication` and `Google OAuth 2.0` removed from *Tools & Technologies* and kept under *Authentication & Security*.
5. **Simtrak Solutions Date:** `25 September 2026 – Present` used provisionally and editable from Admin.
6. **Phone Visibility:** `+91 9321762587` hidden publicly by default (`showPhonePublicly: false`), toggleable via Admin.
7. **External Services:** MongoDB Atlas, Cloudinary, Vercel, and email provider configured via `.env.local` in their respective stages.
8. **Contact Email Notifications:** Enabled via configurable env provider (`none` / `resend` / `smtp`); messages are **always persisted in MongoDB even if email delivery fails**.
9. **Core Principles:** All content editable via Admin, no incomplete links published, no invented achievements, consistent 3 themes across public & admin, secure auth/authorization.
