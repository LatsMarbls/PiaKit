# Page templates

Six templates cover all 16 Starter Kit screens and all 26 Boilerplates samples. Each is a `layout + slots`
component; the consumer supplies data, never markup.

Shared numbers: content padding 20, content gap 14–16, page header 36–46, tabs 28–30, toolbar 28–30,
card radius 10, panel radius 12, border `#E5E5E5`, muted text `#737373`.

---

## 1. `IndexTemplate`

Used by: Admins index, Admins grid, Roles index, Permissions, Customers list, Customer grid.

```
┌ Sidebar 248/280 ─┬ Top bar 60 / Breadcrumbs · Search · Bell · Account ────────────┐
│                  │                                                                │
│  Brand           │  Page header 36                     [Import] [Export] [Create] │
│  Search          │  Customers                                                     │
│  Nav groups      │  Customer records with plan, status and last activity …        │
│                  │                                                                │
│                  │  Tabs 30   Customer │ Activity Log                             │
│                  │  ───────────────────────────────────────────────               │
│                  │  Status tabs 28  ( All 1,284 · Active 1,102 · Pending 158 │     │
│                  │                                     Archive )                  │
│                  │                                                                │
│                  │  Toolbar 30  [Search…] [Filters 2] [Sort: Newest ▾] [▦|☰]     │
│                  │                                                                │
│                  │  ┌ Table r10 ─────────────────────────────────────────────┐   │
│                  │  │ ☐  CUSTOMER        STATUS   PLAN   SINCE    ACTIONS     │   │
│                  │  │ ─────────────────────────────────────────────────────── │   │
│                  │  │ ☐ (JL) June Lee   Active   Ent.   Jan 12   ◉ ✎ ⌸       │   │
│                  │  │ ☐ (OP) Owen Park  Pending  Team   Feb 03   ◉ ✎ ⌸       │   │
│                  │  └────────────────────────────────────────────────────────┘   │
│                  │  Showing 1–15 of 1,284                      ‹ 1 2 3 … 129 ›   │
│  Footer account  │                                                                │
└──────────────────┴────────────────────────────────────────────────────────────────┘

Grid variant: the table is replaced by cards 195×108 (2 px accent line, avatar 26, name 13, status,
plan tag, since, footer icons), 7 per row at 1440, auto-fit at smaller widths.
```

```ts
type IndexTemplateProps<T> = {
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  actions?: Action[];                  // [{ label, icon, variant, onClick }]
  breadcrumbs?: Crumb[];

  tabs?: TabItem[];                    // main tabs
  statuses?: StatusTab[];              // segmented, with counts + optional archive
  status?: string;
  onStatusChange?: (v: string) => void;

  toolbar?: {
    search?: { value: string; onChange: (v: string) => void; placeholder?: string };
    filters?: { count: number; onClick: () => void; onReset?: () => void };
    sort?: { value: string; options: SortOption[]; onChange: (v: string) => void };
    view?: { value: "list" | "grid"; onChange: (v: "list" | "grid") => void };
  };

  view?: "list" | "grid";
  columns?: ColumnDef<T>[];
  data: T[];
  rowActions?: (row: T) => ReactNode;
  renderCard?: (row: T) => ReactNode;

  selection?: { enabled?: boolean; onChange?: (ids: string[]) => void };
  pagination?: { page: number; pageSize: number; total: number; onPageChange: (p: number) => void };
  loading?: boolean;
  empty?: { title: string; description?: string; action?: ReactNode };
};
```

Ordering and spacing are fixed by the template: header → tabs → status → toolbar → view → pagination.
That order is consistent across every index sample in the file.

**States**: loading (skeleton rows), empty, filtered-empty ("Clear filters"), selection bar
(`n selected · Archive · Delete` replaces toolbar when selection > 0).

---

## 2. `DetailTemplate`

Used by: Show / Record detail, Activity Log, Role show, Profile (view), Permissions detail.

