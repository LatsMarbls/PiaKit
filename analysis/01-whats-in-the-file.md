# React + shadcn Starter Kit — analysis of `Boilerplates v1.fig`

Source: `C:\Users\latre\Downloads\Boilerplates v1.fig` (18.1 MB, exported 2026-12-01, Figma format v106).
Decoded locally: 57 pages, 50,649 nodes, 39,888 image blobs.

This document covers only what you asked for: the **Starter Kit** and **Boilerplates** pages, read as a
component inventory (not as a set of screens to copy).

Companion docs:

| File | Contents |
| --- | --- |
| `02-reusable-components.md` | The component catalog, layer by layer, with props and priorities |
| `03-design-tokens.md` | Measured colour / type / radius / shadow / sizing values and a `@theme` draft |
| `04-page-templates.md` | Index / Detail / Form / Profile / Auth template anatomy and slot contracts |
| `05-build-plan.md` | Repo structure, build order, acceptance criteria |
| `reference/` | Raw decoded outlines (`tree-outline.txt`, per-sample dumps, variant lists) |

---

## 1. What the file actually is

The file is a **design system + two reference galleries**, not an app design. Five page groups:

| Group | Pages | What it holds |
| --- | --- | --- |
| Foundations | Colors, Typography, Icons, Shadows | Tailwind v4.2 raw palettes, type scale, Lucide set, elevation scale |
| shadcn library ("Nova") | 24 pages: Accordion, Alert, Aspect Ratio, Alert Dialog, Avatar, Badge, Breadcrumb, Checkbox, Button & Icon Button, Card, Collapsible, Combobox, Dialog, Field, Input & Input Group, Kbd, Label, Pagination, Popover, Radio, Scroll Area, Select & Combobox, Separator, Spinner, Switch, Table, Tabs, Textarea, Tooltip, Dropdown Menu | The primitive layer with full variant matrices |
| OC extras | Backdrop, Decorative Icon | Auth/marketing decoration |
| Charts | Line, Area, Column, Mixed, Pie, Radial | ApexCharts samples (out of scope for the kit) |
| **Galleries** | **Starter Kit**, **Boilerplates** | The two pages you asked about |

The two gallery pages together hold **7,497 nodes**, of which **4,115 are FRAMEs** and only **2 are INSTANCEs**.
That is the single most important fact in this analysis: the galleries are **flattened spec sheets**, not a
component library. Nothing inside them is linked. So the kit cannot be "extracted" by copying; it has to be
**re-derived** from the repeated anatomy, then normalised.

---

## 2. `Starter Kit` page

Header copy in the file:

> "Reusable authentication screens for every admin build. Email sign-in only — no public sign-up — plus the
> MFA step and the invite flow."
>
> "Console shell. Sidebar with Admin, Roles and Permissions; top bar holds search, the notification bell and the
> profile menu with name and email."
>
> "Access control. Roles index, the role show with a read-only permission panel, the role edit screen with an
> inline name field and tickable permission matrix."

It is **16 screens at 1440 × 900**, arranged in three groups.

### 2.1 Authentication (6 screens)

All share the same split layout: **brand panel 600 px / form panel 840 px**, page 1440 × 900, form column 376 px.

| Screen | Form content |
| --- | --- |
| 01 Login — split | Head, email + password fields, remember row, primary CTA, trust note |
| 02 Login — MFA code | Back link, icon, head, 6-box code, verify CTA, alt methods |
| 03 Forgot — send email | Back link, stepper, head, email field, CTA, note |
| 04 Forgot — verify code | Back link, stepper, head, 6-box code, CTA, alt methods |
| 05 Forgot — reset | Stepper, head, 3 password fields, CTA, sign-out footer |
| 06 Accept invite — set password | Invitee card, head, 3 password fields, CTA, expiry note |

Recurring sub-components: `Wordmark`, `Brand mark`, `Pitch/Recovery` block with headline + body + feature list,
`Foot` with shield icon, `Stepper`, `OTP`, `Password field with reveal`, `Link row`, `Note`.

### 2.2 Console shell (5 screens)

Page 1440 × 900. **Sidebar 248 px, top bar 60 px, content 1192 px.**

