# Reusable component catalog

Derived from the 7,497 nodes of the Starter Kit + Boilerplates galleries and cross-checked against the
shadcn/Nova variant matrices (`reference/variants.txt`).

Four layers. Keep them in four folders, never import upward.

```
tokens/      CSS variables + Tailwind theme
ui/          shadcn primitives (copy-pasteable, no app knowledge)
patterns/    shell + page framing + data + forms + overlays (routing/table/form aware)
templates/   index / detail / form / profile / settings / auth page shells
```

Priority: **P0** = without it the kit is not a starter kit. **P1** = present in every reference screen.
**P2** = needed for parity with the auth/profile flows.

---

## 1. `ui/` — primitives

Stock shadcn covers most of this. The file adds a specific set of **Nova deltas**; implement those as variants,
do not fork the components.

### 1.1 Component matrix

| Component | Variants / props observed in the file | Kit API (delta highlighted) | P |
| --- | --- | --- | --- |
| Button | 5 variants × 4 states × 5 sizes (`Extra small` 22, `Small` 28, `Default` 32, `Large` 36, auth 42); icon slots left/right; loading | `variant: primary \| secondary \| outline \| ghost \| link \| destructive`; **`size: xs \| sm \| md \| lg \| xl`**; `loading`, `leftIcon`, `rightIcon`, `invalid`, `fullWidth` | P0 |
| IconButton | Icon-only sibling, 26/28/32/36/40; circle variant; states | same variants, `size`, `shape: square \| circle`, `label` (a11y), `badge` dot | P0 |
| Input | 4 positions (input group), 4 sizes, states empty/placeholder/value/focus/error/error-focus/disabled; left/right decorations | `size: xs \| sm \| md \| lg`; `invalid`; `leading`/`trailing` slots; **`groupPosition: left \| middle \| right`** | P0 |
| InputGroup | Horizontal add-on group (segmented inputs) | `InputGroup` + `InputGroupAddon` | P1 |
| Field | 5 types (text/select/textarea/radio/checkbox) × default/error; label row, required marker, hint, error | `Field` wrapper: `label`, `required`, `hint`, `error`, `htmlFor`, `orientation: vertical \| horizontal` | P0 |
| Label | With required asterisk variant | `Label` + `required` | P0 |
| Select | 3 sizes, 1/2 line, states, with chevron | stock select + `size`, `invalid` | P0 |
| Combobox | Searchable select, multi, chips | stock command + popover composition | P1 |
| Textarea | states only | stock + `invalid`, `autoResize` | P0 |
| Checkbox | checked / unchecked / indeterminate × default/focus/error/disabled; label layouts inline/block; weights | stock + `indeterminate`, `label`, `description`, `invalid` | P0 |
| Radio / RadioGroup | same as checkbox | stock + `label`, `description`, `invalid` | P0 |
| Switch | 2 sizes, checked/unchecked/focus/disabled; label inline/block | stock + `size`, `label`, `description` | P1 |
| Badge | 5 variants (primary/secondary/outline/ghost/destructive) × focus; **status tones** (success/warning/info/neutral/danger) | `variant`; **`tone: neutral \| success \| warning \| danger \| info \| accent`**; `dot` | P0 |
| Avatar | 4 sizes (18/22/24/28/32/34/44) + stack with count/icon; initials | `size`, `src`, `fallback`, `status` dot; `AvatarStack` with `max` | P0 |
| Tabs | underline, segmented (rail) and counters; 3 sizes; icon/label/both | stock `Tabs` + **`TabsList variant: underline \| segmented \| pill`**, `TabsTrigger` with `icon`, `count` | P0 |
| Breadcrumb | item states, icon item, separator | stock + `Breadcrumbs items={...}` helper (see patterns) | P0 |
| Pagination | number button on/off, ellipsis, prev/next | stock `Pagination` + `PaginationRange` | P1 |
| Kbd | default/alt styles, combo | `Kbd`, `KbdGroup` | P1 |
| Spinner | 2 sizes, mirrored | `Spinner size` | P0 |
| Separator | horizontal/vertical | stock | P0 |
| Tooltip | 4 sides × default/shortcut/formatted | stock + `shortcut` prop | P1 |
| Popover | — | stock | P1 |
| DropdownMenu | item sizes sm/regular/large; default/accent/destructive; icon/avatar/checkbox/radio/swatch/decoration leading; group labels; shortcuts; overflow; translucent style | stock + `DropdownMenuItem` props `icon`, `shortcut`, `destructive`, `inset`; `DropdownMenuLabel` | P1 |
| Dialog | desktop / mobile / scrollable; header with icon, close-only, 2 buttons right/left/full width | stock + **`size: sm \| md \| lg \| xl`**, `footerAlign`, `icon` | P1 |
| AlertDialog | destructive confirm with typed confirmation | stock + **`ConfirmDialog`** in patterns (typed value) | P1 |
| Alert | neutral / error | stock + `tone` | P1 |
| Card | 1–3 slots, spacing none/small/default, with/without background | stock `Card` + `CardSection` | P1 |
| Table | heading cell, parity, alignment | stock `Table` primitives; data behaviour lives in patterns | P0 |
| Accordion | single/multi, positions first/middle/last/single, states | stock + `variant: line \| card` | P2 |
| Collapsible | open/closed | stock | P1 |
| ScrollArea | custom scrollbar | stock | P1 |
| AspectRatio | 3:2 / square | stock | P2 |
| Label / Kbd / Separator | — | stock | P0 |

