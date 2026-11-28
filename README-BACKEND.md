# LearnTube AI — Backend (added)

The original zip was a **frontend-only** Lovable/TanStack Start shell — login,
signup, and the dashboard were static mockups with no server or database.
This adds a real Node.js + MongoDB backend, wired in as TanStack Start
**server functions** (the TanStack Start equivalent of Express routes/controllers —
see `src/backend/functions/*.ts`).

## What was added

```
src/backend/
  db/mongoose.ts              MongoDB connection (Mongoose)
  models/
    User.ts                   name, email, passwordHash, streak, xp, skillLevel...
    Session.ts                hashed session tokens, TTL-expiring
    Progress.ts                per-course watch progress ("continue learning")
    Activity.ts                daily learning minutes (weekly chart)
  auth/
    password.ts                bcrypt hashing + timing-safe dummy hash
    session-cookie.ts          HttpOnly/Secure/SameSite session cookies
    middleware.ts              authMiddleware — the actual auth boundary
  functions/
    auth.functions.ts          signup, login, logout, me, getOptionalUser
    dashboard.functions.ts     getDashboardData, logProgress
```

Also touched:
- `src/start.ts` — added a same-origin CSRF check on non-GET requests
- `src/routes/login.tsx` — now calls `signup`/`login` and redirects to `/dashboard`
- `src/routes/dashboard.tsx` — loads real stats/streak/XP/weekly activity via a
  route loader, redirects to `/login` if not authenticated, working logout button
- `vite.config.ts` — pinned the Nitro build target to `node-server` (Mongoose
  needs real Node.js APIs — it cannot run on the Cloudflare Workers target this
  template defaults to)
- `.env.example` — `MONGODB_URI`, `MONGODB_DB_NAME`, `APP_ORIGIN`, `OPENAI_API_KEY` (optional for Gemini-only), `GEMINI_API_KEY`

## Running it

```bash
cp .env.example .env   # then point MONGODB_URI at your MongoDB instance and add your API keys
npm install
npm run dev
```

- If you only want Gemini, leave `OPENAI_API_KEY` blank and set `GEMINI_API_KEY`.

## Notes / next steps

- Signup/login enforce the auth checklist from TanStack Start's own
  auth-server-primitives guidance: bcrypt (cost 12) hashing, a dummy-hash
  compare on unknown emails (timing-safe against user enumeration), session
  rotation on login/logout, HttpOnly+SameSite=Lax cookies.
- `authMiddleware` is the real security boundary — it's applied directly on
  every server function that touches private data (`getDashboardData`,
  `logProgress`, `logout`, `me`), not just on the page route. The `/dashboard`
  route's `beforeLoad` redirect is UX only.
- No rate limiting is wired up yet — add a limiter (e.g. Redis/Upstash-backed)
  in front of `signup`/`login` before deploying publicly.
- `Progress`/`Activity` are seeded empty for a new user — the dashboard will
  show "No course in progress" and a flat weekly chart until `logProgress` is
  called from wherever your video player lives.