| Screen | Content |
| --- | --- |
| 01 Profile | Page header, `Panel / Profile details` (216 h), `Panel / Security` (269 h) |
| 02 Preferences | Page header, `Panel / Theme` (235 h), `Panel / Accent` (103 h), `Panel / Tokens` (59 h) |
| 03 Admins index | Page header, `Tabs / Main`, `Status row`, `Toolbar`, `Table` (542 h), `Pagination` |
| 04 Admins index — grid | Same, `Card grid` (312 h) replacing the table |
| 05 Roles index | Page header with create action, tabs, search, table, pagination |

Plus a detached `Modal / Invite a member` sample (460 × 491).

### 2.3 Access control (5 screens)

Same shell, denser content: `Role show` with read-only permission panel, `Role edit` with inline name field and
tickable matrix, `Role create`, `Permissions` index, `Permission matrix`.

### 2.4 Measured shell values

| Element | Value |
| --- | --- |
| Sidebar width | 248 |
| Sidebar brand | 56 h, border-bottom, mark 28 r8, name 12, plan 10 muted |
| Sidebar search | 228 × 28, r7, `#F5F5F5`, icon 13, placeholder 11 |
| Nav group label | 26 h, 11 medium, `#8E8E8E` |
| Nav item | 228 × 32, r7, gap 8, padding 8, icon 16, label 12 |
| Nav item active | `#F5F5F5` background |
| Sidebar footer | 54 h, divider + account 46 h, avatar 26 |
| Top bar | 60 h, white, border-bottom `#E5E5E5` |
| Top bar inner | 18 px padding, icon 15, divider 1 × 16, breadcrumb 13, search 160 × 28 r7, bell 15, avatar 26 |
| Page header | 1144 × 46, title 24–26 medium, subtitle 13 muted |
| Content | 20 px padding, 16 px vertical gap |
| Panel | r12, white, border `#E5E5E5`, padding 20 |
| Primary button | `#171717`, white 13 medium, 42 h, r8 |
| Secondary button | white, border `#E5E5E5`, 32 h, r7 |
| Input | 42 h, r8, white, border `#E5E5E5`; focus `#171717` 1.5 |
| Badge | 16 h, r999, 10–11 medium |
| Success status | bg `#F0FDF4`, border `#BBF7D0`, text `#15803D` |
| Modal | 460 × 491, r12, shadow-32 |

---

## 3. `Boilerplates` page

Header copy, verbatim:

> "App shell patterns assembled from the internal components. Rows are composition samples, not sanctioned
> system components."

That note is correct and it matters: the page is a **pattern catalogue**, not the component source of truth.
The source of truth is the shadcn/Nova page set.

There are **7 pattern families / 26 samples**, all drawn at 1280 × 720.

### 3.1 App Sidebar (3 samples)

* **Expanded** (280 × 720): header 58 (brand mark 28 r8, name 12, plan 10), search 32, nav 572 with three groups
  (Platform, Insights, Settings), footer 58 (divider + account).
* **Collapsed rail** (64 × 720): header 52, icon items 32 × 32, gap 4, spacer, footer avatar 28.
* **Nav item states**: default, hover, active (with count badge), collapsible (trigger 32 + sub-items 28, indent 36).

### 3.2 App Top Bar (3 samples)

* **App header** (1280 × 56): `Left` = panel toggle 28 + divider + breadcrumbs; `Right` = search 220 × 32 r8,
  notifications 32 with dot, help 32, divider, account 46 × 28 (avatar 28 + chevron).
* **Page header with tabs** (1280 × 119): title row 76 (24 / 20 padding, title + subtitle + actions),
  tabs row 42 (36 h tabs, 2 px indicator), divider.
* **Minimal** (1280 × 64): brand 24 + wordmark, nav links 32 h r6, CTAs.

### 3.3 App Shell (2 samples)

* **Classic** 1280 × 720: sidebar 260 full height + main 1020 (top bar above content only).
* **Inset** 1280 × 720: global top bar 56 full width, body 664 with sidebar beneath it.

### 3.4 Index Page (4 samples)

* **List** (1280 × 720): sidebar 224, main 1056, top bar 52, content 20 px padding / 14 gap.
  Page header 36 (title 21 + subtitle 13 + 3 actions), tabs 30, status row 28 (segmented control 312 × 28,
  counts), toolbar 30 (search 240, Filters with count badge, sort split 135 × 29, view toggle 56 × 28),
  table 1016 (head 28, rows 48, checkbox 14, identity avatar 28, status pill 18, actions 26 × 26), pagination 28.