### 1.2 Nova deltas worth keeping

1. **`invalid` as a first-class state** on every field control (border `#DC2626`, focus ring red, error text).
2. **`xs` size** across button/input/select (22–26 px) for table toolbars.
3. **`loading` on Button** renders `Spinner` in the left slot and keeps width stable.
4. **Icon slots on Button/Dropdown items** (`leftIcon`, `rightIcon`, leading decoration types).
5. **Segment controls** (view toggle, status tabs, tab rail) are one component, three skins.
6. **Status pill** (`Badge` + `tone`) instead of separate `Status` + `Badge` implementations.

---

## 2. `patterns/` — shell

### 2.1 Sidebar

Anatomy (from `Sidebar / Expanded`, `Sidebar / Collapsed rail`, `Sidebar / Nav item states`):

```
Sidebar (280 | 64 | 248)
├─ Header 58 (rail 52)
│  ├─ BrandMark 28 r8
│  ├─ BrandText (name 12/15, plan 10/15)
│  └─ ChevronsUpDown 14
├─ Search 32 (rail: none)            // 256 x 32 r8 #F5F5F5
├─ Nav 572 (gap 12 / 4, padding 12)
│  ├─ NavGroup (label 27 + items gap 2)
│  │  └─ NavItem 32 h r8 gap 8 pad 8
│  │     ├─ icon 16
│  │     ├─ label 12
│  │     ├─ CountBadge 20 r999
│  │     └─ Chevron 14 (collapsible)
│  └─ NavSubItem 28 h, indent 36
└─ Footer 58 (rail 61)
   ├─ Divider
   └─ Account 57 (avatar 28, name 12, email 11, chevrons 14)
```

API:

```ts
type SidebarProps = {
  brand: { name: string; plan?: string; mark: ReactNode; href?: string };
  groups: NavGroup[];
  footer?: { name: string; email: string; avatar?: string; menu?: ReactNode };
  defaultCollapsed?: boolean;
  collapsible?: boolean;               // icon rail
  search?: boolean | { placeholder?: string; shortcut?: string };
  width?: 280 | 248;                   // expanded
  activePath?: string;
};

type NavGroup = { label?: string; items: NavItem[] };

type NavItem = {
  label: string;
  href?: string;
  icon?: LucideIcon;
  count?: number;
  badge?: ReactNode;
  children?: { label: string; href: string; badge?: ReactNode }[];
  match?: "exact" | "prefix";
};
```

Rules learned from the samples:
- active item = `#F5F5F5` background, same radius, no accent bar.
- collapsed rail = icon only, 32 × 32, tooltip on hover, no group labels, spacer before the support item.
- rail keeps the avatar footer, drops name/email.
- nav is the only scroll container; header and footer are pinned.

