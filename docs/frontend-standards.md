# Frontend Standards

## Route structure

```text
src/app/(auth)/       unauthenticated screens
src/app/(console)/    authenticated admin console
src/app/(app)/        component/reference surfaces
src/app/api/          route handlers
```

- Route groups own layout and composition.
- Pages should stay thin.
- Shared UI belongs in `src/components`.
- Shared contracts belong in `src/types`.
- Client components are created only where interaction requires them.

## Component layers

```text
components/ui/         shadcn primitives and low-level controls
components/patterns/   reusable shell, page, data, and template patterns
components/starter/    Starter Kit-specific blocks
```

### Rules

- Do not duplicate a primitive. Use or extend the shared component.
- Do not add a one-off layout when an existing pattern fits.
- Similar pages must use the same page title, tabs, search, table, and panel components.
- Pattern components must not import domain modules.
- Starter blocks may compose patterns and primitives.

## Shared primitives

Use these before writing markup:

| Need | Component |
| --- | --- |
| Page heading | `PageTitle` / `PageHeader` |
| Section | `Panel` |
| Button | `Btn` / `Button` |
| Icon button | `IconBtn` / `IconButton` |
| Tabs | `StarterTabs` |
| Search input | `SearchInput` |
| Phone input | `PhoneInput` |
| Avatar | `StarterAvatar` |
| Table | `DataTable` |
| Empty state | `EmptyState` |
| Modal | `Dialog` |
| Confirmation | dialog or typed confirm |
| Toast | `toast` |

## Design tokens

- Source of truth: `src/app/globals.css`.
- No raw hex values in pages or components.
- Use semantic classes: `bg-background`, `text-muted-foreground`, `border-border`, `bg-card`.
- Use status tones for status colours.
- Use `--brand` for accent-driven elements.
- Use `--primary` for primary actions.

## Layout rules

- Console shell: 248px sidebar, 60px top bar.
- Boilerplates shell: 224px sidebar, 52px top bar.
- 1440px is the design width. Preserve its measurements.
- Above 1600px allow content and tables to expand.
- Keep consistent content padding.
- Do not reintroduce a hard 1440px max-width on index tables.
- Sidebar navigation has no decorative status footer.

## Tabs

- Always use `StarterTabs`.
- Every tab has an icon.
- Active tab uses semibold text and a 2.5px underline.
- Do not add a background pill to active tabs.
- Tab changes must be functional; never render a static tab bar.

## Tables

- Use `DataTable` for simple lists or the shared table layout used by Admins and Roles.
- Keep row heights consistent with the reference.
- First column can flex on wide screens; secondary columns remain fixed.
- Every table state must handle loading, empty, and populated states.
- Add a subtle table reveal animation when the list mounts.
- Pagination, sort, and filters must operate on real data.

## Modals

- Use `Dialog` from `components/ui/dialog`.
- Search command uses a 620px modal with a blurred backdrop and 200ms transition.
- Modals use the same border radius, padding, and footer action order.
- Only one close action in the footer.
- Escape and overlay click must close the modal.
- Destructive actions require confirmation.

## Forms

- Use shared input styles.
- Phone numbers use `PhoneInput`: a fixed `+63` prefix with a local-number placeholder.
- Show validation errors inline.
- Disable submit while pending.
- Keep labels attached to controls.
- Return focus to the trigger when a modal closes.

## Search and commands

- Commands live in `src/config/commands.ts`.
- The registry is editable and extendable.
- Search opens with `Cmd/Ctrl + P`.
- Results show command label and group, not raw routes.
- Command columns align: icon, label, group.

## Server/client boundary

- Server components fetch and map data.
- Client components handle interaction only.
- Do not import server-only modules into client components.
- Do not pass database rows directly; map to shared view contracts.
- Use `dynamic = "force-dynamic"` for authenticated routes that read Cloudflare context.

## Accessibility

- Icon-only controls require `aria-label`.
- Dialogs require a title.
- Tabs use `role="tablist"` and `aria-selected`.
- Inputs have labels or accessible names.
- Focus rings must remain visible.
- Minimum touch target is 32px.

## Styling

- Use `cn()` for conditional classes.
- Prefer Tailwind utility composition over custom CSS.
- Custom keyframes belong in `globals.css`.
- Avoid arbitrary values when a token exists.
- Keep typography at the measured scale: 10, 11, 12, 13, 17, 20, 22px.

## Code hygiene

- No comments inside functions or JSX.
- No unused exports or dead mock data.
- No duplicated page scaffolding.
- No placeholder buttons that do nothing.
- No fake pagination or filters.
- No hardcoded user identity in shell components.

## Frontend checklist

- [ ] Uses existing primitives where possible.
- [ ] Uses shared `SearchInput`, `StarterTabs`, `Panel`, and avatars.
- [ ] Tabs have icons and a real change handler.
- [ ] Tables handle empty/loading/populated states.
- [ ] Buttons have real actions.
- [ ] Modals have one close footer action.
- [ ] Phone fields use `PhoneInput`.
- [ ] Forms validate and disable while saving.
- [ ] Types live in `src/types`.
- [ ] Typecheck, lint, and Playwright pass.
