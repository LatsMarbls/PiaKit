# LatsMarbls — React + shadcn starter kit

An admin starter kit derived from `Boilerplates v1.fig`, rebuilt to run entirely on Cloudflare.
It ships two things:

1. **A starter kit** — clone it and you have the auth screens, console shell, profile/security flows,
   roles, permissions and a working RBAC backend.
2. **A component registry** — the same shell, auth blocks, security panels and page templates install
   into an existing project with `npx shadcn add`, so the code becomes part of that project.

The design analysis lives in [`analysis/`](analysis/README.md). Screen-by-screen screenshots are in
[`docs/screenshots/starter/`](docs/screenshots/starter).

## Stack

| Concern | Choice |
| --- | --- |
| Hosting | Cloudflare Workers (OpenNext) + static assets |
| Framework | Next.js 15 (App Router, pinned) |
| UI | Tailwind CSS v4, shadcn (radix-nova), Lucide, Geist |
| Database | Cloudflare D1 (SQLite) |
| ORM | Drizzle |
| Auth | Better Auth (sessions, email/password, TOTP 2FA, reset) |
| Authorization | Custom RBAC tables + `can()` / `requirePermission()` |
| Files | Cloudflare R2 (avatars) |
| Email | Resend (console transport in development) |
| Registry | `/r/*.json` served by the same Worker |

> Next 16 is deliberately not used. OpenNext’s Cloudflare adapter is the supported deployment path,
> and pinning Next 15 keeps the starter deployable on Workers. The Next 16-only configuration
> (`cacheComponents`, `partialPrefetching`, `instant`) has been removed.

## Architecture

```
Browser
  │
  ▼
Cloudflare Worker  (OpenNext: .open-next/worker.js)
  ├─ static assets
  ├─ Next.js 15 App Router
  │    ├─ (auth)  login · MFA · forgot · invite
  │    ├─ (console) admins · roles · permissions · profile · settings
  │    ├─ /api/auth/*        Better Auth handler
  │    └─ /api/me            session + resolved permissions (debug)
  │
  ├─ Better Auth  ── sessions · email/password · TOTP 2FA · reset
  │      │
  │      ▼
  ├─ Drizzle ORM  ── D1 binding (DB)
  │      ├─ admin / session / account / verification / two_factor   (Better Auth)
  │      ├─ roles / permissions / role_permissions
  │      ├─ invitations
  │      └─ audit_logs
  │
  ├─ RBAC guard  ── getPrincipal() → can() → requirePermission()
  │
  ├─ R2 binding (AVATARS)  ── /api/avatar/[key]
  └─ Resend API            ── invite · reset · OTP email
```

Request flow for a protected action:

1. Better Auth resolves the session cookie.
2. `getPrincipal()` loads the admin's single role and its permission keys.
3. `requirePermission("roles.edit")` throws `ForbiddenError` if absent.
4. The action writes through Drizzle, then appends an `audit_logs` row.

UI checks (`<Can>`, hidden buttons) are cosmetic; the server guard is authoritative.

## Access control

The RBAC layer is intentionally small and adjustable. Everything lives in `src/access-control/`:

```
catalog.ts     modules + permissions (the only place you edit to add access)
roles.ts       system role seeds and the locked Super Admin
principal.ts   Better Auth session -> { role, permissions, isSuperAdmin }
can.ts         can(), requirePermission(), ForbiddenError
guards.ts      assertRoleEditable(), assertNotLastSuperAdmin()
service.ts     role CRUD, assignment, audit

scripts/build-seed.ts  catalog + roles -> drizzle/seed.sql
```

### Adding a permission

Add one entry to `catalog.ts`:

```ts
Members: {
  "members.view": "See admins and their details",
  "members.export": "Export the member list",   // new
}
```

Then rebuild the seed and apply it:

```bash
npm run db:seed:build
npm run db:seed:local
```

The permission appears in the permission list, the role editor, the matrix and the filter counts
because those screens derive their structure from the catalog. `requirePermission("members.export")`
is type-checked. No screen hardcodes a permission.

### Adding a module

Add a key to `catalog.ts` (e.g. `Webhooks`) and its permissions. Nothing else changes.

### Adding a default role

Add an entry to `systemRoles` in `roles.ts` with `locked: false`. It is inserted on first seed and
can then be edited in the console. `locked: true` roles are system roles and cannot be edited or
deleted.

### Super Admin invariants

- `super_admin` is seeded with `is_system = 1`, `is_locked = 1`.
- It resolves to **all** permissions at runtime (`permissions: "*"`), so new permissions are included
  automatically.
- Update/delete is rejected in the service (`assertRoleEditable`) and the UI never offers the action.
- The last Super Admin cannot be demoted or removed (`assertNotLastSuperAdmin`).
- The permission catalog is code-defined and immutable at runtime.
- Role deletion is blocked while members are assigned by default; pass `unassignMembers` to opt into
  the Figma behaviour where members fall back to no role.

