# Wellvell — "Seamless Systems. Infinite Growth." Website

A production-ready MERN stack website for Wellvell, rebranded from an earlier template build.
Covers web development, product design, and systems/integration services out of the box.

Built with **React + Vite + Tailwind CSS v4 + Framer Motion + GSAP** on the frontend and
**Node.js + Express + MongoDB (Mongoose)** on the backend.

---

## What's fully working vs. scaffolded

Everything in the brief falls into one of two buckets. Being upfront about which is which
will save you time:

**Fully working today** (once you plug in a MongoDB URI):
- Homepage: cinematic intro animation, hero, about, services, tech stack, featured
  projects, process timeline, why-choose-us, testimonials carousel, team, pricing, FAQ, CTA
- Full Projects page with category filtering
- Multi-step "Request a Free Quote" form → saves to MongoDB
- Contact form → saves to MongoDB
- Dark/light theme toggle, fully responsive, scroll animations
- Backend REST API for every collection (services, projects, testimonials, team, FAQs,
  pricing, quotes, contact messages, blog posts) with validation and error handling
- Demo mode: if the API isn't running, the site falls back to realistic sample content
  automatically, so `npm run dev` in `client/` alone still looks complete

**Scaffolded / architecture-ready, not fully built** (as the original brief itself
specified as "future ready", since these need real third-party credentials or a much
larger UI build to be genuinely useful):
- **Client Portal**: login/registration is real and hits the API, but the dashboard behind
  it (project status, deliverables, invoices) is a designed placeholder — the `Invoice` and
  `Notification` MongoDB models exist and are ready to be wired up
- **Admin Dashboard**: no UI is built, but every resource has a full REST API
  (`GET/POST/PUT/DELETE`) with JWT-protected admin-only write routes ready to be consumed
  by an admin panel
- **Blog**: full schema + API (`GET/POST` posts, comments) with no CMS/editor UI, per the
  brief ("no need to implement complete CMS")
- **Payments (Stripe/Razorpay), email sending, Cloudinary uploads, OAuth logins**: hooks
  and schema fields exist (see `backend/services/emailService.js` and `.env.example`) but
  need your actual API keys before they do anything

---

## Project structure

```
wellvell/
├── backend/                 # Express + MongoDB API
│   ├── config/               # DB connection, shared constants/enums
│   ├── controllers/           # Route handlers (factory.js = generic CRUD)
│   ├── middleware/            # auth, error handling, validation
│   ├── models/                 # Mongoose schemas (12 collections)
│   ├── routes/                  # Express routers
│   ├── seed/                     # Sample data + seed script
│   ├── services/                   # emailService.js (stubbed integration point)
│   └── server.js
└── client/                  # React + Vite frontend
    └── src/
        ├── animations/        # Shared Framer Motion variants
        ├── components/
        │   ├── intro/           # Cinematic first-load animation
        │   ├── layout/           # Navbar, Footer, floating buttons
        │   ├── sections/          # Hero, About, Services, ... (homepage sections)
        │   └── ui/                 # Reusable primitives (cards, buttons, forms)
        ├── context/            # Theme (dark/light) context
        ├── data/                # Fallback/demo content
        ├── hooks/               # useFetchData, useCountUp
        ├── pages/               # Route-level pages
        ├── services/             # Axios API layer
        └── utils/                # Icon map, form option constants
```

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
npm run dev      # starts the API on http://localhost:5000 (requires nodemon, included)
```

Confirm it's running: `curl http://localhost:5000/api/health`

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev      # starts on http://localhost:5173
```

The frontend works even before the backend is running — it falls back to demo content —
but connect the backend to see real database-driven data and to actually save quote/contact
submissions.

---

## Environment variables

**`backend/.env`** — see `backend/.env.example` for the full list. The essentials:
- `MONGO_URI` — your MongoDB Atlas connection string
- `CLIENT_URL` — your frontend's URL (for CORS)
- `JWT_SECRET` — any long random string (used by the client-portal/admin auth)

**`client/.env`** — see `client/.env.example`:
- `VITE_API_URL` — where the frontend should look for the API (defaults to
  `http://localhost:5000/api`)
- `VITE_WHATSAPP_NUMBER` — used by the floating WhatsApp button

---

## Deployment

**Backend → Render**
1. Push this repo to GitHub.
2. In Render, create a new Web Service pointing at the `backend/` directory.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the environment variables from `backend/.env.example` in Render's dashboard
   (use your real MongoDB Atlas URI, a real `JWT_SECRET`, and set `CLIENT_URL` to your
   deployed frontend's URL once you have it).

**Frontend → Vercel**
1. Import the repo in Vercel, set the root directory to `client/`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_API_URL` pointing at your deployed Render backend
   (e.g. `https://your-api.onrender.com/api`).

Once both are live, update `CLIENT_URL` in the Render backend to your Vercel domain so CORS
allows requests from production.

---

## Adding content (no code changes needed)

Services, projects, testimonials, team members, FAQs, and pricing plans all come from
MongoDB. To add a new one, insert a document into the relevant collection — either via
`backend/seed/data.js` (then re-run `npm run seed`) or by calling the authenticated
`POST` endpoint once you've built an admin panel against the existing API. New sections
show up automatically; nothing in the frontend is hardcoded against the current sample data.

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
