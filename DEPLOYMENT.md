# Production Deployment Guide & Vercel Environment Checklist

This guide documents the production configuration, Vercel environment-variable checklist, credential rotation steps, and rollback process for **Adarsh Sharma's Full Stack Portfolio (`portfolio-v1`)**.

> **Security Note:** Never commit `.env.local` or paste real secrets into Git, docs, or Vercel `NEXT_PUBLIC_*` variables.

---

## 1. Vercel Environment-Variable Checklist

Set variables under **Vercel → Project Settings → Environment Variables** (select **Production**; use a separate database for **Preview** if desired).

### A. Required at Runtime
| Variable | Status | Notes |
| --- | --- | --- |
| `MONGODB_URI` | **Required** | MongoDB Atlas SRV connection string (`mongodb+srv://...`). Without it, public pages fall back to static seed data while Admin, Auth, Contact, and Resume fail (`503`). |
| `MONGODB_DB_NAME` | **Required** | Exact Atlas database name (`portfolio-v1-db`). *(Note: `.env.example` still lists `"adarsh_portfolio"` — set this to your actual DB name so runtime matches seeded data.)* |
| `SESSION_TTL_DAYS` | Optional (default `7`) | Admin session lifetime in days (`1–30`). Recommended to set explicitly to `7`. |

*(Do **not** set `NODE_ENV` manually — Vercel sets `NODE_ENV=production` automatically, enabling `Secure` cookies, HSTS, and hiding dev error logs.)*

### B. Required Only for Seed Scripts (CLI — Omit from Vercel Runtime)
| Variable | Status | Notes |
| --- | --- | --- |
| `ADMIN_EMAIL` | CLI seed only | Read solely by `scripts/seed-admin.ts`. Not referenced anywhere in `src/`. |
| `ADMIN_PASSWORD` | CLI seed only | Read solely by `scripts/seed-admin.ts` (min 10 chars). **Changing this value does NOT update an existing admin password in MongoDB.** |