### One role per user

`admin.role_id` is a single nullable foreign key. The design copy mentions a “role stack”; if that is
needed later, only `principal.ts` changes (union over a `user_roles` table). The screens and guards
stay the same.

> The admin table is named `admin`, not `user`. Better Auth still uses its `user` model; the Drizzle
> schema maps it to the physical table `admin`.

## Screens

### Auth

| Screen | Route |
| --- | --- |
| Login — split | `/login` |
| Login — MFA code | `/login/mfa` |
| Forgot — send email | `/forgot` |
| Forgot — verify code | `/forgot/verify` |
| Forgot — set new password | `/forgot/reset` |
| Accept invite — set password | `/invite/[token]` |

### Console

| Screen | Route |
| --- | --- |
| Profile | `/profile` |
| Edit profile | `/profile/edit` |
| Change password | `/profile/password` |
| MFA active / set up (modals) | `/profile` → Manage |
| Active sessions (modal) | `/profile` → Manage sessions |
| Admins index — list/grid | `/admins` |
| Roles index | `/roles` |
| Role — show / edit / create | `/roles/[id]`, `/roles/[id]/edit`, `/roles/new` |
| Permissions / matrix | `/permissions`, `/permissions/matrix` |
| Preferences | `/settings` (account popover) |
| Activity logs | `/activity` |

See [`docs/screenshots/starter/`](docs/screenshots/starter) for the rendered screens.

## Local setup

Prerequisites: Node 22+, npm, a Cloudflare account for deploy (not required for local dev).

```bash
npm install

# local D1 + R2 emulation, secrets from .dev.vars
npm run db:migrate:local
npm run db:seed:local

npm run dev -- --port 4400
```

Local bindings come from `wrangler.jsonc` through
`initOpenNextCloudflareForDev()` in `next.config.ts`. `.dev.vars` holds
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and optionally `RESEND_API_KEY` / `RESEND_FROM`.
Without a Resend key, emails are printed to the server console.
`BETTER_AUTH_URL` must match the dev port (for example `http://localhost:4400`); Better Auth rejects a
mismatched origin with `Invalid origin`.

Seed credentials:

```
dev@latsmarbls.com   password   Super Admin
```

Change the password immediately in a real deployment.

Verify the auth + RBAC stack is live:

```bash
curl -i http://localhost:4400/api/auth/ok
# sign in and keep the cookie, then:
curl -c cookies.txt -X POST http://localhost:4400/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@latsmarbls.com","password":"password"}'
curl -b cookies.txt http://localhost:4400/api/me
```

`/api/me` returns the resolved role and permission set; Super Admin returns all 15 catalog keys.

### Database commands

```bash
npm run db:generate        # generate SQL from src/db/schema.ts
npm run db:migrate:local   # apply to local D1
npm run db:seed:build      # regenerate drizzle/seed.sql from catalog + roles
npm run db:seed:local      # apply permissions, roles, default Super Admin
npm run db:migrate:remote  # apply to the deployed D1
npm run db:seed:remote
```

`drizzle/seed.sql` is **initial seed** oriented: permissions are upserted, role defaults are inserted
without overwriting edits, and the default Super Admin is inserted once.

## Deploy to Cloudflare

```bash
npx wrangler login
npx wrangler d1 create latsmarbls
npx wrangler r2 bucket create latsmarbls-avatars
```

Copy the D1 `database_id` into `wrangler.jsonc`, set the production `BETTER_AUTH_URL`, then:

```bash
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESEND_FROM

npm run deploy            # opennextjs-cloudflare build && deploy
npm run preview           # build + run the Worker locally
```

After the first deploy, apply migrations and seed remotely:

```bash
npm run db:migrate:remote
npm run db:seed:remote
```

Resend requires a verified sending domain before production email works.

## Registry

The registry is generated into `public/r` and served by the Worker:

```bash
npm run registry:build
```

Target items:

```
theme              tokens, Geist, density
starter-shell      sidebar + top bar + console shell
auth-shell         split brand panel + form atoms + OTP
account-popover    Boilerplates account menu
security-card      password / MFA / sessions panel + dialogs
profile-sections   profile details + security
data-table         table + toolbar + pagination
index-template     list/grid page template
detail-template    record header, stats, split panels
```

Consumer setup:

```json
"registries": { "@latsmarbls": "https://<worker-domain>/r/{name}.json" }
```

```bash
npx shadcn add @latsmarbls/starter-shell
```

Rules for the registry:

- Do not republish stock shadcn primitives; only our deltas and blocks.
- Pages stay in the starter kit; components/blocks are installable.
- The starter consumes the same source as the registry so the two never drift.

## Project layout

