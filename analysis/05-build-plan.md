# Build plan

Goal: a **reusable React + shadcn starter kit** whose shell, page framing, data views, forms, overlays and
auth flows come from this Figma file, and whose modules stay application-specific.

## 1. Stack decision

Two viable targets. Pick one before scaffolding; the component code is ~90% identical.

| | Next.js (App Router) | Vite + React Router |
| --- | --- | --- |
| Fits | admin apps with server data, auth middleware, server actions | pure SPA admin, separate API (Laravel/PiaCore, Nest, Go) |
| shadcn support | first class | first class |
| Routing | file system, layouts, route groups | config, nested layouts |
| Auth | middleware + cookies | client guard |
| Cost | heavier, server concepts | simpler, explicit |

**Recommendation:** Next.js 15 App Router if the kit will serve multiple apps and you want auth/route
middleware built in. Vite if the back end is Laravel/Sanctum style and the front end is a pure SPA.

Non-negotiables either way: **React 19, Tailwind v4, shadcn CLI, Radix primitives, Lucide icons, CVA.**

```
react, react-dom
tailwindcss@4, @tailwindcss/vite (or @tailwindcss/postcss)
class-variance-authority, clsx, tailwind-merge
@radix-ui/* (via shadcn), lucide-react
react-hook-form, zod, @hookform/resolvers
@tanstack/react-table
sonner (toasts), next-themes (dark mode)
@tanstack/react-router or next/navigation (routing)
```

## 2. Repository shape

Single repo is enough at the start. The key is the **four-layer boundary**, enforced by lint
(`no-restricted-imports`) so `ui/` never imports `patterns/`.

```
starter-kit/
├─ app/                                  # routes only; thin
│  ├─ (auth)/login/page.tsx
│  ├─ (auth)/forgot/{send,verify,reset}/page.tsx
│  ├─ (auth)/invite/[token]/page.tsx
│  ├─ (app)/layout.tsx                   # AppShell + Sidebar + TopBar
│  ├─ (app)/customers/page.tsx           # reference module (index)
│  ├─ (app)/customers/[id]/page.tsx      # reference module (detail)
│  ├─ (app)/customers/new/page.tsx       # reference module (form)
│  ├─ (app)/profile/page.tsx
│  └─ (app)/settings/preferences/page.tsx
│
├─ src/
│  ├─ styles/
│  │  ├─ theme.css                       # tokens (see starter/theme.css)
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ ui/                             # shadcn primitives + Nova deltas
│  │  │  ├─ button.tsx  icon-button.tsx  input.tsx  field.tsx
│  │  │  ├─ select.tsx  textarea.tsx  checkbox.tsx  radio-group.tsx
│  │  │  ├─ switch.tsx  badge.tsx  avatar.tsx  tabs.tsx  separator.tsx
│  │  │  ├─ dropdown-menu.tsx  dialog.tsx  alert-dialog.tsx  popover.tsx
│  │  │  ├─ tooltip.tsx  table.tsx  card.tsx  collapsible.tsx  kbd.tsx
│  │  │  ├─ spinner.tsx  breadcrumb.tsx  pagination.tsx  scroll-area.tsx
│  │  │  └─ sheet.tsx  command.tsx  sonner.tsx
│  │  ├─ patterns/
│  │  │  ├─ shell/      sidebar.tsx, nav-item.tsx, top-bar.tsx, app-shell.tsx,
│  │  │  │             breadcrumbs.tsx, global-search.tsx, account-menu.tsx
│  │  │  ├─ page/       page-header.tsx, tabs-bar.tsx, status-tabs.tsx,
│  │  │  │             toolbar.tsx, pagination-strip.tsx, empty-state.tsx
│  │  │  ├─ data/       data-table.tsx, grid-card.tsx, stat-card.tsx, panel.tsx,
│  │  │  │             record-header.tsx, activity-feed.tsx, activity-log.tsx
│  │  │  ├─ form/       form-card.tsx, form-section.tsx, field-grid.tsx,
│  │  │  │             form-footer.tsx
│  │  │  ├─ overlay/    confirm-dialog.tsx, filter-dialog.tsx, sort-menu.tsx,
│  │  │  │             invite-dialog.tsx
│  │  │  ├─ profile/    profile-panel.tsx, security-panel.tsx, password-panel.tsx,
│  │  │  │             password-strength.tsx, mfa-dialogs.tsx, session-manager.tsx
│  │  │  └─ auth/       auth-template.tsx, brand-panel.tsx, auth-head.tsx,
│  │  │                social-row.tsx, divider-row.tsx, otp-input.tsx,
│  │  │                stepper.tsx, trust-note.tsx
│  │  └─ templates/     index-template.tsx, detail-template.tsx, form-template.tsx,
│  │                    profile-template.tsx, settings-template.tsx
│  ├─ lib/              cn.ts, formatters.ts, types.ts
│  ├─ config/           nav.ts, app.ts (name, logo, links), table-presets.ts
│  └─ modules/          # per-domain: columns, field schemas, queries only
│     └─ customers/     columns.tsx, fields.ts, api.ts, types.ts
│
├─ registry/            # shadcn registry output for cross-project reuse
│  └─ ... json
├─ docs/                # this analysis, decisions, ADRs
└─ tests/               # vitest + playwright
```