```
Page header (RecordHeader 44)
(avatar 44)  June Lee  [Active]            [Archive] [Edit customer]
             june@acme.com · Enterprise · Customer since Jan 12, 2024

Tabs 30  Information │ Activity Log
──────────────────────────────────────────────

Stats 4 × 254×77 r10
┌ Total spend ┐ ┌ Projects ┐ ┌ Seats   ┐ ┌ Last active ┐
│ $48,200     │ │ 12       │ │ 24      │ │ 2h ago      │
│ Lifetime…   │ │ 4 active │ │ of 30   │ │ Jun 18 …    │
└─────────────┘ └──────────┘ └─────────┘ └─────────────┘

Split 620 / 380, gap 16
┌ Details r10 ──────────────┐   ┌ Recent activity r10 ──────┐
│ Full name        June Lee │   │ (JL) Upgraded to Ent. 2h  │
│ Email     june@acme.com   │   │ (MS) Added Mia …  Yest.   │
│ Company       Acme Inc.   │   └───────────────────────────┘
│ Plan         Enterprise   │   ┌ Notes r10 ────────────────┐
│ Billing    acct_1P4xZ2    │   │ Renewal call booked …     │
│ Customer ID cus_QN7dRk42  │   └───────────────────────────┘
└───────────────────────────┘
┌ Projects r10 ─ nested table: PROJECT · STATUS · OPENED ───┐
└───────────────────────────────────────────────────────────┘
```

```ts
type DetailTemplateProps<T> = {
  header: {
    avatar?: string | { fallback: string };
    title: string;
    status?: { label: string; tone: Tone };
    subtitle?: string;
    actions?: Action[];
    back?: { label: string; href: string };
  };
  tabs?: TabItem[];
  stats?: { label: string; value: string; note?: string }[];
  sections: DetailSection[];           // { type: "fields" | "table" | "feed" | "notes" | "custom", ... }
  aside?: DetailSection[];
  breadcrumbs?: Crumb[];
};
```

Rules: stats are 4-up by default, 2-up under 1024, 1-up under 640. The split is 620/380 at 1280 and
stacks under 1024. Panels never nest borders (the nested table sits flush inside its panel).

**Activity Log variant**: record header + tabs + chip filters (`All · Billing · Access · Settings`) +
search + log table (when 140, actor 260, event flexible, reference 180, rows 34) + pagination 48.

---

## 3. `FormTemplate`

Used by: Create customer, Role create/edit, Preferences, Change password (embedded).

```
← Customers
Create customer
Add a new record to the Customers list. Required fields are marked.

┌ Form card r10 ──────────────────────────────────────────────────────┐
│ Customer details                                       Who they are  │ 35
├─────────────────────────────────────────────────────────────────────┤
│  First name *            Last name *                                 │ grid 4-up
│  [ June            ]     [ Lee             ]                         │
│  Email *                                                            │
│  [ june@acme.com   ]                                                │
│  Used for sign-in and receipts                                      │
├─────────────────────────────────────────────────────────────────────┤
│ Plan & billing                                    Commercial terms   │
├─────────────────────────────────────────────────────────────────────┤
│  Plan *   Billing account   Seats   Customer ID                      │
├─────────────────────────────────────────────────────────────────────┤
│ Status & notes                                            Optional   │
├─────────────────────────────────────────────────────────────────────┤
│  Notes                                                              │
│  [ textarea                                                       ]  │
└─────────────────────────────────────────────────────────────────────┘
Changes are saved to the Customers index immediately.   [Cancel] [Draft] [Create customer]
```

```ts
type FormTemplateProps = {
  back?: { label: string; href: string };
  title: string;
  subtitle?: string;
  breadcrumbs?: Crumb[];
  sections: {
    title: string;
    note?: string;
    columns?: 1 | 2 | 3 | 4;
    fields: FieldDef[];
  }[];
  footer?: {
    hint?: string;
    actions: Action[];                 // Cancel / Draft / Submit
    sticky?: boolean;
  };
  onSubmit?: (values: Record<string, unknown>) => void;
};

type FieldDef = {
  name: string;
  label: string;
  type: "text" | "email" | "password" | "number" | "textarea" | "select" | "combobox" | "checkbox" | "radio" | "switch" | "date" | "file";
  required?: boolean;
  hint?: string;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  span?: 1 | 2 | 3 | 4;
};
```

