# Portfolio website and owner dashboard

The public portfolio reads projects, skills, and experience from PostgreSQL through
the public content API. The protected `/admin` dashboard manages that content,
contact messages, anonymous visit summaries, and public website settings. Use
`/admin/settings` to update the public owner name, profile images, background,
homepage heading, and the homepage View Resume button. Upload a replacement CV
as a PDF up to 10 MB from the same settings page; it is stored in PostgreSQL and
served on the public CV page. Disabling the button keeps it visible but prevents
clicks; the CV page remains available by direct URL. Login credentials and OAuth
account data are not editable from this page.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure `DATABASE_URL`,
   `DATABASE_URL_UNPOOLED`, `ADMIN_EMAIL`, `AUTH_SECRET`, and the provider
   settings you plan to use. For Neon, use the pooled connection for
   `DATABASE_URL` and the direct connection for `DATABASE_URL_UNPOOLED`. Never
   commit `.env`.
   To enable image uploads in the admin content manager and website settings, configure
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
   Get these values from the Cloudinary console, add them to the project root
   `.env`, and restart the development server. These credentials are server-only;
   never use a `NEXT_PUBLIC_` prefix or commit the values.
   Generate an Auth.js secret with:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

3. Apply the checked-in migrations to your PostgreSQL database:

   ```bash
   npm run db:migrate:deploy
   ```

   The latest migration is additive and preserves existing portfolio rows. Review
   the database's migration status and take a backup before applying it to a
   database containing important data. Do not use `migrate reset` or force-reset
   commands on a database with data you need.

4. Insert the initial portfolio content. The seed uses stable IDs and skips
   existing rows, so it does not overwrite later admin edits:

   ```bash
   npm run db:seed
   ```

5. Start the website:

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` for the public site and
   `http://localhost:3000/admin` for the owner dashboard.

Run `npm run db:generate` after schema changes. For new local schema changes,
create a migration with `npm run db:migrate -- --name describe_the_change`.

## Owner-only authentication

Auth.js supports Google OAuth, Facebook OAuth, and email magic links through
Resend. Public registration is disabled. Every successful sign-in must match
`ADMIN_EMAIL`; Google sign-in also requires Google's verified-email claim.

Configure these server environment variables:

- `ADMIN_EMAIL`: the one email allowed into the dashboard.
- `AUTH_SECRET`: a private random secret.
- `AUTH_URL`: canonical dashboard/API origin.
- `AUTH_TRUST_HOST=true`: required behind Render's proxy.
- `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
- `AUTH_FACEBOOK_ID`, `AUTH_FACEBOOK_SECRET`, and `AUTH_FACEBOOK_ADMIN_ID`
  (the Facebook user ID belonging to the owner).
- `AUTH_RESEND_KEY` and `AUTH_EMAIL_FROM`; the sender must be verified by Resend.

Register these OAuth callback URLs with Google and Facebook:

- `https://YOUR_ADMIN_HOST/api/auth/callback/google`
- `https://YOUR_ADMIN_HOST/api/auth/callback/facebook`
- For local Google testing: `http://localhost:3000/api/auth/callback/google`
- For local Facebook testing: `http://localhost:3000/api/auth/callback/facebook`

The email sign-in link is sent only to `ADMIN_EMAIL`. Configure the sender domain
with Resend before using email recovery. For Facebook, `AUTH_FACEBOOK_ID` is the
Meta app ID; `AUTH_FACEBOOK_ADMIN_ID` must be the owner's app-scoped Facebook
profile ID (from `/me?fields=id`), not the app ID. Facebook sign-in checks that
owner ID and requests only `public_profile`. It assigns `ADMIN_EMAIL` only after
that ID matches, so it does not need Facebook's `email` permission and another
Facebook account cannot link itself by claiming the owner's email address.

## APIs

Public routes:

- `GET /api/public/content` — projects, skills, and experience.
- `GET /api/public/site-settings` — public display name, images, background, and homepage header.
- `POST /api/public/visits` — records page path, referring origin, and timestamp;
  it does not store IP addresses or visitor identity.
- `POST /api/public/contact` — validates and saves contact form submissions.

Owner-authenticated routes:

- `GET /api/admin/overview`
- `GET|PUT /api/admin/site-settings` — edit public display and website appearance settings.
- `POST /api/admin/uploads` — upload a JPEG, PNG, WebP, AVIF, or GIF image
  (maximum 5 MB) to Cloudinary and return its HTTPS URL.
- `GET|POST /api/admin/projects`, `/api/admin/skills`, `/api/admin/experience`
- `PUT|DELETE /api/admin/{projects|skills|experience}/:id`
- `GET /api/admin/visits` and `GET /api/admin/messages`
- `PUT|DELETE /api/admin/messages/:id`

## Separate public-site and admin/API hosting

`render.yaml` defines the Node web service for the dashboard and API. In Render,
provide the values marked `sync: false`, then set:

- `AUTH_URL` to the Render service's canonical HTTPS URL.
- `PUBLIC_SITE_ORIGIN` to the exact public-site origin (or a comma-separated
  list of allowed origins).
- `CONTENT_API_URL` and `NEXT_PUBLIC_API_URL` to the API service base URL.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
  to enable image uploads from the admin dashboard.
- OAuth callback URLs to the Render service URL above.

On the public site's hosting platform, set `CONTENT_API_URL` and
`NEXT_PUBLIC_API_URL` to the Render API URL. Keep both database URLs server-side
and available at build time for Prisma Client generation and migrations; never
expose them with a `NEXT_PUBLIC_` prefix. Do not configure `ADMIN_EMAIL` on the public-site
deployment if dashboard access should exist only on Render.

Apply migrations and seed the database before routing public traffic to the new
API. This repository does not run production migrations automatically during a
Render deploy; use `npm run db:migrate:deploy` after reviewing the target
database, then run `npm run db:seed` once to add the starter portfolio records.
