# Architecture

## System shape

```text
Browser
  │
  ▼
Cloudflare Worker
  │
  ├─ Static assets (OpenNext)
  │
  ├─ Next.js 15 App Router
  │    ├─ (auth)      login, MFA, forgot, invite
  │    ├─ (console)   admins, roles, permissions, profile, settings, activity
  │    └─ API routes  auth, me, avatar, notifications
  │
  ├─ Better Auth
  │    ├─ email/password
  │    ├─ sessions
  │    ├─ TOTP 2FA
  │    └─ password reset
  │
  ├─ RBAC
  │    ├─ principal resolution
  │    ├─ permission catalog
  │    ├─ role service
  │    └─ guards
  │
  ├─ Drizzle ORM
  │    └─ D1 database
  │
  ├─ R2
  │    └─ avatars
  │
  └─ Resend
       └─ invite, reset, optional OTP email
```

There is one runtime and one database. No request leaves Cloudflare for application logic.

## Request lifecycle

### Page request

1. The Worker receives the request.
2. Next.js renders the route group.
3. The console layout calls `getPrincipal()`.
4. `getPrincipal()` resolves the Better Auth session and loads the admin’s role and grants from D1.
5. A route component may render or redirect based on the principal.
6. Client components receive only the data needed for interaction.

### Server action

1. A client form calls a server action.
2. The action calls `requirePermission(key)`.
3. The permission is checked against the principal loaded from the session.
4. Input is validated before writing.
5. The write goes through the service layer and Drizzle.
6. The action writes an audit entry where appropriate.
7. Relevant paths are revalidated.

### Read path

1. Server components query D1 through Drizzle.
2. Data is mapped into contracts from `src/types`.
3. Client components render the result without importing database code.

## Layer boundaries

```text
app/                 routes, pages, layouts, server actions
  ↓
components/          visual composition only
  ↓
access-control/      principal, catalog, guards, role service, audit
  ↓
db/                  Drizzle schema and D1 access
```

Rules:

- Routes do not contain reusable UI primitives.
- Components do not import database code.
- Server actions do not contain presentation logic.
- Services do not import React or route modules.
- Shared types live in `src/types`, not in feature files.
- The database layer is the only place that knows Drizzle query builders.

## Authentication

Better Auth owns:

- credential accounts
- sessions
- TOTP secrets and backup codes
- password reset tokens

The Drizzle schema maps Better Auth’s `user` model to the physical table **`admin`**.

```text
admin
  id
  name
  email
  email_verified
  image
  role_id
  status
  phone
  theme
  accent
  two_factor_enabled
  created_at
  updated_at
```

Better Auth’s `user` type remains the application model; the table name is intentionally `admin`.

## Authorization

Authorization is a small custom layer:

```text
catalog.ts     the permission catalog
roles.ts       system role seeds and the locked Super Admin
principal.ts   session -> role -> permission set
can.ts         can(), requirePermission(), ForbiddenError
guards.ts      role invariants and last-Super-Admin protection
service.ts     role CRUD, archive, assignment, permission queries
audit.ts       audit reads and action labels
```

### Permission model

- Permissions are code-defined in `catalog.ts`.
- The database stores role grants only.
- The Super Admin role resolves to every permission at runtime.
- One admin has one role.
- Role grants are loaded on every principal resolution.

### Server authority

The UI hides actions for convenience, but the server is authoritative:

```ts
const principal = await requirePermission("roles.edit");
await updateRole(getDb(), principal.adminId, roleId, input);
```

A button being hidden is never the security boundary.

## Data model

```text
admin              Better Auth user + role + preferences + status
account            Better Auth credentials and provider accounts
session            Better Auth sessions
verification       Better Auth verification records
two_factor         Better Auth TOTP state
roles              role records with archive timestamp
permissions        permission catalog rows
role_permissions   role-to-permission grants
invitations        hashed invite tokens and lifecycle
audit_logs         actor, action, target, metadata, timestamp
```

## Server actions

Server actions are colocated with the route area that owns them:

```text
src/app/(console)/admins/actions.ts
src/app/(console)/roles/actions.ts       # access-control/actions.ts
src/app/(console)/settings/actions.ts
src/app/(auth)/invite/[token]/actions.ts
```

An action should:

1. validate input
2. check permission
3. call a service or perform the write
4. append audit data
5. revalidate affected paths
6. return a typed result

Actions must not return raw database errors. Convert them into a user-safe message.

## Frontend architecture

```text
components/ui/         shadcn primitives
components/patterns/   shell, page framing, data, templates
components/starter/    starter-kit-specific blocks
app/                   route composition
types/                 shared contracts
config/                navigation, commands, app metadata
```

The console uses the Starter Kit shell. Boilerplate data patterns are used where they fit (tables, panels, record detail) without adding a second shell.

## Design architecture

- At 1440px the console follows the reference measurements.
- Above 1600px the content expands and column widths distribute across the available width.
- The shell uses a 248px sidebar and 60px top bar.
- The Boilerplates shell uses a 224px sidebar and 52px top bar.
- Shared primitives are preferred over one-off markup.
- Tokens live in `src/app/globals.css`; accent values are applied through `src/lib/theme.ts`.

## Deployment architecture

```text
GitHub main
  ↓
OpenNext build
  ↓
Cloudflare Worker
  ├─ Worker script
  ├─ static assets
  ├─ D1 binding
  └─ R2 binding
```

`account_id` is explicit in `wrangler.jsonc` because the Cloudflare login has access to more than one account. Remote D1 migrations must be applied before deploying code that depends on new columns.

## Deliberate decisions

| Decision | Reason |
| --- | --- |
| Cloudflare-only | Zero external runtime, one deployment target |
| D1 | Native Cloudflare SQLite; no TCP database bridge |
| Drizzle | SQL-first, Workers-compatible, Wrangler migrations |
| Better Auth | Sessions, MFA, reset, and credentials already solved |
| Custom RBAC | Small, auditable, catalog-driven, no build-time policy engine |
| One role per admin | Simpler model and UI |
| Next 15 | OpenNext Workers support is the deployment constraint |
| Registry copy-in | Consumers own installed component code |