**States**: default, submitting (submit button `loading`, fields disabled), invalid (field-level error,
focus moves to first error), dirty (optional "unsaved changes" guard), read-only (label/value rows instead
of inputs, same grid).

Grid behaviour: 4 columns at ≥1280, 2 at ≥768, 1 below. `span` handles full-width fields like notes.

---

## 4. `ProfileTemplate`

Used by: Profile (view), Profile (edit), Preferences.

```
Page header 39                          Signed in since Jun 18, 2024 · 09:41
Profile
Manage your personal details and keep your account secure.

┌ Profile details r12 ────────────────────────────────────────────────┐
│ Profile details                                    [Edit profile]    │
│ How your name and contact details appear to teammates.              │
├─────────────────────────────────────────────────────────────────────┤
│  (avatar 72)      First name      Last name                         │
│  Photo updated…   June            Lee                               │
│                   ─────────────────────────────────                 │
│                   Email address       Mobile number                 │
│                   june@acme.com ✓     +1 (415) 555-0134 ✓           │
│                   ─────────────────────────────────                 │
│                   Role   Member since   Status                      │
│                   Owner  Jan 12, 2024   [Active] [Email verified]   │
├─────────────────────────────────────────────────────────────────────┤
│ ⓘ Name and photo changes are visible to your workspace immediately. │
└─────────────────────────────────────────────────────────────────────┘

┌ Security r12 ───────────────────────────────────────────────────────┐
│ Security                                     🛡 Strong                │
│ Password, two-factor authentication and where you're signed in.     │
├─────────────────────────────────────────────────────────────────────┤
│ (key)     Password                    [Change password]             │
│           Last changed Mar 4, 2024 · 4 months ago                   │
├─────────────────────────────────────────────────────────────────────┤
│ (phone)   Multi-factor authentication   [Enabled]  [Manage]         │
│           Authenticator app · code required at every sign-in        │
├─────────────────────────────────────────────────────────────────────┤
│ (monitor) Session manager               [Manage sessions]           │
│           3 devices signed in · this device is macOS · Chrome       │
└─────────────────────────────────────────────────────────────────────┘
```

```ts
type ProfileTemplateProps = {
  profile: {
    mode: "view" | "edit";
    avatar?: string;
    hint?: string;
    fields: { label: string; value: ReactNode; verified?: boolean }[];
    meta: { label: string; value: ReactNode }[];
    footerNote?: string;
  };
  security: {
    strength?: { label: string; tone: Tone };
    rows: {
      icon: LucideIcon;
      title: string;
      subtitle: string;
      badge?: { label: string; tone: Tone };
      action?: Action;
    }[];
  };
};
```

Modals attached at this level: `ChangePasswordDialog`, `MFASetupDialog`, `MFAActiveDialog`,
`SessionManagerDialog`, `AccountPopover`. All are patterns, not template markup.

---

## 5. `SettingsTemplate`

Used by: Preferences screen.

```
Page header 40
Preferences

┌ Theme r12 ────────────────────┐  radio cards: Light / Dark / System
│ Preview swatch + label        │
├───────────────────────────────┤
┌ Accent r12 ───────────────────┐  swatch row: violet, slate, zinc, neutral (+ dark previews)
├───────────────────────────────┤
┌ Tokens r12 (#FAFAFA) ─────────┐  read-only key/value rows
└───────────────────────────────┘
```

```ts
type SettingsTemplateProps = {
  sections: {
    title: string;
    description?: string;
    content: ReactNode;               // usually RadioCardGroup / SwatchPicker / TokenList
    tone?: "default" | "inset";
  }[];
};
```

---

## 6. `AuthTemplate`

17 layouts collapse into one component with a `layout` prop and three slots.