### 2.2 TopBar (3 skins, one component)

```ts
type TopBarProps = {
  variant: "app" | "page" | "minimal";
  left?: ReactNode;                    // panel toggle + divider + breadcrumbs
  center?: ReactNode;
  right?: ReactNode;                   // search, notifications, help, divider, account
  sticky?: boolean;
  height?: 56 | 60 | 64;
};
```

Companions:

| Component | Spec |
| --- | --- |
| `Breadcrumbs` | 13 px, gap 5, chevron 12, last item `#171717`, truncate middle |
| `GlobalSearch` | 160–220 w, 28–32 h, r7/8, `#F5F5F5`, icon 13, `⌘K` kbd |
| `NotificationButton` | 28–32 square, r7/8, dot 6–7 r999 `#DC2626` with white ring |
| `AccountMenu` | avatar 26–30 + chevron; popover 252 w: head 42 (avatar 28 + name/email), items 30 h, hints, log out destructive |
| `PageHeader` | title 24 / subtitle 13 / meta / actions; padding 24 × 20 |
| `TabBar` | underline indicators 2 px, 20–24 gap, optional count |

### 2.3 AppShell

```tsx
<AppShell
  sidebar={<Sidebar ... />}
  topbar={<TopBar variant="app" ... />}
  layout="classic" | "inset"        // sidebar full height vs global bar over body
  breadcrumbs={[...]}
>
  {children}
</AppShell>
```

Both layouts are in the file: classic (sidebar full height, top bar inside the main column) and inset
(global top bar across the full width, sidebar below it).

---

## 3. `patterns/` — page framing

### 3.1 PageHeader

```
[ back link 13 ]                              [ actions 32 h ]
Title 22-26                                     Import | Export | Create
Subtitle 13 muted
[Meta: 12 muted, icon 12]     [Tabs 30-36]
────────────────────────────────────────────── divider
```

API: `{ title, subtitle?, back?, meta?, actions?: Action[], breadcrumbs?, tabs? }`.

### 3.2 StatusTabs (segmented control with counts)

Observed: container `#F5F5F5` r8 padding 2, active segment white r6 shadow-xs, items 24 h, gap 5,
count 12 muted; trailing divider and `Archive` item with icon.

API: `{ items: { value, label, count?, icon? }[], value, onChange, trailing?: ReactNode }`.

### 3.3 Toolbar

Observed order: search 240 × 30 → Filters button (icon + label + count badge) → sort split
(main 106 + divider + chevron 28) → spacer → view toggle (2 × 28 in 56 × 28 r7).

API: `{ search?, filters?: { count }, sort?: { value, options, onChange }, view?: { value, onChange } }`.

### 3.4 ViewToggle / SegmentedTabs

One primitive, used by toolbar (list/grid), tabs (segmented), and status filters.

### 3.5 PaginationStrip

`Showing 1–15 of 1,284` + controls (28 h, gap 4, current page outlined) + ellipsis. Compact variant 26 h.

---

## 4. `patterns/` — data

### 4.1 DataTable

Anatomy from `Index page / Customer tab`:

| Part | Spec |
| --- | --- |
| Container | white, r10–12, border `#E5E5E5`, overflow hidden |
| Head | 28–32 h, `#FAFAFA`, border-bottom, uppercase 11 tracking-wide |
| Row | 48 h, divider `#EDEDED`, hover `#FAFAFA` |
| Selection | checkbox 14 r4, header select-all indeterminate |
| Identity cell | avatar 28 + name 13 + email 12 muted, gap 9 |
| Status cell | pill 18, padding 7, 11 medium |
| Actions cell | 26 × 26 icon buttons r6, gap 4 |
| Empty | centered icon + title + hint + action |

API:

```ts
type DataTableProps<T> = {
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T) => string;
  selectable?: boolean;
  onSelectionChange?: (ids: string[]) => void;
  rowActions?: (row: T) => ReactNode;
  density?: "default" | "compact";
  loading?: boolean;
  empty?: EmptyStateProps;
  stickyHeader?: boolean;
};
```