### C. Optional — Feature Integrations
| Variable | Status | When Needed / Notes |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Optional *(required for media/PDF)* | Exact **Cloud Name** from Cloudinary Console (not folder/key label). Server-only. |
| `CLOUDINARY_API_KEY` | Optional *(required for media/PDF)* | Cloudinary API key matching `CLOUDINARY_CLOUD_NAME`. Server-only. |
| `CLOUDINARY_API_SECRET` | Optional *(required for media/PDF)* | Server-only secret used for signed uploads and signed raw PDF downloads (`private_download_url`). |
| `EMAIL_PROVIDER` | Optional (default `"none"`) | `"none"` \| `"resend"` \| `"smtp"`. Contact submissions **always** persist to MongoDB first even if email fails or is disabled. |
| `CONTACT_NOTIFY_TO` | Required if `EMAIL_PROVIDER != "none"` | Inbox receiving contact form notifications. |
| `CONTACT_NOTIFY_FROM` | Required if `EMAIL_PROVIDER != "none"` | Sender address. *(Resend sandbox `onboarding@resend.dev` delivers only to the Resend account owner's email until you verify a custom domain.)* |
| `RESEND_API_KEY` | Required if `EMAIL_PROVIDER="resend"` | Server-only Resend API key. |
| `SMTP_HOST` | Required if `EMAIL_PROVIDER="smtp"` | Omit when using Resend or `"none"`. |
| `SMTP_PORT` | Optional (default `587`) | Only used when `EMAIL_PROVIDER="smtp"`. |
| `SMTP_SECURE` | Optional (default `"false"`) | `"true"` for port `465`, `"false"` for `587`/STARTTLS. Only used for SMTP. |
| `SMTP_USER` | Required if `EMAIL_PROVIDER="smtp"` | Omit when using Resend or `"none"`. |
| `SMTP_PASS` | Required if `EMAIL_PROVIDER="smtp"` | Omit when using Resend or `"none"`. |
| `NEXT_PUBLIC_SITE_URL` | Optional *(public)* | **Leave unset** until a real `https://` custom domain is connected. **Never copy `http://localhost:3000` to Vercel** (though `resolveProductionBaseUrl()` in `src/lib/seo.ts` explicitly rejects `localhost` and `127.0.0.1` as a safeguard). |

### D. Unused (Legacy Template Key)
| Variable | Status | Explanation |
| --- | --- | --- |
| `SESSION_SECRET` | **Unused — omit from Vercel** | Present in `.env.example`/`.env.local`, zero references in `src/` or `scripts/`. Auth uses opaque 32-byte CSPRNG tokens stored SHA-256 hashed in MongoDB `AdminSession` rather than signed JWTs. |

### `NEXT_PUBLIC_*` Exposure Verification
- `NEXT_PUBLIC_SITE_URL` is the **only** `NEXT_PUBLIC_*` variable in the entire repository.
- No secrets (`MONGODB_URI`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `SMTP_PASS`, `ADMIN_PASSWORD`, `SESSION_SECRET`) use the `NEXT_PUBLIC_` prefix.

---

## 2. Production Service Configuration

### MongoDB Atlas
- Create a dedicated least-privilege database user (`readWrite` on `portfolio-v1-db`) with a strong random password.
- Under **Network Access**, allow Vercel serverless egress (`0.0.0.0/0` paired with strong credentials + TLS, or Atlas Private Endpoint on dedicated tiers).
- Confirm `MONGODB_DB_NAME` matches the database containing your seeded collections (`portfolio-v1-db`).

### Cloudinary
- Ensure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` all belong to the **same** product environment.
- Resume PDFs are delivered via short-lived server-side signed URLs (`cloudinary.utils.private_download_url` with `resource_type: "raw"`), so you do **not** need to weaken Cloudinary's public PDF/ZIP delivery ACL.
- Keep all three variables configured in Vercel so both Admin uploads and public Resume preview/download work.

### Resend
- Currently `.env.local` uses `EMAIL_PROVIDER="resend"` with `CONTACT_NOTIFY_FROM="onboarding@resend.dev"`.
- For production delivery to any inbox, verify your domain in **Resend → Domains**, update `CONTACT_NOTIFY_FROM` to an address on that verified domain (e.g., `Portfolio <noreply@your-real-domain.com>`), and set the updated value in Vercel.

### Session Authentication
- Production automatically runs with `NODE_ENV=production`, so `portfolio_admin_session` cookies are issued with `HttpOnly; SameSite=Lax; Secure; Path=/`.
- Every `/api/admin/*` route enforces DB-backed `requireAdmin()` and same-origin CSRF `Origin` checks.

---

## 3. Rotating Admin Credentials & Invalidating Old Sessions

> **Important:** `scripts/seed-admin.ts` is intentionally idempotent and **never overwrites an existing admin password** (`if (existing) return { status: "already_exists" }`). Simply changing `ADMIN_PASSWORD` in `.env.local` or Vercel will **not** update the password stored in MongoDB `adminusers`.

To rotate the admin password safely and force sign-out of every existing session:

1. **Generate a fresh strong password** (12–16+ random characters in your password manager — do not paste it into shell history or Git).
2. **Update `passwordHash` and clear `adminsessions`** via a one-off local Node script reading your new password from stdin/env (never hardcode it in source files):
   ```powershell
   # Set $env:NEW_ADMIN_PASSWORD temporarily in the current PowerShell session only
   $env:NEW_ADMIN_PASSWORD = Read-Host "Enter new strong admin password"
   node -e "const fs=require('fs'),bcrypt=require('bcryptjs'),mongoose=require('mongoose');const env={};for(const l of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=l.match(/^([A-Z0-9_]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^[\x22\x27]|[\x22\x27]$/g,'');}const pw=process.env.NEW_ADMIN_PASSWORD;if(!pw||pw.length<12)throw new Error('Password must be 12+ chars');(async()=>{await mongoose.connect(env.MONGODB_URI,{dbName:env.MONGODB_DB_NAME});const db=mongoose.connection.db;const hash=await bcrypt.hash(pw,12);const u=await db.collection('adminusers').updateOne({email:env.ADMIN_EMAIL.trim().toLowerCase()},{\$set:{passwordHash:hash,updatedAt:new Date()}});const s=await db.collection('adminsessions').deleteMany({});console.log({updatedUsers:u.modifiedCount,deletedSessions:s.deletedCount});await mongoose.disconnect();})();"
   Remove-Item Env:NEW_ADMIN_PASSWORD
   ```
3. Confirm old sessions are invalidated (`deletedSessions` count printed) and verify login at `/admin/login` with the new password.
4. Update your password manager (and remove `ADMIN_PASSWORD` from Vercel runtime if present).

---

## 4. Vercel Deployment Steps

1. Push your verified branch to GitHub (ensure `.env.local` stays ignored and untracked).
2. In **Vercel**, import `portfolio-v1` (Framework preset: **Next.js**, Build Command: `next build`).
3. Add the runtime/optional environment variables from Section 1 (omit `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `localhost` `NEXT_PUBLIC_SITE_URL`).
4. Deploy when ready.
5. Once a custom domain is attached in **Vercel → Domains**, set `NEXT_PUBLIC_SITE_URL="https://<your-real-domain>"` (and/or Canonical URL in **Admin → SEO Settings**) and redeploy so canonical tags, Open Graph URLs, and `sitemap.xml` activate.

---

## 5. Rollback Instructions

1. **Instant App Rollback:** In **Vercel → Deployments**, select the previous healthy production deployment → **⋯ → Promote to Production**.
2. **Code Revert:** Run `git revert <commit>`, re-run `npm run test:all && npm run build`, and push.
3. **Content/DB Rollback:** Restore edits via `/admin/*` (auto-revalidates cache tags) or restore a snapshot from **MongoDB Atlas → Backup**.
4. **Emergency Session Revocation:** Delete all documents in MongoDB `adminsessions` to immediately sign out all active admin sessions.