### 6.1 Split (default, used by 6 Starter Kit screens)

```
┌────────────────────────────┬──────────────────────────────────────────┐
│ Brand 600                  │ Form 840                                 │
│ 40 padding                 │ 40 padding                               │
│                            │                                          │
│ ▣ Acme Admin               │ (back 32)                                │
│                            │   ┌ Form 376 ─────────────────────────┐  │
│ The back office your       │   │ Title 26                          │  │
│ team stops complaining…    │   │ Subtitle 13                       │  │
│ 420 body                   │   │                                  │  │
│                            │   │ Email *                           │  │
│ ▸ Feature one              │   │ [ input 42 ]                      │  │
│ ▸ Feature two              │   │ Password *          Forgot?       │  │
│ ▸ Feature three            │   │ [ input 42 .......... 👁 ]        │  │
│                            │   │ ☑ Remember    [Sign in → 42]      │  │
│ © 2024 Acme Inc.  Terms…   │   │ 🛡 Trust note                     │  │
│                            │   └──────────────────────────────────┘  │
└────────────────────────────┴──────────────────────────────────────────┘
```

| Prop | Values |
| --- | --- |
| `layout` | `split` \| `centered` \| `dark` \| `showcase` |
| `brand` | `{ name, mark, headline, body, features?, quote?, footer? }` |
| `form` | `{ back?, eyebrow?, title, subtitle?, children, footer? }` |
| `aside` | recovery steps, tips, checklist, product tiles (showcase) |
| `theme` | `light` \| `dark` (dark layout is scoped, not global) |

Widths: 600/840 at 1440; 520/760 at 1280; 560/720 for showcase; 800/480 for reset-password aside.
Form column 376 (376-wide fields) or 320 (compact centered card 380 × 448).

### 6.2 Centered

Backdrop (muted or dotted) → card 380 × 448 r14 padding 28 → form; footer link under the card.

### 6.3 Dark

Full dark backdrop → 344-wide form column, 20 gap, passkey callout, inline legal footer.

### 6.4 Showcase

Form panel 560 + visual panel 720: wordmark, form, 2 × 2 product tiles 268 × 125 r10, quote card.

### 6.5 Flow blocks

`Stepper` (3 steps), `OTPInput` (6 boxes, 44–48, gap 8, paste), `PasswordField` + `PasswordStrength`
(4 bars + checklist), `TrustNote`, `AltMethods`, `ResendTimer`, `InviteeCard`, `AuthAside`.

### 6.6 Auth flow state machine (from the Starter Kit)

```
login ──► mfa ──► console
  │
  ├──► forgot/send ──► forgot/verify ──► forgot/reset ──► login
  └──► invite/accept (token) ──► set password ──► mfa ──► console
```

No public sign-up anywhere in the file: the only account creation path is an invite. Keep that constraint
as the default; make sign-up opt-in.

---

## 7. Responsive contract (not designed in the file, required by the kit)

| Breakpoint | Behaviour |
| --- | --- |
| < 640 | sidebar becomes a Sheet; page header actions collapse to a `⋯` menu; tables become stacked cards; form grid 1 column; stats 1-up; auth drops brand panel and aside |
| 640–1023 | 2-column forms; 2-up stats; split sections stack; grid cards 2-up |
| 1024–1279 | sidebar rail or drawer; 620/380 split becomes full width stacked aside |
| ≥ 1280 | full reference layout |

The file only specifies ≥1280. Treat everything below as a design decision to be approved, and encode it in
the templates rather than in each page.

---

## 8. Template acceptance criteria

A template is done when:

1. Every sample in the corresponding Boilerplates family can be reproduced by props only.
2. No template imports a domain type (no `Customer`, `Role`, `Admin`).
3. Loading, empty, error, and selection states exist.
4. It renders correctly at 1440, 1280, 1024, 768, 375.
5. Keyboard: skip-to-content, focus order, escape closes overlays, table rows reachable.
6. The template is used by at least two reference screens to prove it is not single-use.