Why `modules/` is tiny: the templates do the layout. A module owns types, columns, field schemas and data
fetching — nothing else. That is the property that makes the kit reusable.

## 3. Reuse model (important)

A starter kit has two consumers: **the same repo over time** and **other projects**. Serve both:

1. **Template repo** — this repo, cloned per product. Fast, but forks drift.
2. **shadcn registry** — publish `patterns` and `templates` as registry items:
   `npx shadcn@latest add https://<host>/r/sidebar.json`. Consumers own the code, you can still ship fixes via
   a new item version. This is the correct answer for "so I can reuse it".

Do both: build locally, generate the registry with `shadcn build`, publish under `registry/` (static JSON)
or via a small Next route. Keep `ui/` items unmodified so updates from upstream shadcn still apply.

## 4. Phases

Each phase ends with something demoable, not just merged code.

### Phase 0 — Foundations (1–2 days)

- Scaffold app, Tailwind v4, shadcn init, fonts, dark mode.
- Drop in `theme.css` (see `starter/theme.css`), verify colour/type/radius/shadow tokens.
- Add `cn`, density attribute, focus-visible ring, reduced motion.
- Add lint boundaries: `ui` cannot import `patterns`, `patterns` cannot import `modules`.
- **Done**: a token page renders every colour, size, radius and type token, and matches the Figma
  Foundations pages within a screenshot diff.

### Phase 1 — Primitives with Nova deltas (3–5 days)

- `button`, `icon-button`, `input`, `field`, `select`, `textarea`, `checkbox`, `radio`, `switch`.
- `badge` with tones, `avatar` + `avatar-stack`, `tabs` with `underline|segmented|pill`.
- `dialog`, `alert-dialog`, `dropdown-menu`, `tooltip`, `popover`, `separator`, `kbd`, `spinner`,
  `pagination`, `breadcrumb`, `table` primitives.
- Sizes `xs|sm|md|lg|xl`, `invalid`, `loading`.
- **Done**: a kitchen-sink page reproduces the variant matrices in `reference/variants.txt`; no raw hex in
  TSX; `button` has no `size` gaps.

### Phase 2 — Shell (3–4 days)

- `Sidebar` (expanded, rail, collapsible groups, badges, footer account, mobile sheet).
- `TopBar` (`app|page|minimal`), `Breadcrumbs`, `GlobalSearch` (`⌘K`), `NotificationButton`, `AccountMenu`.
- `AppShell` (`classic|inset`), skip link, scroll containers.
- **Done**: three shell samples from `.App Sidebar`, `.App Top Bar`, `.App Shell` reproduced with config
  only; resize to 375 keeps navigation usable.

### Phase 3 — Page framing + data (5–7 days)

- `PageHeader`, `TabBar`, `StatusTabs`, `Toolbar`, `ViewToggle`, `PaginationStrip`, `EmptyState`.
- `DataTable` (selection, sorting, sticky head, density, row actions, empty/loading), `GridCard`,
  `StatCard`, `Panel`, `RecordHeader`, `ActivityFeed`, `ActivityLog`.
- `IndexTemplate` + `DetailTemplate`.
- **Done**: `Index page / Customer tab`, `Grid view`, `Show page / Record detail`, `Activity Log`
  reproduced from props; table works with 0, 1 and 1,000 rows.

### Phase 4 — Forms + overlays (4–5 days)

