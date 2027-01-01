# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository.

## What this is

An executive portfolio website with a lightweight admin CMS for Ashif Jahan, MBA (Owner & CEO, SkylineDB3).
It's a standalone app, not part of the SkylineDB3 CRM. There is one administrator and no public registration.

| Part | Stack | Location |
|---|---|---|
| Frontend | React 19, Vite 8, React Router 8 (`react-router` package), plain CSS, native `fetch`, TipTap 3 (admin editor, lazy-loaded), Oxlint | `frontend/` (own `package.json`) |
| Backend | Node 24, Express 5, Mongoose 9, bcrypt, jsonwebtoken (HTTP-only cookie auth), sharp (images), sanitize-html (article HTML), dotenv, nodemon | `backend/` (deps in the **root** `package.json`) |

Both use ES modules. It's JavaScript only, with no TypeScript. The development database is MongoDB Atlas.
Production will use MongoDB on the existing VPS. **Don't install or run MongoDB locally.**

## Development philosophy (from the project handoff; follow strictly)

- Minimum complexity, maximum maintainability. Don't overengineer a single-admin app.
- Use direct Mongoose operations in controllers. No service or repository layers, no unnecessary helpers.
- Prefer native JS and early returns. Don't add dependencies without a genuine need; check `package.json` first.
- Never trade security, validation or error handling for fewer lines.
- Build one feature at a time. Explain decisions first, give exact file paths, and stop before unrelated features.
- Don't rewrite valid code for style. Label review findings as bug, security, performance or style.
- **Never commit or push without explicit permission.** Ask before changing the architecture.
- Create files only when implementing their functionality.
- Avoid without discussion: TypeScript, Redux, Zustand, Axios, TanStack Query, UI libraries, Next.js,
  Docker, RBAC, a separate admin app, extra collections (categories, tags, media, settings and similar).
- The hero **text** is frontend-only. Only the hero **portrait** is managed (decided 2027-01-02), via one `site`
  document (see Site settings below). Don't add more collections for hero content without discussion.
- Media storage is decided: **files on the VPS**, processed with `sharp` (see Uploads below). No Cloudinary,
  no multer.

## Layout

```
.                              root package.json = BACKEND deps + scripts; .env lives here
├── backend/
│   ├── server.js              loads dotenv, connects DB, then listens (don't refactor)
│   └── src/
│       ├── app.js             json middleware, route mounting, /api 404, error handler
│       ├── db/db.js           connectDB(); no try/catch by design (server.js handles it)
│       ├── model/             <entity>.model.js, default export (user, project, blogs, site)
│       ├── controller/        <entity>.controller.js, named exports
│       ├── route/             <entity>.route.js, default export Router
│       ├── middleware/        auth.middleware.js (protect, loginLimiter)
│       ├── (root) uploads/    processed images, git-ignored, served at /uploads
│       └── scripts/           seedAdmin.js
└── frontend/src/
    ├── main.jsx               StrictMode + BrowserRouter
    ├── App.jsx                all routes; imports App.css
    ├── api.js                 fetch wrapper: JSON body, throws Error with .status
    ├── index.css              @font-face, theme tokens (--paper, --ink, --gold, --shadow...), reset
    ├── App.css                all component styles, grouped by /* Section */ comments
    ├── format.js              formatDate (en-GB, UTC)
    ├── components/            Navbar, HeroSection, About, Projects, Blogs, Footer (public pages only), ImageField,
    │                          RichTextEditor (TipTap)
    ├── pages/                 HomePage, ProjectsPage, ProjectDetails (+ ProjectView), BlogPage, BlogDetails (+ BlogView),
    │                          NotFoundPage, admin/ (Login, ManageHomepage, ManageProjects, ManageBlogs (lazy), Settings)
    └── layouts/               AdminLayout (auth guard via /api/auth/me; CMS sidebar menu, a drawer under 900px)
```