```
src/
  access-control/     catalog, roles, principal, can, guards, service
  app/
    (auth)/           six auth routes
    (console)/        ten console routes
    (app)/            generic customers + kit reference app
    api/auth/         Better Auth handler
  components/
    ui/               shadcn primitives + local primitives
    patterns/         shell, page framing, data, templates
    starter/          exact Starter Kit blocks (auth, console shell, security, dialogs)
  db/                 Drizzle schema (auth + RBAC) and D1 access
  lib/                auth, auth-client, email
  modules/            domain data/columns (starter + customers reference)
drizzle/
  migrations/         generated SQL
  seed.sql            permissions, roles, default Super Admin
scripts/
  build-seed.ts       catalog + roles -> seed.sql
```

## Scripts

```bash
npm run dev              # Next dev with Cloudflare bindings
npm run build            # Next production build
npm run preview          # OpenNext build + Worker preview
npm run deploy           # OpenNext build + deploy
npm run typecheck
npm run lint
npm run cf-typegen       # wrangler types
```

## Decisions and trade-offs

- **D1 over MySQL.** Cloudflare Workers cannot reach a local or arbitrary MySQL over TCP. D1 is the
  only database fully inside Cloudflare. MySQL would require Hyperdrive plus an external managed
  database.
- **Drizzle over Prisma.** No Rust engine, native D1 driver, SQL migrations that apply with Wrangler.
- **No ZenStack/Casbin.** ZenStack policies are build-time and Prisma-bound; Casbin would need a
  custom adapter on Workers. The Figma needs runtime roles and a fixed catalog, which is cheaper to
  own directly. The access-control layer is ~300 lines and the extension points are documented above.
- **Next 15 pinned.** Next 16 on Workers is not a bet this starter should take.
- **One role per user.** Simpler schema and UI; a role stack is a localized future change.
- **Registry is copy-in.** Upgrades are explicit re-adds, not automatic npm updates.

## Status

Implemented in this rebuild:

- Next 15 + OpenNext Cloudflare, D1 and R2 bindings, Wrangler config.
- Drizzle schema for Better Auth and RBAC, generated migration, seed SQL, local D1 verification.
- Better Auth handler (`/api/auth/*`) with email/password (sign-up disabled), TOTP 2FA, reset email,
  session settings.
- Access-control module: catalog, system roles, principal, guards, role service, audit.
- Real sign-in against Better Auth, console route guard, principal context (top bar shows the signed-in admin).
- Admins index reads D1 (name, email, role, MFA, sessions) and renders list/grid with real status/role
  filters, sorting, pagination, pending invitations, detail dialog, reset links, archive/restore and role
  assignment.
- Roles index and role show read D1; permission counts come from `role_permissions`; role search and the
  role activity log use live audit entries.
- Permissions list and matrix are generated from the catalog × D1 role grants, with working CSV exports.
- Console status/role actions write to `audit_logs`; the Activity Logs page and notifications menu read them.
- Profile page reads the signed-in admin; mobile number, password-changed date, avatar upload/removal and
  session management are live.
- `public/r/*.json` registry generated by `npm run registry:build` (7 items).
- R2 avatar read route at `/api/avatar/[key]`, with upload and remove actions on the profile editor.
- Role create/edit/delete and assignment server actions, guarded by the permission catalog.
- Invite flow: hashed one-time token, Resend email, `/invite/[token]` accept page creating the admin and
  credential account, single-use + 7-day expiry; invitee name and phone are carried through.
- Profile edit and change-password saves against D1 and Better Auth.
- MFA setup/verify/disable and active-session list/revoke wired to the Better Auth client; login branches to
  `/login/mfa` when 2FA is enabled.
- Forgot-password uses Better Auth reset emails and the `/forgot/reset?token=…` page resets the credential.
- Preferences theme/accent are persisted per admin and applied through the console layout.
- Console shell has a working command search, sidebar search, notifications menu, Preferences navigation,
  sidebar account footer and logout; the Boilerplates shell matches its 224px sidebar / 52px top bar.
- The console keeps the 1440px design measurements and expands above 1600px; tables distribute their columns
  across wide screens instead of staying at a fixed 1440px cap.
- Playwright (`npm run test:e2e`) covers login guard, Super Admin permissions, locked role, role-create
  validation, invalid invites, profile/session flows, forgot password, admin filters/detail, permission export,
  preference persistence and customer create/edit/archive.

Remaining gaps:

- The Customers reference module uses an in-memory list for create/edit/import/archive; it is not backed by D1
  yet.
- The e2e suite seeds only `dev@latsmarbls.com`, so Viewer 403 and last-Super-Admin rejection are enforced
  in `service.ts`/`guards.ts` but not yet exercised by a browser test.
- MFA setup uses a generated secret and the app's placeholder QR panel; scanning works by entering the
  manual key until a real QR renderer is added.
- Resend secrets still need to be configured on the Worker for production invite/reset delivery.

