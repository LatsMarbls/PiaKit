# Development and Deployment

## Prerequisites

- Node.js 22+
- npm
- Cloudflare account (deployment only)

## Local setup

```bash
npm install
npm run db:migrate:local
npm run db:seed:local
npm run dev -- --port 4400
```

Open <http://localhost:4400>.

Seed credentials:

```text
dev@latsmarbls.com / password
```

## Environment

Local secrets live in `.dev.vars`:

```text
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:4400
RESEND_API_KEY=...
RESEND_FROM=...
```

Notes:

- `BETTER_AUTH_URL` must match the dev origin exactly.
- Without `RESEND_API_KEY`, email content is logged to the server console.
- `.dev.vars` is ignored by Git.

## Cloudflare bindings

`wrangler.jsonc` defines:

- Worker name
- explicit Cloudflare `account_id`
- D1 binding `DB`
- R2 binding `AVATARS`
- production `BETTER_AUTH_URL`
- asset directory `.open-next/assets`

Local development loads the same bindings through `initOpenNextCloudflareForDev()`.

## Database workflow

```bash
npm run db:generate
npm run db:migrate:local
npm run db:seed:build
npm run db:seed:local
```

Remote:

```bash
npm run db:migrate:remote
npm run db:seed:remote
```

Rules:

- Never edit an applied migration.
- Generate a migration for every schema change.
- Apply migrations before deploying code that references new columns.
- The seed creates permissions, system roles, and the default Super Admin.
- Seed credentials are for development only.

## Testing

```bash
npm run typecheck
npm run lint
npm run test:e2e
```

Playwright covers:

- unauthenticated redirect
- Super Admin sign-in and permission set
- locked Super Admin role
- role create validation
- invalid invite
- profile save and session dialog
- forgot-password request
- admin filters and detail/edit page
- CSV export
- preferences persistence and accent application
- phone formatting

Run against the local dev server. The config starts one on port 4400 if needed.

## Build

```bash
npm run build
npm run preview
```

`npm run build` is the Next.js production build. `npm run preview` builds through OpenNext and runs the Worker locally.

## Deploy

```bash
npm run deploy
```

This runs:

1. Next.js build
2. OpenNext Cloudflare build
3. Worker upload
4. Worker deployment

Apply remote migrations before or immediately after deploying schema changes:

```bash
npm run db:migrate:remote
```

## Production secrets

Set these on the Worker:

```bash
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESEND_FROM
```

Never commit `.dev.vars`, production secrets, or D1 IDs that should remain private.

## Cloudflare accounts

The login has access to more than one account. `wrangler.jsonc` pins the account that owns the PiaKit Worker, D1 database, and R2 bucket. Do not remove `account_id` unless you intentionally move the deployment.

## Troubleshooting

### `Invalid origin`

`BETTER_AUTH_URL` does not match the browser origin. Update `.dev.vars` or the Worker variable.

### `no such column`

The local or remote D1 database is behind the schema. Run the appropriate migration command and restart the dev server.

### Port already in use

Stop the existing Node process on port 4400, then restart.

### Build while dev is running

Do not run `next build` while the dev server is using `.next`. Stop dev, build, then remove `.next` before restarting dev if needed.

### Emails are not delivered

Set `RESEND_API_KEY` and `RESEND_FROM`. In development, missing keys are expected and emails are logged.

## Release checklist

- [ ] `typecheck` passes
- [ ] `lint` passes
- [ ] Playwright passes
- [ ] Migrations generated
- [ ] Local migration applied
- [ ] Remote migration applied
- [ ] Production secrets set
- [ ] `npm run deploy` succeeds
- [ ] `/api/auth/ok` responds
- [ ] Sign-in works on the deployed URL
- [ ] Git commit pushed to `main`
