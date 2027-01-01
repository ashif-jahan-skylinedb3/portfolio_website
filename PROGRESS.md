# PROGRESS.md

Last updated **2027-01-02**. Base commit `f5dc174`; everything below since then is **uncommitted**.
The roadmap follows the project handoff.

## Phase 0: Foundation

- [x] Repo, Express, React + Vite, MongoDB connection, startup sequencing, numeric port
- [x] `.env` fixed: both lines had trailing `;`, so `PORT` was ignored and the database name was `portfolio;`.
      Added `NODE_ENV` and `JWT_SECRET`.
- [x] `.env.example` created. `.gitignore` adds `!.env.example` and `dist/`.
- [x] Runtime DB connection verified (database `portfolio`, currently empty)
- [ ] **Confirm the previously exposed Atlas password was rotated** (the client/owner must do this)

## Phase 1: Authentication

- [x] User model: trimmed name, unique/lowercase email with format check, `select: false` password with
      12-char / 72-byte validation, bcrypt cost 12, `tokenVersion`. Removed `role`: one admin, no RBAC.
- [x] `backend/src/scripts/seedAdmin.js`: creates only if no user exists. Credentials come from env vars for
      one run, nothing is printed, and the connection closes. `--reset-password` revokes sessions.
- [x] `POST /api/auth/login` (rate limited), `POST /logout`, `GET /me`, `PATCH /account`, `PATCH /password`
- [x] `protect` middleware (cookie → JWT → user → tokenVersion)
- [x] Logout revokes **all** sessions (by incrementing `tokenVersion`). A password change re-issues the
      current session's cookie and revokes the others.
- [x] Admin login page (`/admin/login`) and protected `AdminLayout`
- [x] Tested: 54 API checks against a throwaway Atlas DB, all passing
- [ ] **Seed the real administrator** (see the command in CLAUDE.md; to be run by you)
- [ ] Admin Settings page (account + password UI). The APIs exist; the UI is not built.

## Phase 2: Public frontend and hero

- [x] Hero: portrait inside the frame, monogram fallback, optional video, responsive
- [x] Fixed: unclosed `@media(max-width:420px)` in `App.css`, and a nested `<main>`
- [x] Header extracted into a shared `Navbar` (Home / Projects / Connect), used by the hero and inner pages
- [x] Global `h1` rule scoped to `.hero h1`, and `--gold` moved to `:root`
- [ ] Empty `.visual-caption` div (kept for the refinement pass); "Discover more" targets the hero footer
- [ ] Favicon (the link gives a 404), page title ("frontend"), meta/OG tags
- [ ] Approved client copy and media; a higher-resolution portrait (the current one is 502×450)
- [ ] Client feedback

## Phase 3: Projects

- [x] Model `project.model.js`:
      - title, slug (auto-generated from the title if empty, unique), summary ≤300, description (plain text,
        paragraphs split on blank lines), role, date
      - coverImage (URL or `/path`) and link (`http(s)` only, which blocks `javascript:`)
      - featured, published (defaults to draft), order
- [x] APIs: `GET /api/projects[?featured=true]`, `GET /api/projects/:slug` (published only),
      `GET /api/admin/projects`, `POST /api/projects`, `PATCH` and `DELETE /api/projects/:id` (protected)
- [x] Sorting: `order` ascending, then `date` newest, then `createdAt` newest
- [x] Public: a featured section on the homepage (hidden when empty), `/projects` and `/projects/:slug`
- [x] Admin `/admin/projects`:
      - list with Draft/Published and Featured badges
      - create/edit form with a live preview of unsaved changes
      - publish/unpublish toggle, and delete with confirmation
- [x] Tested in headless Chrome at desktop and 390px widths: 23 end-to-end checks passing
- [ ] Image uploads: blocked on the media storage decision. For now, paste a URL or a `/public` path.
- [ ] Real project content from the client

## Phase 4: Blogs (next)

- [ ] Finalize the blog schema (`blogs.model.js` is still the preliminary version): status, a `publishedAt`
      used for sorting (not `updatedAt`), slug, excerpt, cover image
- [ ] Choose a rich-text editor and a sanitization approach (to prevent stored XSS). Needs discussion because
      it likely means adding dependencies.
- [ ] APIs, admin management, public `/blog` and `/blog/:slug`, image uploads

## Phase 5 and 6

Additional sections (to be discussed), then production: Nginx + HTTPS, Express serving the React build,
`trust proxy`, security headers, request limits, backups, SEO/sitemap, and performance and accessibility passes.

## Known gaps and notes

- Admin table scrolls horizontally on phones. Acceptable for an admin, revisit in the refinement pass.
- Login rate limiting is in memory, so it resets on restart. Fine for a single instance.
- `blogs.model.js` still uses `new mongoose.model`. It will be cleaned up when blogs are implemented.
- Dead CSS: `.frame-label` and `.frame-bottom` (refinement pass).