- `FormCard`, `FormSection`, `FieldGrid`, `FormFooter`; RHF + zod adapter.
- `ConfirmDialog` (typed confirm), `FilterDialog`, `SortMenu`, `InviteDialog`.
- `FormTemplate`.
- **Done**: `Form page / Create customer` + `Modal / Filters & sort` + `Modal / Delete customer` reproduced;
  validation, focus management, escape, scroll lock verified.

### Phase 5 — Profile + security (3–4 days)

- `ProfilePanel` (view/edit), `SecurityPanel`, `PasswordPanel`, `PasswordStrength`, `MFASetupDialog`,
  `MFAActiveDialog`, `SessionManager`, `AccountPopover`.
- `ProfileTemplate`, `SettingsTemplate`.
- **Done**: `Profile / Account settings`, `Change password`, `Row / MFA`, `Tile / Session manager`
  reproduced; recovery codes copy/download; revoke flows are optimistic with rollback.

### Phase 6 — Auth (4–5 days)

- `AuthTemplate` layouts `split|centered|dark|showcase`, `BrandPanel`, `AuthHead`, `SocialRow`,
  `DividerRow`, `Stepper`, `OTPInput`, `PasswordField`, `TrustNote`, `AuthAside`.
- Flow state machine: `login → mfa`, `forgot: send → verify → reset`, `invite → set password`.
- **Done**: all 6 Starter Kit auth screens + 7 Boilerplates auth tiles reproduced; keyboard-only OTP entry,
  paste, resend timer, error states.

### Phase 7 — Registry + reference app (3–4 days)

- Convert patterns/templates into registry items, add a docs app (Storybook or a `/kit` route) with every
  variant and state.
- Reference modules: customers (index/detail/form), roles (index/detail/form), profile, settings.
- **Done**: `npx shadcn add` into a blank Vite app installs the shell + one template and renders it.

## 5. Conventions

- **No raw colours** outside `theme.css`. No `text-[13px]`; use tokens.
- **No layout in pages.** Pages return `<IndexTemplate … />` or `<DetailTemplate … />`.
- **Props over variants.** If a sample needs a new look, add a prop or slot, not a copy.
- **Server/client boundary**: templates are server-safe; only interactive leaves are `"use client"`.
- **A11y**: every icon-only control has `aria-label`; dialogs labelled; focus return; tables with
  `aria-sort`; OTP inputs with `inputMode="numeric"` and `autocomplete="one-time-code"`.
- **No domain imports** in `ui/`, `patterns/`, `templates/`.
- **Tests**: unit for logic (formatters, pagination ranges, password rules); component tests for
  interaction; one Playwright visual baseline per template at 1440 and 375.

## 6. Risks and how to handle them

| Risk | Mitigation |
| --- | --- |
| The galleries are flattened, so "parity" is by eye | Build a screenshot-diff harness early; treat the images in `reference/` as baselines |
| Two type systems, three sidebar widths, two radius systems | Lock tokens in Phase 0 and never add a one-off |
| Scope creep from module-specific screens | Modules are examples only; they may not add to `patterns/` |
| shadcn upstream drift | Keep `ui/` close to stock; put deltas in variants, never forks |
| Auth flows are visual only (no backend contract) | Define a narrow `AuthAdapter` interface (`login`, `verifyMfa`, `requestReset`, `verifyCode`, `reset`, `acceptInvite`) and mock it in the reference app |
| Dark mode is partial in the file | Author it as part of the tokens, verify each template in both themes |

## 7. Definition of done for the kit

1. A new admin page is a route + a `<IndexTemplate>` config, under 80 lines.
2. A new domain needs zero new components.
3. All 16 Starter Kit screens and 26 Boilerplates samples are reproducible from the kit.
4. Tokens are swappable (accent, radius, density, font) without touching components.
5. The registry installs into a blank app and works.
6. No page imports a module type from another module.

## 8. Open decisions (need your call)

1. **Framework**: Next.js App Router vs Vite + React Router.
2. **Font**: Geist (foundations) vs Inter (screens).
3. **Accent**: keep violet `#6D28D9`, or neutral-first with violet as an option.
4. **Reuse shape**: template repo only, registry only, or both (recommended).
5. **Scope now**: full kit (phases 0–7) or shell + index/detail first (phases 0–3).