* **Grid**: same shell, 7 cards 195 × 108 (r10, 2 px accent line, body 12 padding, status 15, plan tag, since,
  footer 28 with 3 inline actions).
* **Filters modal**: 340 × 185, r12, 16 padding, 12 gap, checkbox rows 14, footer Reset / Cancel / Apply.
* **Sort menu**: popover 200 × 165, r8, 4 padding, items 25 h r6 gap 1, divider, "Last active".

### 3.5 Detail Page (4 samples)

* **Show / Record detail**: record header 44 (avatar 44, name 23 + status pill 16, subtitle 13, 2 actions),
  detail tabs 30, stats strip 4 × 254 × 77, split 620 / 380 gap 16.
  Left: `Panel / Details` r10 with 6 label/value rows 27 h, `Panel / Projects` nested table.
  Right: `Panel / Activity` feed (avatar 22, action 12, time 11), `Panel / Notes`.
* **Activity Log**: chips row 26, search 200 × 28, log table 1016 (head 29, rows 34, 4 columns, pagination 48).
* **Create form**: form header 57 (back link 13, title 22, subtitle 13), form card 1016 r10 with 3 sections
  (section header 35, grid 16 padding, fields 232 wide, inputs 30 h r7, hints 11), form footer 58.
* **Delete confirmation**: 400 × 180, r12, 18 padding, header with icon 32 + title/body, typed confirm field,
  footer Cancel / destructive Delete.

### 3.6 Profile Page (3 samples)

* **View**: page header 39, `Panel / Profile details` (avatar 72, 3 rows of 2 fields, dividers, footer note),
  `Panel / Security` with 3 action rows 54 (icon 30 r8, title 13, subtitle 12, badge + button).
  Detached `Account popover` 252 × 156 (head 42, items 30, hints, log out).
* **Edit**: same panel in edit state, avatar block 64, inputs, verified badge, save/cancel.
* **Change password + security modals**: password panel 664 × 511 (current / new / confirm, strength meter,
  requirement checklist), `Modal / Set up MFA` (QR area, secret, 6-box OTP, recovery codes, copy action),
  `Modal / MFA active` (method, recovery codes grid, disable), `Modal / Session manager` 600 × 443
  (this device vs other devices, per-session revoke, revoke all).

### 3.7 Auth Page (7 samples)

| Layout | Structure |
| --- | --- |
| Split brand | 520 brand / 760 form, 40 padding, quote card, social + SSO, email form |
| Centered card | 720 backdrop with 380 × 448 card r14 padding 28, footer link |
| Dark | 720 backdrop, 344 form column, focused field, passkey callout, legal footer |
| Showcase | 560 form / 720 visual, 2 × 2 product tiles, quote |
| Forgot — send | 520 / 760 with 3-step explainer |
| Forgot — verify | 720 backdrop, 420 × 425 card, 6-box OTP, resend |
| Forgot — reset | 800 / 480, stepper, strength meter, checklist, tips |

---

## 4. What repeats (the actual component vocabulary)

Grouped by how often the anatomy recurs across both galleries:

**Shell**: Sidebar (expanded / rail / dense), Brand block, Search wrapper, Nav group, Nav item (default /
hover / active / collapsible / sub-item / count badge), Sidebar footer account, Top bar (app / page / minimal),
Panel toggle, Breadcrumbs, Global search with kbd hint, Notification button with dot, Account menu, Divider.

**Page framing**: Page header (title / subtitle / meta / actions), Main tabs (underline + indicator),
Status segmented tabs with counts, Archive tab, Toolbar (search / filters / sort split / view toggle),
Pagination (range + page buttons + ellipsis).

**Data**: Table (head, checkbox column, identity cell, status cell, action cell, nested table),
Grid card (accent line, identity, status, plan tag, since, footer actions), Stat card, Empty state.

**Detail**: Record header (avatar / name / status / subtitle / actions), Detail tabs, Stats strip,
Panel (header / body / footer), Label-value row, Activity feed, Activity log table, Notes, Chips.

**Forms**: Form header (back link / title / subtitle), Form card, Section header with note, Field grid,
Field (label row / required / input / hint / error), Input, Select, Textarea, Checkbox, Radio, Switch,
Form footer (hint + cancel / draft / submit).

