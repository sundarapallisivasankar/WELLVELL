# Wellvell — "Seamless Systems. Infinite Growth."

A production-ready MERN stack website for Wellvell, rebranded from an earlier template build.
Covers web development, product design, and systems/integration services out of the box.

Built with **React + Vite + Tailwind CSS v4 + Framer Motion + GSAP** on the frontend and
**Node.js + Express + MongoDB (Mongoose)** on the backend.

This is **three separately deployed apps**: `backend/` (the API), `client/` (the public
site), and `admin/` (the admin portal) - deliberately separate so no admin code, routes, or
logic ever ships in the public site's JS bundle. See "Project structure" below.

---

## What's fully working vs. scaffolded

**Fully working today** (once you plug in a MongoDB URI):
- Homepage, full Projects/Services pages, Quote and Contact forms, dark/light theme,
  everything database-driven (services, technologies, projects, testimonials, team, stats)
  with shimmer loading states - see "Adding content" below
- **Admin portal** (`admin/`, separate app - see "Getting started"): login, dashboard,
  full add/edit/delete for services/technologies/projects/team (with photo upload)/
  testimonials, a Quotes/Contact inbox with email reply, an editable **Email Templates**
  page for the welcome/payment-details/thank-you lifecycle emails (plus custom templates),
  live notifications, an Analytics section (visitor funnel/journey), a Security section
  (injection/brute-force detection log, manual IP block/unblock), and super-admin
  admin-management (create admins, grant read-only/full access, block/unblock)
- Backend REST API for every collection, with validation, error handling, brute-force/
  injection detection, per-admin permission checks, phone-number format validation, and
  encrypted email-OTP verification on every public form submission (see "Phase 3" below)
- **Cookie consent banner** on first visit (Accept All/Decline), gating analytics
  page-view tracking on the visitor's choice — necessary/session cookies stay on either way
  since the site can't take quote/contact submissions without them
- Demo mode: if the API isn't running, the public site falls back to realistic sample
  content automatically, so `npm run dev` in `client/` alone still looks complete

**Scaffolded / architecture-ready, not fully built**:
- **Client Portal**: login/registration is real and hits the API, but the dashboard behind
  it (project status, deliverables, invoices) is a designed placeholder — the `Invoice`
  model exists and is ready to be wired up
- **Blog**: full schema + API (`GET/POST` posts, comments) with no CMS/editor UI
- **Payments (Stripe/Razorpay), OAuth logins**: schema fields/env vars exist but need your
  actual API keys/credentials before they do anything. Email (Brevo) and image uploads
  (Cloudinary) are fully wired, just waiting on your API keys - see "Environment variables"

---

## Project structure

```
wellvell/
├── backend/                 # Express + MongoDB API (serves both apps below)
│   ├── config/               # DB connection, shared constants/enums, Cloudinary
│   ├── controllers/           # Route handlers (factory.js = generic CRUD)
│   ├── middleware/            # auth, security (injection/IP-block), upload, visitor cookie
│   ├── models/                 # Mongoose schemas
│   ├── routes/                  # Express routers
│   ├── seed/                     # Sample data + seed script
│   ├── services/                   # emailService.js (Brevo)
│   └── server.js
├── client/                  # React + Vite — PUBLIC SITE ONLY, no admin code
│   └── src/
│       ├── animations/        # Shared Framer Motion variants
│       ├── components/
│       │   ├── intro/           # Cinematic first-load animation
│       │   ├── layout/           # Navbar, Footer, floating buttons
│       │   ├── sections/          # Hero, About, Services, ... (homepage sections)
│       │   └── ui/                 # Reusable primitives (cards, buttons, forms, skeletons)
│       ├── context/            # Theme (dark/light) context
│       ├── data/                # Fallback/demo content
│       ├── hooks/               # useFetchData, useCountUp
│       ├── pages/               # Route-level pages
│       ├── services/             # Axios API layer
│       └── utils/                # Icon map, form option constants
└── admin/                    # React + Vite — ADMIN PORTAL, a fully separate app/deploy
    └── src/
        ├── components/
        │   ├── admin/            # Layout, generic resource manager, lead inbox, modal
        │   └── ui/                # Logo/FormField/Skeleton - copied from client/, not shared
        ├── context/            # Theme context + AdminAuthContext (own login/session)
        ├── pages/               # One page per admin section
        ├── services/             # Same axios API layer + adminService.js
        └── utils/
```