Keep the backend folder names **singular** (`model`, `controller`, `route`, `middleware`) and keep `db/`
(not `config/`).

## Commands

From the repo root (backend):
- `npm run dev`: nodemon server on `PORT` (6969)
- `npm start`
- `npm run seed:admin`: create the single admin (refuses if one exists)
- `npm run seed:admin -- --reset-password`: reset the password and revoke all sessions (server shell access only)
- `npm run seed:demo`: **development only**. Replaces sample projects and articles (slugs `sample-*`, with generated
  images). Needs the admin to exist first. `npm run seed:demo -- --remove` deletes all of it.

Admin credentials are passed as environment variables for one run and never stored in `.env`:
```sh
read -r -p "Name: " ADMIN_NAME; read -r -p "Email: " ADMIN_EMAIL; read -rs -p "Password: " ADMIN_PASSWORD; echo
export ADMIN_NAME ADMIN_EMAIL ADMIN_PASSWORD; npm run seed:admin; unset ADMIN_NAME ADMIN_EMAIL ADMIN_PASSWORD
```

From `frontend/`:
- `npm run dev`: Vite, proxying `/api` and `/uploads` to `localhost:6969`
- `npm run lint`
- `npm run build`

## Environment (root `.env`; see `.env.example`)

`PORT`, `DATABASE_CONNECTION_STRING` (keep this name), `NODE_ENV`, `JWT_SECRET` (48 random bytes).
- Plain `KEY=value`: no quotes, **no trailing semicolons**. A semicolon once became part of the DB name.
- Never print, log or commit values. Refer to keys by name only.
- `server.js` runs `dotenv.config()` *after* its imports are evaluated, so read `process.env` inside functions,
  never at module top level. Scripts run standalone and use `import "dotenv/config"`.
- The frontend must **not** read the root `.env`. Vite's `loadEnv` picks up `NODE_ENV=development` from it and
  ships React's development build. That's why the proxy port is hardcoded in `vite.config.js`.

## Auth design (implemented)

- The JWT (`{ sub, v: tokenVersion }`, HS256, 1 day) is stored in an `httpOnly`, `SameSite=Strict` cookie,
  which is `secure` when `NODE_ENV=production`. Never use localStorage.
- `protect` reads the cookie, verifies the JWT, loads the user and compares `tokenVersion`. Incrementing
  `tokenVersion` revokes all sessions. That happens on logout, password change and password reset.
