# Backend Standards

## Directory rules

```text
src/app/               routes and server actions only
src/access-control/    principal, permissions, roles, guards, audit
src/db/                Drizzle schema and database access
src/lib/               auth, email, theme, CSV, tokens
src/types/             shared TypeScript contracts
scripts/               seed and registry generation
drizzle/               generated migrations and seed SQL
```

- No React imports inside `src/access-control`, `src/db`, or `src/lib`.
- No Drizzle imports inside route pages or client components.
- No business logic inside route components.
- No shared type declarations inside feature files.
- No code comments inside functions.

## Request flow

```text
route / component
  -> server action
  -> requirePermission()
  -> validation
  -> service or query
  -> Drizzle write
  -> audit
  -> revalidatePath()
  -> typed result
```

A route may read data directly through Drizzle when no mutation is involved. Mutations must go through a server action.

## Server actions

Actions live next to the route area:

```text
src/app/(console)/admins/actions.ts
src/access-control/actions.ts
src/app/(console)/settings/actions.ts
src/app/(auth)/invite/[token]/actions.ts
```

Rules:

- Start with `"use server"`.
- Validate input before touching the database.
- Call `requirePermission` before privileged writes.
- Return `{ ok?: true; error?: string }` or a route-specific result.
- Never expose raw SQL or stack traces.
- Revalidate every path that renders changed data.
- Keep actions thin; move reusable logic into `access-control/service.ts`.

## Permissions

- `src/access-control/catalog.ts` is the only permission catalog.
- Permission keys use `module.action` with a dot, for example `members.archive`.
- `requirePermission()` is mandatory for privileged server actions.
- UI permission checks are cosmetic.
- Do not hardcode a permission list in a page.

### Adding a permission

```ts
Members: {
  "members.view": "See admins and their details",
  "members.export": "Export the member list",
}
```

Then:

```bash
npm run db:seed:build
npm run db:seed:local
```

The permission list, matrix, and role editor derive from the catalog automatically.

## Roles

- One admin has one role.
- `super_admin` is locked and system-owned.
- Role edits and archives are rejected for locked roles.
- The last Super Admin cannot be demoted or archived.
- Archived roles are excluded from active role queries.
- The UI archives roles; hard deletion is not exposed.

## Database

- Schema files: `src/db/auth-schema.ts`, `src/db/rbac-schema.ts`, `src/db/schema.ts`.
- Every schema change gets a generated migration:

```bash
npm run db:generate
npm run db:migrate:local
npm run db:migrate:remote
```

- Never edit an applied migration.
- Never rewrite seed history. Rebuild the seed and apply it.
- Use timestamps in `timestamp_ms` mode.
- Prefer nullable columns when adding optional data so existing rows remain valid.
- Foreign keys must declare an explicit delete behaviour.

## Authentication

- Better Auth owns credentials, sessions, MFA, and reset tokens.
- Never store plaintext passwords.
- Never create a second credential model.
- The physical user table is `admin`; Better Auth’s `user` model is mapped to it.
- Session-bound actions must derive identity from `getPrincipal()`, not from client input.

## Audit logging

Write an audit row for:

- role create, update, delete, archive, assignment
- admin invite, revoke, reset, update, archive, restore
- preference changes

Audit rows include actor, action, target type, target id, metadata, and creation time.

Audit writes should happen in the same action as the mutation. They must not be best-effort client events.

## Validation

- Validate email with a server-side pattern.
- Normalize email to lowercase.
- Keep names trimmed.
- Format phone numbers through the shared phone utility.
- Reject unknown permissions through `validatePermissions`.
- Return readable validation errors.

## Error handling

- Use `AccessControlError` for access-control failures.
- Use `ForbiddenError` for missing permissions.
- Catch unexpected errors at the action boundary.
- Do not leak database error text to the UI.
- Log the original error server-side when debugging.

## Types

Shared contracts live in `src/types`:

```text
admin.ts        AdminRow, AdminStatus, AdminActivityRow, AdminCanManage
audit.ts        AuditEvent
command.ts      CommandDefinition
notification.ts NotificationItem
permissions.ts  PermissionRow, RoleColumn
principal.ts    PrincipalUser
profile.ts      ProfileAdmin
role.ts         RoleListItem, RoleShowData, RoleEditData, RoleShowMember
session.ts      SessionRow
```

Rules:

- No exported domain types inside route or component files.
- Component-local prop types may stay local when they are not shared.
- Use `import type` for type-only imports.
- Database row types are inferred from Drizzle and mapped into shared view contracts at the boundary.

## Naming

| Entity | Convention |
| --- | --- |
| Files | kebab-case |
| Components | PascalCase |
| Functions | camelCase |
| Permission keys | `module.action` |
| Database columns | snake_case |
| TypeScript fields | camelCase |
| Server actions | verb + noun + `Action` where it clarifies |
| Mutations | explicit verb: create, update, archive, restore, revoke |

## Comments and formatting

- No comments inside functions.
- No explanatory comments inside JSX.
- No decorative separators in code.
- Use Prettier/ESLint formatting.
- Prefer self-documenting names and small functions.

## Testing

- Backend behaviour is covered through actions and route flows.
- Playwright covers browser-level flows.
- When adding a mutation, test permission failure and success.
- Run:

```bash
npm run typecheck
npm run lint
npm run test:e2e
```

## Backend checklist

- [ ] Permission is in the catalog.
- [ ] Server action calls `requirePermission`.
- [ ] Input is validated.
- [ ] Shared types live in `src/types`.
- [ ] Migration generated and applied.
- [ ] Audit entry written.
- [ ] Affected paths revalidated.
- [ ] Error messages are user-safe.
- [ ] Typecheck, lint, and tests pass.