Do not hard-code columns. Column renderers are functions; the "module" supplies them.

### 4.2 GridCard / ResourceCard

195 × 108 reference (r10): 2 px accent line (status tone), body 12 padding gap 12, top row
(avatar 26 + name 13 + status 15), meta row (plan tag 15 r4 + "Since …" 11), divider, footer 28
(actions gap 12, icon 12). Used by every "grid view".

### 4.3 StatCard

254 × 77 r10, padding 16 × 12, gap 4: label 12 muted, value 21, note 12 muted. Grid: 4-up, gap 16
(or `repeat(auto-fit, minmax(220px,1fr))`).

### 4.4 Panel

The workhorse container: r10–12, white, 1 px border, header 16–20 padding (title 13–16, subtitle 12,
optional action/link), body, divider, footer note. Variants: `plain`, `inset` (`#FAFAFA` body),
`flush` (no padding for tables), `collapsible`.

### 4.5 RecordHeader

44–56 h: avatar 44, name 22–23 + status pill, subtitle 13 (`email · plan · since`), actions right.
On mobile it stacks (avatar + text, buttons full width).

### 4.6 ActivityFeed / ActivityLog

* Feed item: avatar 22, action 12, time 11 muted, gap 9, 24 h.
* Log table: 4 columns (when 140, actor 260, event flex, reference 180), rows 34 h, avatar 18,
  chips filter row above, pagination footer 48.

API: `{ items: { id, actor, action, target?, time, avatar?, meta? }[], layout: "feed" | "table", filter? }`.

### 4.7 EmptyState

Icon 40 in muted circle, title 14 medium, body 12 muted, optional action. Not drawn explicitly, but every
table/grid needs it; keep it in the kit.

---

## 5. `patterns/` — forms

### 5.1 FormPage scaffold

```
BackLink 13
Title 22 + subtitle 13
┌ FormCard r10 ───────────────────────────┐
│ Section header 35 (title 13 + note 12)  │
│ Grid (columns configurable, gap 12)     │
│   Field (label 12, input 30, hint 11)   │
├ divider ────────────────────────────────┤
│ Section …                               │
└─────────────────────────────────────────┘
Hint 12 muted                 [Cancel] [Save draft] [Create]
```

API: `{ sections: { title, note?, columns: 1|2|3|4, fields: FieldDef[] }[], footer: { hint?, actions } }`.
`FieldDef` covers text, textarea, select, combobox, checkbox, radio, switch, date, file, custom.

### 5.2 Field states

`default`, `focus` (border `#171717` 1.5), `invalid` (`#DC2626`, hint red), `disabled`, `readOnly`.
Required marker is a red `*`; hints 11 muted; errors replace hints (do not stack both).

### 5.3 ConfirmDialog

400 × 180, r12, 18 padding, 12 gap: icon 32 circle, title 16, body 12 muted, optional typed-confirmation
field, footer right-aligned. Destructive button `#DC2626` (hover `#B91C1C`), not black.

API: `{ open, title, description, confirmLabel, tone, requireTyped?: string, onConfirm, onCancel }`.

### 5.4 FilterDialog

340 × 185 reference: header 16 + close 13, sections (label 12 uppercase + checkbox rows 14), divider,
footer Reset (left) / Cancel / Apply (right). For >6 facets, switch to a sheet with grouped sections and
a sticky footer; keep the API identical.

### 5.5 SortMenu

Popover 200 w, r8, padding 4, items 25 h r6, gap 1, check on the active item, optional divider and
"Last active". API: `{ value, options: { value, label, group? }[], onChange }`.

---

## 6. `patterns/` — profile & security