- CSRF: `SameSite=Strict`, with the frontend and API on the same origin (Vite proxy in dev, Express or Nginx in prod).
- `loginLimiter`: in-memory, 10 attempts per IP per 15 minutes. Behind Nginx, set `app.set("trust proxy", 1)`.
- Passwords must be 12+ characters and ≤72 bytes (bcrypt's limit). Hashing happens in the `pre("save")` hook.
  Always change a password with `user.save()`, never with query updates.
- Admin routes are guarded on the server. The `AdminLayout` redirect is only for UX.

## Uploads

- `POST /api/uploads` (protected) takes a raw image body (`Content-Type: image/*`, at most 10 MB via `express.raw`)
  and returns `{ url }`. `api()` sends a `File` or `Blob` body as-is.
- sharp validates the real format (jpeg/png/webp), then rotates, fits within 2000px, converts to WebP and
  strips metadata. Files are saved as `uploads/<uuid>.webp`.
- Cleanup: `removeUpload(url)` only acts on `/uploads/...` and uses `path.basename`, so it can't traverse.
  Callers check that no document still references the file first (`removeUnusedCover` in the project controller).
  Blogs must do the same.

## Blog

- `blogs.model.js` cleans `body` with sanitize-html in a **schema setter**, so every write path is cleaned.
  - allowed tags: p, h2, h3, strong, em, u, s, a, ul, ol, li, blockquote, code, pre, hr, br, img
  - links: http, https or mailto, always `target="_blank" rel="noopener noreferrer"`
  - images: `https://` or `/uploads/` only
  - anything else (scripts, event handlers, styles, iframes, svg) is removed
- The public page renders the stored HTML with `dangerouslySetInnerHTML`. That is only safe because of the setter:
  never bypass it (e.g. with `updateOne` on `body`).
- `publishedAt` is set on first publish and never moved by edits. It's editable for imported articles. The public
  list sorts by it.
- `ManageBlogs` is loaded with `React.lazy`, so TipTap (~130 kB gz) stays out of the public bundle (about 87 kB gz).

## Site settings

- `site.model.js` is a **single document** (`Site.findOne()`, created on first save) with `heroImage`
  (`https://` or `/uploads/`, empty = use the built-in `/portrait_image.jpeg`).
- `GET /api/site` (public) returns `{ heroImage }` only; `PATCH /api/site` (protected) allowlists `heroImage`.
- Admin: `/admin/homepage` (ManageHomepage). `HeroSection` exports `defaultPortrait` and falls back to it when
  nothing is set or the request fails.
- `removeUnusedUploads` also checks `Site.heroImage`, so a file shared with a project or article is never deleted
  while it is the hero image.

## API conventions

- Responses are plain objects or arrays, no wrappers. Errors are `{ message }`.
- Public GET endpoints return **published** content only. Admin lists (`/api/admin/...`) include drafts.
- Mutations require `protect`. Allowlist editable fields (`pickEditable`). Check ids with `mongoose.isValidObjectId`.
- Controllers have no try/catch: Express 5 forwards async errors to the handler in `app.js`, which maps
  `ValidationError` to 400, duplicate keys to 409, body-parser errors to 4xx, and anything else to a generic 500.

## Frontend conventions

- Components are **named** exports; `App` is the only default export. Use `react-router`, not `react-router-dom`.
- Data fetching uses `api()` in `useEffect` with an `AbortController` cleanup. No data libraries.
- Static assets are referenced from `frontend/public/` by root path (`/file.jpg`).
- Design language: **black and gold**, shared by the public site and the admin. Near-black `--paper`, warm
  white `--ink`, gold `--gold` / `--gold-gradient`. Headings in **Playfair Display**, body and UI in **Inter**
  (self-hosted Latin subsets in `frontend/public/fonts/`, OFL licences alongside; don't add a font CDN).
  Cards (`--surface`) use `--shadow` / `--shadow-hover` instead of divider lines; avoid decorative hairlines.
  Shared: `.eyebrow`, `.primary` (gold gradient, light sweep), `.secondary` (outline that fills gold),
  `.section-head`, `.gold-text`. Sections use `padding-inline: var(--inline)` for full-width bands.
- Colours always come from the tokens in `index.css`.
- Motion: hero and detail pages animate in on load; `.section-head`, `.about-grid`, highlight cards,
  project cards and article rows rise in with CSS scroll timelines (`@supports (animation-timeline: view())`,
  so unsupported browsers simply show them). Load/scroll animations use the `translate` property so hover
  `transform`s still work. The global reduced-motion rule turns all of it off.
- Style `h1` per section (`.hero h1`, `.section-head h1`...), never globally. CSS is written readable.
- Accessibility: one `<main>` per page, decorative elements `aria-hidden`, reduced-motion handling kept.
  The client's name, title and portrait are real. Don't invent copy; use marked placeholders.

## Verify before claiming done

- frontend: `npm run lint` and `npm run build` are clean (about 270 kB of JS; a jump means React dev mode
  or a heavy import).
- backend: `node --check` on changed files. Exercise endpoints against a **throwaway** database
  (a different db name on the same Atlas URI), never the real `portfolio` database.
- The developer usually has their own servers on **5173 and 6969**. Test stacks must use other ports
  (e.g. backend 7969, Vite 5199 with a proxy override), or they will talk to the real database.
- CSS `{` and `}` stay balanced.
- Update `PROGRESS.md` when a milestone is finished.
