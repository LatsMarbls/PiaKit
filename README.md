# LatsMarbls PiaKit

PiaKit is a production-oriented admin starter kit built with **Next.js 15**, **React 19**, **shadcn/Radix**, **Tailwind CSS v4**, **Cloudflare Workers**, **D1**, **R2**, **Drizzle**, and **Better Auth**.

It provides the reusable parts of an admin product — authentication, a console shell, profile and security settings, role-based access control, permissions, audit logs, invitations, responsive tables, preferences, MFA, and an installable component registry — without introducing a second backend platform.

**Live:** <https://latsmarbls.latrellmarable00.workers.dev>  
**Repository:** <https://github.com/LatsMarbls/PiaKit>

---

## What PiaKit is

PiaKit is both:

1. **An application starter** — clone it and you have a working Cloudflare-hosted admin console with real auth and RBAC.
2. **A component source** — shell, auth, profile, security, tables, templates, and dialogs are available through the shadcn registry in `public/r`.

It deliberately stays inside one runtime: everything runs on Cloudflare Workers with D1 and R2. There is no MySQL, Prisma, ZenStack, Casbin, or external application server.

---

## Infrastructure

| Concern | Choice |
| --- | --- |
| Runtime | Cloudflare Workers via OpenNext |
| Framework | Next.js 15 App Router, pinned |
| UI | React 19, Tailwind CSS v4, shadcn/Radix, Lucide, Geist |
| Database | Cloudflare D1 |
| ORM | Drizzle ORM |
| Auth | Better Auth — email/password, sessions, TOTP 2FA, password reset |
| Authorization | Custom RBAC in `src/access-control` |
| Files | Cloudflare R2 |
| Email | Resend; development logs emails to the server console |
| Tests | Playwright |
| Registry | Static JSON generated into `public/r` |

Next 15 is intentional. OpenNext’s Workers adapter is the supported deployment path, and Next 16-only configuration is not used.

---

## Features

### Authentication

- Email/password sign-in with public sign-up disabled
- MFA sign-in branch and TOTP verification
- Forgot-password request, email link, and token reset
- Invite acceptance with hashed single-use tokens
- Session listing and revocation
- Logout

### Access control

- One role per admin
- Locked `super_admin` role that cannot be edited, archived, or deleted
- Permission catalog as the single editable source
- Role create, edit, archive, and assignment
- Last-Super-Admin protection
- Server-authoritative permission checks
- Audit entries for role, admin, and preference changes

### Console

- Admins index with search, filters, sorting, pagination, invitations, archive/restore, reset links, and role assignment
- Admin show and edit pages
- Roles index, show, create, and edit
- Permissions list and matrix with CSV export
- Activity logs with module, actor, event, and created date
- Command search with `Cmd/Ctrl + P`
- Notifications backed by audit logs
- Profile, phone formatting, avatar upload/removal, password change, MFA, and sessions
- Theme and accent preferences persisted per admin

### Design system

- 1440px design measurements preserved
- Fluid expansion above 1600px
- Shared tabs, search inputs, panels, tables, avatars, buttons, and dialogs
- Light, dark, slate, and zinc themes
- Accent tokens that drive primary actions, active navigation, focus rings, and selection

---

## Routes

### Auth

| Route | Purpose |
| --- | --- |
| `/login` | Sign in |
| `/login/mfa` | TOTP verification |
| `/forgot` | Request reset link |
| `/forgot/verify` | Check inbox / resend |
| `/forgot/reset` | Set new password with token |
| `/invite/[token]` | Accept invitation |

### Console

| Route | Purpose |
| --- | --- |
| `/admins` | Admin list and activity |
| `/admins/[id]` | Admin detail |
| `/admins/[id]/edit` | Edit admin |
| `/roles` | Roles and role activity |
| `/roles/[id]` | Role detail |
| `/roles/[id]/edit` | Edit role permissions |
| `/roles/new` | Create role |
| `/permissions` | Permission list |
| `/permissions/matrix` | Permission matrix |
| `/activity` | Audit log |
| `/profile` | Current admin profile |
| `/profile/edit` | Edit current profile |
| `/profile/password` | Change password |
| `/settings` | Theme and accent preferences |
| `/kit` | Component reference |

### API

| Route | Purpose |
| --- | --- |
| `/api/auth/*` | Better Auth handler |
| `/api/me` | Resolved principal and permissions |
| `/api/avatar/[key]` | R2 avatar read |
| `/api/notifications` | Recent audit events |

---

## Quick start

Prerequisites: Node 22+, npm, and a Cloudflare account for deployment.

```bash
npm install
npm run db:migrate:local
npm run db:seed:local
npm run dev -- --port 4400
```

Seed credentials:

```text
dev@latsmarbls.com / password
```

Change the password before using a real deployment.

`.dev.vars` is local-only and must contain:

```text
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:4400
RESEND_API_KEY=...        # optional locally
RESEND_FROM=...           # optional locally
```

Without a Resend key, email content is logged to the server console.

---

## Scripts

```bash
npm run dev               # Next dev with Cloudflare bindings
npm run build             # Next production build
npm run preview           # OpenNext build + local Worker preview
npm run deploy            # OpenNext build + Cloudflare deploy
npm run typecheck         # TypeScript
npm run lint              # ESLint
npm run test:e2e          # Playwright

npm run db:generate       # Generate Drizzle migration
npm run db:migrate:local  # Apply local D1 migrations
npm run db:seed:build     # Regenerate drizzle/seed.sql
npm run db:seed:local     # Seed local D1
npm run db:migrate:remote # Apply remote D1 migrations
npm run db:seed:remote    # Seed remote D1

npm run registry:build    # Generate public/r/*.json
```

---

## Documentation

- [Architecture](docs/architecture.md)
- [Backend standards](docs/backend-standards.md)
- [Frontend standards](docs/frontend-standards.md)
- [Design system](docs/design-system.md)
- [Development and deployment](docs/development.md)
- [Design analysis](analysis/README.md)
- [Starter screenshots](docs/screenshots/starter)

---

## Deployment

The Worker is configured in `wrangler.jsonc` with the Cloudflare account, D1 database, R2 bucket, and production auth URL.

```bash
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESEND_FROM

npm run deploy
npm run db:migrate:remote
npm run db:seed:remote
```

Production email requires a verified Resend sending domain. If the Resend secrets are absent, invite and reset emails are only logged by the server.

---

## Project principles

- **Cloudflare only.** No external application runtime or database.
- **Server is authoritative.** UI permission checks are cosmetic; actions and pages must enforce access.
- **One permission catalog.** `src/access-control/catalog.ts` is the only place to add permissions.
- **One role per admin.** Role stacking is intentionally out of scope.
- **Shared contracts live in `src/types`.**
- **No comments inside functions.** Explain intent through names, structure, and docs.
- **Reuse components.** Similar screens use the same primitive rather than one-off markup.
- **Server state stays on the server.** Client components are used for interaction only.
- **The design is a system.** At 1440px the layout matches the reference; above 1600px tables and content expand deliberately.

---

## Current gaps

- The e2e suite uses only the seeded Super Admin, so Viewer 403 and last-Super-Admin flows are enforced but not browser-tested.
- Resend secrets must be configured on the Worker for production invite and reset delivery.
- Role archiving is soft-delete; archived roles are hidden from the list and matrix and are not restorable from the UI.