| Component | Anatomy |
| --- | --- |
| `ProfileDetailsPanel` | header (title/subtitle + Edit), divider, avatar block (72 or 80), 2–3 rows of label/value pairs, dividers, footer note. Edit state swaps values for inputs and adds save/cancel |
| `SecurityPanel` | header (title/subtitle + strength badge), divider, action rows 54 (icon 30 r8, title 13, subtitle 12, badge, button) for password / MFA / sessions |
| `PasswordPanel` | current + new + confirm, strength meter, requirement checklist, footer note ("signs out other sessions") |
| `PasswordStrength` | 4 segments / bar + label + checklist (length, mixed case, number, symbol) |
| `MFASetupDialog` | QR block, secret + copy, 6-box OTP, recovery codes grid (10 codes), copy/download |
| `MFAActiveDialog` | method row, recovery codes, disable (destructive) |
| `SessionManager` | 600 × 443: current device card, other devices list (icon, device, location, last active, revoke), "revoke all" |
| `AccountPopover` | 252 w: head 42, items 30 (icon 13, label, hint, check), dividers, log out |

---

## 7. `templates/` — page templates

| Template | Composition | Props |
| --- | --- | --- |
| `IndexTemplate` | AppShell → PageHeader(actions) → MainTabs → StatusTabs → Toolbar → DataTable \| Grid → Pagination | `{ title, subtitle, actions, tabs, statuses, toolbar, columns, data, view, rowActions }` |
| `DetailTemplate` | AppShell → RecordHeader → DetailTabs → StatsStrip → Split(Left panels, Right panels) | `{ record, tabs, stats, sections, aside }` |
| `FormTemplate` | AppShell → PageHeader(back) → FormCard(sections) → FormFooter | `{ title, subtitle, back, sections, footer }` |
| `ProfileTemplate` | AppShell → PageHeader → ProfilePanel → SecurityPanel (+ dialogs) | `{ profile, security }` |
| `SettingsTemplate` | AppShell → PageHeader → stacked panels (theme, accent, tokens) | `{ sections }` |
| `AuthTemplate` | `layout: split \| centered \| dark \| showcase` → BrandPanel + FormPanel (+ Aside) | `{ brand, form, aside, footer, theme }` |

Full anatomy and measurements in `04-page-templates.md`.

---

## 8. Auth components (`patterns/auth`)

| Component | Notes |
| --- | --- |
| `AuthSplit` | 600/840 at 1440; 520/760 and 560/720 at 1280; form column 376 or 320 |
| `BrandPanel` | dark `#0A0A0A`, 40 padding, wordmark, headline 34/30, body 13 `#A3A3A3`, quote card, trust footer |
| `Wordmark` | mark 28 r8 + name 16 medium; scale 24 for compact |
| `AuthHead` | title 26–30, subtitle 13, optional step eyebrow |
| `SocialRow` | 2–3 provider buttons, same height as input (38–42) |
| `DividerRow` | line + "or" label 11 uppercase |
| `Stepper` | 3 steps, 16 h, active filled, done check, connector 24 |
| `OTPInput` | 6 boxes 44–48, gap 8, focus ring, paste support, error state, resend timer |
| `PasswordField` | input + eye toggle, optional strength + checklist |
| `PasswordStrength` | 4 bars + label; meets/does not meet list (11, check/x) |
| `TrustNote` | icon 12–13 + 11–12 muted text |
| `AuthAside` | recovery steps / tips / checklist panel, 400 w |
| `BackLink` | chevron 13 + label 12, 32 h hit area |

---

## 9. What the kit must expose as config, not code

```ts
// nav
const nav: NavGroup[] = [...]

// table
const columns: ColumnDef<Customer>[] = [...]

// form
const sections: FormSection[] = [...]

// page chrome
const page = { title, subtitle, breadcrumbs, actions, tabs }

// auth
const flow = { layout: "split", steps: ["email", "otp", "reset"] }
```

If a consumer has to edit a pattern component to add a column, a nav entry, or a field, the API is wrong.

---

## 10. Deliberate exclusions

- Permission matrix rendering (domain logic, not a primitive).
- Chart wrappers (ApexCharts page) — add later as `patterns/charts` only if the kit needs dashboards.
- Marketing sections (minimal top bar references a landing page, but no landing page is designed).
- The `Nova` autodocs frames (documentation furniture, not UI).