`admin/` intentionally duplicates a handful of small files from `client/` (`Logo.jsx`,
`FormField.jsx`, `Skeleton.jsx`, `ThemeContext.jsx`, `api.js`, `authService.js`,
`contentService.js`, `formOptions.js`, `iconMap.js`, `index.css`) rather than sharing them
via a monorepo package — not worth the build complexity for two small Vite apps, and it
keeps the two frontends genuinely independent (the whole point of the split).

---

## Getting started

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `MONGO_URI` to a MongoDB Atlas connection string (free tier is fine —
create one at https://www.mongodb.com/cloud/atlas if you don't have one). Then:

```bash
npm run seed     # populates sample services/projects/team/testimonials/FAQs/pricing
npm run dev      # starts the API on http://localhost:5000 with Node's built-in file watcher
```

Confirm it's running: `curl http://localhost:5000/api/health`

### 2. Public site (`client/`)

```bash
cd client
npm install
cp .env.example .env
npm run dev      # starts on http://localhost:5173
```

The frontend works even before the backend is running — it falls back to demo content —
but connect the backend to see real database-driven data and to actually save quote/contact
submissions.

### 3. Admin portal (`admin/`)

```bash
cd admin
npm install
cp .env.example .env
npm run dev      # starts on http://localhost:5174
```

Log in with the `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` you set in `backend/.env` (that
account is auto-created the first time the backend starts with no super-admin in the
database yet). Change that password after your first login.

---

## Environment variables

**`backend/.env`** — see `backend/.env.example` for the full list. The essentials:
- `MONGO_URI` — your MongoDB Atlas connection string
- `CLIENT_URL` / `ADMIN_URL` — the public site's and admin portal's URLs (both needed for
  CORS, since they're separate apps/origins)
- `JWT_SECRET` — a long random string (already generated for you - treat it like a
  password, don't reuse it elsewhere)
- `OTP_SECRET` — a second long random string (also already generated), used to encrypt
  the email-verification codes described in "Phase 3" below. Falls back to `JWT_SECRET`
  if unset, but a dedicated secret is the safer default
- `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` — bootstraps the first admin-portal login
- `BREVO_API_KEY` — get from your Brevo account (SMTP & API → API Keys) to enable quote/
  contact emails; safely skipped/logged (not sent) until set
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` — free
  Cloudinary account, needed for team-photo/project-cover-image uploads from the admin
  portal; uploads return a clear error until set, nothing else is affected

**`client/.env`** — see `client/.env.example`:
- `VITE_API_URL` — where the public site should look for the API. Locally, point straight at
  the backend (`http://localhost:5000/api`, the default). In production, set this to `/api`
  instead of the real backend URL — see "Deployment" below for why.
- `VITE_WHATSAPP_NUMBER` — used by the floating WhatsApp button

**`admin/.env`** — see `admin/.env.example`:
- `VITE_API_URL` — same as above (`http://localhost:5000/api` locally, `/api` in production)

---

## Deployment

Three separate deployments, all pointing at the one `backend`:

**Backend → Render**
1. Push this repo to GitHub.
2. In Render, create a new Web Service pointing at the `backend/` directory.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the environment variables from `backend/.env.example` in Render's dashboard (real
   MongoDB Atlas URI, real `JWT_SECRET`/`SUPER_ADMIN_*`/`BREVO_API_KEY`/Cloudinary keys, and
   `CLIENT_URL`/`ADMIN_URL` once you have those - see below).

On startup, the API converts any legacy `IntegrationSyncEvent.occurredAt` index
to the configured 90-day TTL using MongoDB's `collMod` command, then creates the
integration indexes. This requires MongoDB 5.1+ and a database user allowed to
run `collMod`. Events older than 90 days
become eligible for expiry. Migration errors are logged as startup failures.

**Public site → Vercel**
1. Import the repo in Vercel, set the root directory to `client/`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_API_URL=/api` (not the real Render URL — see "Hiding the backend URL" below).

**Admin portal → Vercel (a second, separate project)**
1. Import the repo again in Vercel as a *different* project, root directory `admin/` — do
   **not** reuse the public site's project, the whole point is a separate deployment/origin.
   Consider a private/unguessable subdomain (e.g. `portal.yoursite.com`) rather than
   `admin.yoursite.com` for a little obscurity on top of the login wall.
2. Same framework preset/build settings as the public site.
3. Add `VITE_API_URL=/api` here too.

Once all three are live, set `CLIENT_URL` and `ADMIN_URL` in the Render backend to your two
Vercel domains so CORS allows requests from both — requests from anywhere else are rejected.

### Hiding the backend URL from the browser

A browser-based app can never *fully* hide where it's sending requests — the browser has to
know the destination to make the call, so it will always show up in the Network tab one way
or another. What we can do is stop the raw Render hostname from ever appearing at all, by
proxying through your own domain instead of calling Render directly:

- `client/vercel.json` and `admin/vercel.json` each rewrite `/api/*` to
  `https://wellvell.onrender.com/api/*` **server-side**, on Vercel's edge — not in the browser.
- With `VITE_API_URL=/api` (a relative path, not the real backend URL), the built JS bundle
  never contains `wellvell.onrender.com` anywhere, and every request the browser makes goes
  to your own domain (`yoursite.com/api/...`) — open DevTools and that's all a visitor ever
  sees. Vercel forwards it to Render behind the scenes.
- Bonus: since requests now look same-origin to the browser, the visitor-tracking cookie no
  longer needs cross-site cookie handling in production.
- If you ever change the Render URL, update it in both `vercel.json` files (and redeploy) —
  it's the one place the real backend hostname is written down.

This does **not** hide that an API exists, its endpoints, or its payloads — anyone can still
see requests to `/api/quotes` etc. in the Network tab, just not which literal server is
handling them. That's the practical ceiling for a public-facing site; true secrecy would
require the API to not be reachable from the public internet at all, which isn't compatible
with a client-side app calling it directly.

---

## Adding content (no code changes needed)

Services, technologies, projects, testimonials, and team members all come from MongoDB —
the easiest way to manage them is the **admin portal** (`admin/`, see "Getting started").
You can also insert directly into `backend/seed/data.js` (then re-run `npm run seed`) for
bulk/initial content. Either way, new content shows up automatically; nothing in the
frontend is hardcoded against the current sample data.

Adding a brand-new **future service** (e.g. "AI & Machine Learning") is a single document
insert into the `services` collection with `isComingSoon: true` — no frontend changes.

---

## Design notes

The visual identity is built directly from the Wellvell logo: a flowing-ribbon motif (soft
gradient curves with glowing points drifting along them, rather than snapping node-to-node)
runs through the intro animation, the hero background, section dividers, and CTA panel -
echoing the checkmark swoosh in the Wellvell mark and the "seamless" part of the tagline. Typography pairs Space Grotesk (display) with Plus Jakarta Sans (body) and IBM Plex
Mono (stats, tags, form labels) for a technical-but-warm feel.

Both dark mode (default) and light mode are fully supported via a class-based theme
toggle in the navbar.

---

## Phase 2 — Dynamic content + Admin Portal (spec)

Everything below is the client's requirements for turning the current API-ready-but-static
site into a fully dynamic, admin-managed site with a real admin portal. Recorded here
verbatim-in-spirit so the scope doesn't drift across sessions. Build order: **backend APIs
first (this list), then the admin portal UI on top of them.**

**Status: fully built and verified end-to-end against the live production database**,
including the admin portal UI. Two things still need your own credentials before they're
live (both no-op safely until then — see "Still needed from you" below): **Brevo** (email
sending) and **Cloudinary** (image uploads). Everything else works today.

### Still needed from you

- **`BREVO_API_KEY`** (`backend/.env`) — get it from your Brevo account under SMTP & API →
  API Keys. Until set, emails are safely skipped (logged, not sent).
- **`CLOUDINARY_CLOUD_NAME`/`CLOUDINARY_API_KEY`/`CLOUDINARY_API_SECRET`** (`backend/.env`) —
  free Cloudinary account. Until set, team-photo/project-cover-image uploads return a clear
  error instead of a silent failure; everything else works without it.
- **The bootstrapped super-admin password** — `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` in
  `.env` created the first login; change that password after your first sign-in at
  `/admin/login`.

## Phase 3 — Cookie consent, verified lead capture, and the full request→reply flow

Everything below was tested end-to-end against the live production database and real
Brevo email delivery (verified via Brevo's own event log, not just "the API call
returned 200") — not just claimed working.

- [x] **1. Cookie consent banner** — `client/src/components/layout/CookieConsent.jsx`,
      shown once per browser (`localStorage`) on first visit with **Accept All**/**Decline**.
      Necessary/session cookies (the anonymous `wv_visitor_id` used for lead attribution)
      stay on regardless — only the analytics page-view tracking call
      (`POST /api/analytics/track`) is gated on the visitor's choice, checked in
      `client/src/App.jsx` via `hasAnalyticsConsent()`.
- [x] **2. Email OTP verification on Quote + Contact forms** — before either form can be
      submitted, the visitor must verify the email address they typed:
      - `POST /api/otp/send` generates a 6-digit code and a **stateless, encrypted token**
        (AES-256-GCM, keyed by `OTP_SECRET`) packing `{email, otp, expiresAt}` — nothing is
        written to the database, so there's no OTP table to clean up. The code is emailed
        (via the same branded template shell as the lifecycle emails); the token comes back
        in the API response and is held in the form's state.
      - `POST /api/otp/verify` decrypts the token and checks the code, email, and 15-minute
        expiry all match — tamper-evident, so a forged/edited token is rejected outright.
      - The same check runs again **server-side** when the Quote/Contact request is finally
        submitted (`emailVerificationToken`/`emailVerificationOtp` fields), so verification
        can't be bypassed by calling the API directly and skipping the frontend widget.
      - Rate-limited (5 requests / 10 min per IP) since every send is a real email.
      - Reusable frontend widget: `client/src/components/ui/EmailOtpVerifier.jsx`.
- [x] **3. Phone number validation** — a shared regex (`backend/config/constants.js` →
      `PHONE_REGEX`, `^\+?\d{7,15}$` after stripping spaces/dashes/parens) is enforced in
      the Mongoose models, the Express-validator route chains, and both frontend forms.
      Required on the Quote form, optional-but-validated-if-present on Contact.
- [x] **4. Full request → reply flow, tested live**: visitor verifies email → submits Quote
      or Contact → the **welcome** lifecycle email (admin-editable, see Email Templates in
      the admin portal) is sent to the visitor → a notification appears in the admin
      portal's bell icon → a "New quote/contact request" email lands in the admin inbox
      (`EMAIL_FROM`, e.g. `wellvell.tech@gmail.com`) → an admin opens the lead in
      Quotes/Contact and replies by email straight from the detail panel, which flips the
      lead's status and is emailed to the client. All five steps confirmed via Brevo's
      event log (`requests` → `delivered` → `opened`) against real inboxes, not simulated.

### Still needed from you (Phase 3)

Nothing — `OTP_SECRET` is already generated in `backend/.env` alongside `JWT_SECRET`, and
everything else in this phase reuses credentials (`BREVO_API_KEY`) already covered above.

## A note on scope

This is a large brief — the original prompt describes what's realistically a multi-week,
multi-developer build (full CMS, payment integration, admin dashboard, client portal with
live project tracking, and more). What's delivered here is a genuinely complete,
production-quality **foundation**: every page and interaction described as a core
deliverable is built and functional, and everything described in the brief itself as
"future-ready" has real, extensible architecture (schemas, APIs, routes, and in some cases
placeholder UI) waiting for you to build the next layer on top — without needing to
restructure anything that already exists.

**On the rebrand specifically:** the logo, name, color system, tagline, animation motif,
and hero copy are now fully Wellvell. The deeper content - the specific services listed,
sample projects, team bios, pricing tiers, and testimonials - is still generic placeholder
copy carried over from the template, since I don't have details on Wellvell's actual
service lineup, past projects, or team. Everything there comes from `backend/seed/data.js`
(and its frontend mirror in `client/src/data/fallbackData.js`) - swap that content for the
real thing and it'll flow through the whole site automatically.
** Added Urls and Phone Number also 

## Igris read-only integration API

The backend exposes a separate v1 integration namespace for Igris. It uses expiring bearer
keys; only a SHA-256 hash is stored in MongoDB, and the clear key is returned once when
created. A Wellvell super-admin can manage keys using `GET` and `POST /api/admin/integrations`
and `DELETE /api/admin/integrations/:id` with the existing admin JWT. Creation accepts a name, supported
read scopes, and `expiresInDays` from 1 to 365. Example scopes are `summary:read`,
`content:read`, `leads:read`, `hiring:read`, and `events:read`.

Read-only routes are mounted at `/api/integrations/igris/v1`: `/capabilities`, `/summary`,
`/portfolio-projects`, `/quotes`, `/contacts`, `/hiring/summary`, `/hiring/jobs`,
`/hiring/applications`, and `/events?after=<sequence>&limit=100`. Cursor-based list endpoints
cap at 100 items; event pages cap at 200. Summary/list fields omit customer and candidate
names, emails, phone numbers, notes, and answers. Do not add fields to these projections
without reviewing data sensitivity and scopes.

The durable event feed currently watches portfolio projects, quotes, contacts, jobs,
applications, and notifications. It stores event metadata only, persists its MongoDB
resume token, and emits `resync_required` if the replica-set oplog no longer contains the
saved resume point. MongoDB change streams and transactions require a replica set or
sharded cluster. The integration key must be stored only in Igris Core's server-side
secret manager, never in the public site, mobile app, or Cloudflare Worker.
---

## Business Finance, Client Projects, Products & Maintenance

The admin portal (`admin/`) and backend (`backend/`) include four dedicated operational modules that share a unified **Company Balance** ledger (`CompanyTransaction`):

- **Finance & Ledger (`/finance`, `/api/finance/summary`, `/api/finance/ledger`)**
  - Tracks all company **Income (Credits)** and **Spendings (Debits)**—including project payments, product sales, maintenance fees, direct income, project costs, developer/commission payouts, product manufacturing costs, general expenses, and balance adjustments.
  - Supports filtering by direction (`all`, `credit`, `debit`), searching by client/project/category/description/reference, and editing/deleting manual entries (super-admin).

- **Client Projects & Partial Payments (`/client-projects`, `/api/finance/projects`)**
  - Manages client deals with a **fixed agreed price**, **direct costs**, **developer cost**, and **expected net profit**.
  - Supports **multiple partial payments** per project (`POST /api/finance/projects/:id/payments`), storing full payment history (`amount`, `paidAt`, `method`, `reference`, `note`) and automatically updating `totalPaid`, `pendingAmount`, and `paymentStatus` (`unpaid` / `partial` / `paid`).
  - Every recorded payment immediately posts a `project-payment` credit to the Company Balance ledger.

- **Products & Sales (`/products`, `/api/finance/products`)**
  - Tracks products built using company funds: recording manufacturing/build spendings (`POST /api/finance/products/:id/build-cost`) debits Company Balance and adds to `buildCost`.
  - Recording sales (`POST /api/finance/products/:id/sales`) updates stock/units sold, credits Company Balance (`product-sale`), and calculates net product ROI.

- **Maintenance Projects & Render Auto-Suspend (`/maintenance-projects`, `/api/maintenance`)**
  - Tracks client websites with frontend/backend URLs, monthly maintenance fees, billing cycle days, and a live due-date countdown timer.
  - Stores a per-project **Render Service ID** and **Render API Key** (masked in API responses) so each client project can live on a separate Render account.
  - A background `node-cron` scheduler (`backend/services/maintenanceService.js`) checks every 15 minutes and automatically calls Render's `/suspend` API when `autoShutdown` is enabled and `nextDueAt` expires.
  - Clicking **Mark Paid & Revoke** (`POST /api/maintenance/:id/pay`) credits `maintenance-fee` to Company Balance, resets the monthly timer, and calls Render's `/resume` API to bring the backend back online. Manual **Suspend** and **Resume** controls are also available.