**Overlays**: Modal (header / divider / body / footer), Confirm dialog with typed confirmation,
Filter modal, Sort popover, Dropdown menu with group labels and shortcuts, Tooltip, Account popover,
Invite member modal, MFA dialogs, Session manager.

**Profile / security**: Profile details panel (view + edit), Security action row, Change password panel,
Password strength meter, Requirement checklist, MFA setup (QR + secret + OTP + recovery codes),
MFA active, Session list.

**Auth**: Auth split layout, Brand panel, Wordmark + mark, Pitch block, Feature list, Trust footer,
Social/SSO row, Divider row, Form head, Email field, Password field with reveal, Remember row,
Primary CTA, Alt methods, Stepper, 6-box OTP, OTP countdown, Back link, Invitee card.

---

## 5. Directly reusable vs. must be normalised

### Reusable as-is (stable anatomy, no domain coupling)

`Button`, `IconButton`, `Input`, `Field`, `Select`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Badge`,
`Avatar` + stack, `Tabs` (underline / segmented), `Breadcrumb`, `Pagination`, `Kbd`, `Spinner`, `Separator`,
`Tooltip`, `DropdownMenu`, `Dialog`, `Table`, `Card`, `Collapsible`, `Accordion`, `Alert`.

### Reusable after normalisation (the file contradicts itself)

| Conflict | Observed | Normalise to |
| --- | --- | --- |
| Sidebar width | 224, 248, 260, 280 | 280 expanded / 64 rail / 248 dense |
| Top bar height | 52, 56, 60, 64 | 56 app, 60 console, 64 marketing |
| Control radius | 6, 7, 8, 9, 10, 12 | 6 (xs/icon), 8 (control), 10 (card), 12 (panel/modal) |
| Control height | 26, 28, 30, 32, 34, 36, 42 | 26 xs, 30 sm, 32 md, 36 lg, 42 auth/hero |
| Page title | 19, 20, 21, 22, 24, 26 | 24 (console), 22 (dense), 26 (marketing) |
| Font family | Inter in screens, Geist in foundations | Geist Sans + Geist Mono, or Inter; pick one |
| Status vs Badge | two pill systems, same visual | one `Badge` with `status` tone |
| Tab variants | underline, segmented, status pill, count | three explicit components, one shared item |

### Do **not** put in the kit

Customer/role/permission domain data, the permission matrix logic, specific copy, chart modules,
the 4 hard-coded dashboard compositions, and any page that only exists to demo a domain
(Customers, Roles, Admins). They are examples, not primitives.

---

## 6. Three structural insights that should drive the build

1. **The kit needs a pattern layer, not just primitives.** shadcn already gives you the primitives. The value in
   this file is the repeated composition: *page header + tabs + status row + toolbar + data view + pagination*,
   *record header + tabs + stats + split panels*. Ship those as first-class components with slots, otherwise every
   project re-assembles them by hand.

2. **Pages should be configuration, not markup.** The samples vary by ~10 pieces of data per page. Model them as
   `PageHeaderConfig`, `NavGroup[]`, `ColumnDef<T>[]`, `FieldDef[]`, `StatItem[]`, `ActivityItem[]`. The templates
   then render from props; the "module" is only a route + data source.

3. **A separate `@acme/patterns` layer keeps the UI library honest.** `ui/` must stay copy-pasteable shadcn code
   (no app knowledge). `patterns/` may know about routing, breadcrumbs, tables, and forms. `templates/` may know
   about a page type. Mixing all three is what makes starter kits unmaintainable.

---

## 7. Verdict

The two galleries give you a **complete, measured catalogue of an admin product's chrome**:
7 shell families, 16 reference screens, 26 composition samples, and a primitive library with full variant
matrices. What they do not give you is reusable code structure: 4,115 frames and 2 instances means the page is a
picture of consistency, not an implementation of it.

Build order that follows from the file (details in `05-build-plan.md`):

```
tokens → primitives (shadcn + Nova deltas) → shell (sidebar / top bar / shell)
→ page framing (page header / tabs / toolbar / pagination)
→ data (table / grid / stats / panels) → forms + overlays
→ templates (index / detail / form / profile / settings)
→ auth (layout + flow blocks) → reference app (screens become examples)
```
