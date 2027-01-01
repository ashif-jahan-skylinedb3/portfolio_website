# PROGRESS.md

Last updated **2027-01-02**. Auth and projects were committed in `54b673d` and `ecaf1a1` (not yet pushed).
Image uploads and the Settings page are **uncommitted**.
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
- [x] Admin Settings page (`/admin/settings`): update name and email, change password (with a confirmation field)
- [x] The login page redirects to the admin when already signed in

## Phase 2: Public frontend and hero

- [x] Hero: portrait inside the frame, monogram fallback, optional video, responsive
- [x] Fixed: unclosed `@media(max-width:420px)` in `App.css`, and a nested `<main>`
- [x] Header extracted into a shared `Navbar` (Home / Projects / Connect), used by the hero and inner pages
- [x] Global `h1` rule scoped to `.hero h1`, and `--gold` moved to `:root`
- [ ] Empty `.visual-caption` div (kept for the refinement pass)
- [x] Favicon (AJ. monogram: SVG, 32px PNG, Apple touch icon) and homepage tab title
- [ ] Meta description and OG tags for link previews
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
- [x] Image uploads (decision: **VPS storage + sharp**):
      - `POST /api/uploads` (protected), with a raw image body up to 10 MB
      - sharp checks the real format (JPEG/PNG/WebP only; SVG is rejected), rotates by EXIF orientation,
        fits within 2000px, re-encodes as WebP and strips metadata
      - saved as `uploads/<uuid>.webp` and served at `/uploads` with immutable caching
      - the old cover is deleted when replaced or when its project is deleted, unless another project uses it
- [x] Tests: 68 API checks and 31 headless-Chrome end-to-end checks passing
      (desktop and 390px, including upload and Settings)
- [x] Frontend finish:
      - cards without a cover show a framed monogram (hero style, gold corners); covers share the same frame
      - loading states, and per-page `<title>` plus a meta description on project pages (React 19 native)
      - scroll resets to the top on route change
- [ ] Real project content from the client
- [ ] Later (performance): a smaller card-size image variant. Cards currently load the 2000px cover.

## Phase 4: Blogs

- [x] Decisions: **TipTap** editor (lazy-loaded admin chunk), **sanitize-html** on the server, no category or tags
- [x] Schema: title, slug, excerpt, body (sanitized HTML), coverImage, author (from session), published,
      publishedAt (set on first publish, editable, never moved by edits)
- [x] APIs: `GET /api/blogs[?limit=n]`, `GET /api/blogs/:slug` (published only, author name only),
      `GET /api/admin/blogs`, `POST /api/blogs`, `PATCH` and `DELETE /api/blogs/:id`
- [x] Inline and cover images use `/api/uploads`. Images removed from an article are deleted unless another article
      or project uses them.
- [x] Admin `/admin/blogs`: TipTap toolbar (headings, bold, italic, underline, lists, quote, link, image with alt
      text, undo/redo), preview, drafts, publish/unpublish, publication date
- [x] Public: `/blog` editorial list and `/blog/:slug` article page
- [x] Homepage: Projects (featured, or the latest 3 until some are featured) and Articles (latest 3). Both are always
      shown, with "coming soon" text when empty. Hero "Discover more" scrolls to projects.
- [x] Catch-all "Page not found" route
- [x] Site footer on public pages (brand, title, links, LinkedIn, © year, discreet "Admin login" link)
- [x] `npm run seed:demo`: sample content for development (removable with `-- --remove`)
- [x] Tests: 89 API, 49 browser end-to-end (editor, articles, homepage) and 7 demo-seed checks, all passing

## Restyle: black and gold (2027-01-02)

- [x] Black and gold theme for the public site and the admin (the light editorial pass was replaced the same day)
- [x] Fonts: Playfair Display (headings) and Inter (text), self-hosted Latin subsets with their OFL licences
- [x] Decorative hairlines removed (eyebrow dashes, dividers, portrait offset frame); cards, highlights, article
      rows, covers and the portrait use soft shadows with a faint gold edge instead
- [x] Buttons: gold gradient with a light sweep and lift; outline button fills with gold; arrows nudge on hover
- [x] Motion: staggered hero entrance, portrait settle and gold glow, shimmering gold surname, nav underline,
      scroll-reveal for sections and cards (CSS scroll timelines), card hover lift; reduced motion respected
- [x] Text sizes raised to a consistent scale (UI text at least 13px, body 17–18px)
- [x] Homepage **Profile** section (`About.jsx`, frontend-only like the hero). MBA and Owner & CEO, SkylineDB3
      are real. The biography, years and sector are **[placeholders]** awaiting approved copy.
- [x] Favicon, theme colour and `seed:demo` sample images updated to black and gold
- [x] Admin: CMS-style sidebar menu (Content / Account / Website groups with icons, active item highlight,
      account card with avatar and Log out); on phones a top bar with a Menu button opens it as a drawer
      (closes on navigation, backdrop click or Escape)

## Hero portrait from the admin (2027-01-02)

- [x] Decision: the hero portrait becomes editable (reverses "hero is frontend-only" for the photo only), stored in
      a single `site` document
- [x] API: `GET /api/site` (public), `PATCH /api/site` (protected, allowlisted, https or /uploads only)
- [x] Admin → Homepage: upload / paste URL / remove, large preview at the hero's proportions, Save and Discard
- [x] Hero loads the portrait from the API and falls back to the built-in photo
- [x] Upload cleanup keeps files still used as the hero image
- [x] Tests: 100 API checks and 67 browser checks passing

## Phase 5 and 6

Additional sections (to be discussed), then production: Nginx + HTTPS, Express serving the React build,
`trust proxy`, security headers, request limits, backups, SEO/sitemap, and performance and accessibility passes.

## Known gaps and notes

- Admin table scrolls horizontally on phones. Acceptable for an admin, revisit in the refinement pass.
- Login rate limiting is in memory, so it resets on restart. Fine for a single instance.
- `blogs.model.js` still uses `new mongoose.model`. It will be cleaned up when blogs are implemented.
- Uploads that are never saved, because the form was cancelled after uploading, stay on disk as orphans. A
  cleanup script (files not referenced by any project or blog) can be added with blogs.
- Production: Nginx should serve `/uploads` directly, and the `uploads/` folder must be included in VPS
  backups alongside MongoDB.
