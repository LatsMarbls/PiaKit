# Design tokens (measured)

Everything below is read out of the file, not invented. Where the file contradicts itself, the **Kit value**
column is the normalised choice (rationale in `01-whats-in-the-file.md` §5).

## 1. Colour

### 1.1 Neutrals (used everywhere)

| Step | Hex | Measured usage |
| --- | --- | --- |
| 50 | `#FAFAFA` | table head, inset panels, subtle bg |
| 100 | `#F5F5F5` | search field, active nav, segmented container, icon tile |
| 150 | `#EDEDED` | row dividers |
| 200 | `#E5E5E5` | card/panel borders, input borders |
| 300 | `#D4D4D4` | dark-surface body text |
| 400 | `#A3A3A3` | placeholders, muted body on dark |
| 450 | `#8E8E8E` | tertiary text, group labels, plan line |
| 500 | `#737373` | secondary text, subtitles, hints |
| 600 | `#525252` | strong secondary |
| 700 | `#404040` | labels, icon strokes |
| 800 | `#262626` | dark avatar bg, dark surfaces |
| 900 | `#171717` | primary button, headings, borders on focus |
| 950 | `#0A0A0A` | brand panel, dark mode bg |
| white | `#FFFFFF` | page, card, input |

### 1.2 Semantic

| Role | Text | Background | Border | Observed |
| --- | --- | --- | --- | --- |
| Success | `#15803D` | `#F0FDF4` | `#BBF7D0` | Active, Enabled, Strong, "verified" |
| Success solid | `#FFFFFF` | `#16A34A` | — | rare solid badge |
| Success subtle | `#166534` | `#DCFCE7` | — | badge fill |
| Warning | `#A16207` | `#FEF9C3` | — | Invited, Pending |
| Danger | `#DC2626` | `#FEE2E2` | `#FCA5A5` | Suspended, destructive, required `*` |
| Danger hover | `#B91C1C` | — | — | destructive hover |
| Accent (violet) | `#6D28D9` | `#EDE9FE` | — | built-in role, docs links, tokens panel |
| Info (slate) | `#0F172A` | `#F1F5F9` | `#E2E8F0` | alternate theme swatch |
| Neutral badge | `#404040` | `#F5F5F5` | — | role/plan tags |
| Primary | `#FFFFFF` | `#171717` | — | main CTA |
| Focus ring | — | — | `#171717` (1.5 px) | inputs |
| Focus ring invalid | — | — | `#DC2626` | error inputs |

Accent is **violet**, not the usual shadcn neutral. Keep it but make it swappable (the file itself has an
`Accent` settings panel and a theme swatch row with violet, slate, zinc, neutral, dark variants).

### 1.3 Dark mode

Only auth screens and the "PRO ONLY" component variants are dark. Measured dark surfaces:
`#0A0A0A` (page), `#141414` (card), `#1A1A1A` (icon tile), `#262626` (avatar), borders `#E5E5E5` at low
emphasis (they use the same border token, which will be too bright in practice). Kit should define a proper
dark ramp: `bg #0A0A0A`, `card #141414`, `muted #1A1A1A`, `border #262626`, text `#FAFAFA` / `#A3A3A3`.

### 1.4 Proposed CSS variables (Tailwind v4)

```css
@theme inline {
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;

  --color-background: #ffffff;
  --color-foreground: #171717;
  --color-card: #ffffff;
  --color-card-foreground: #171717;
  --color-popover: #ffffff;
  --color-popover-foreground: #171717;

  --color-primary: #171717;
  --color-primary-foreground: #fafafa;
  --color-secondary: #f5f5f5;
  --color-secondary-foreground: #171717;
  --color-muted: #f5f5f5;
  --color-muted-foreground: #737373;
  --color-accent: #ede9fe;
  --color-accent-foreground: #6d28d9;
  --color-destructive: #dc2626;
  --color-destructive-foreground: #ffffff;

  --color-border: #e5e5e5;
  --color-input: #e5e5e5;
  --color-ring: #171717;

  --color-success: #15803d;
  --color-success-bg: #f0fdf4;
  --color-success-border: #bbf7d0;
  --color-warning: #a16207;
  --color-warning-bg: #fef9c3;
  --color-info: #0f172a;
  --color-info-bg: #f1f5f9;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 12px;
  --radius-2xl: 14px;

  --shadow-2xs: 0 1px 0 0 rgb(0 0 0 / 0.05);
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-sm: 0 1px 2px -1px rgb(0 0 0 / 0.10), 0 1px 3px 0 rgb(0 0 0 / 0.10);
  --shadow-md: 0 2px 4px -2px rgb(0 0 0 / 0.10), 0 4px 6px -1px rgb(0 0 0 / 0.10);
  --shadow-lg: 0 4px 6px -4px rgb(0 0 0 / 0.10), 0 10px 15px -3px rgb(0 0 0 / 0.10);
  --shadow-xl: 0 8px 10px -6px rgb(0 0 0 / 0.10), 0 20px 25px -5px rgb(0 0 0 / 0.10);
  --shadow-2xl: 0 25px 50px -12px rgb(0 0 0 / 0.25);
}

.dark {
  --color-background: #0a0a0a;
  --color-foreground: #fafafa;
  --color-card: #141414;
  --color-muted: #1a1a1a;
  --color-muted-foreground: #a3a3a3;
  --color-border: #262626;
  --color-input: #262626;
  --color-primary: #fafafa;
  --color-primary-foreground: #171717;
  --color-ring: #d4d4d4;
}
```

### 1.5 Implementation note

The scaffold splits the violet out of `--color-accent` (which shadcn uses for hover surfaces) into
`--color-brand` / `--color-brand-soft`. Use `bg-brand-soft text-brand` for built-in role pills, links and
selection, and keep `bg-accent` for neutral hover states. The shipped token sheet is
`starter/theme.css`; the app source of truth is `src/app/globals.css`.

---

## 2. Typography

The file has **two** systems in tension:

* Foundations page: **Geist** (`40/26/22/18`, paragraphs `18/16/14/12`, Geist Mono, caption 13).
* Every screen in both galleries: **Inter**.

Pick one. Recommendation: **Geist Sans** (matches the foundations and current shadcn default), with Inter as a
one-line override if existing projects depend on it. Sizes below are the measured UI scale, normalised.

| Token | Size / line / tracking | Weight | Use |
| --- | --- | --- | --- |
| `text-hero` | 40 / 44 / -0.01em | 500 | gallery header |
| `text-display` | 34 / 41 / 0 | 500 | auth headline |
| `text-h1` | 30 / 37 / 0 | 500 | auth/form page title |
| `text-h2` | 26 / 32 / 0 | 500 | page title (console) |
| `text-h3` | 22 / 28 / 0 | 500 | dense page title, panel title |
| `text-h4` | 19 / 26 / 0 | 500 | card title, stat value |
| `text-h5` | 17 / 24 / 0 | 500 | section title |
| `text-body` | 13 / 20 / 0 | 400 | default body |
| `text-body-strong` | 13 / 20 / 0 | 500 | names, values |
| `text-sm` | 12 / 18 / 0 | 400 | labels, secondary |
| `text-sm-strong` | 12 / 18 / 0 | 500 | field labels, tab labels |
| `text-xs` | 11 / 16 / 0 | 400 | hints, meta, plan line |
| `text-2xs` | 10 / 14 / 0 | 500 | badge text, initials |
| `text-overline` | 11 / 14 / 0.04em | 500 | table head, section overline |
| `text-mono` | 13 / 20 / 0 | 400 | IDs, secrets, code |

Rules seen consistently: titles are **medium (500)**, never bold; body is 400; labels are medium 12;
uppercase only in table heads and group overlines; numbers use tabular figures in stats and tables.

---

## 3. Radius

| Value | Use | Count in galleries |
| --- | --- | --- |
| `999` | pill: avatar, badge, chip, status | 319 |
| `12` | panel, modal, dialog | 43 |
| `10` | card, table, segmented container | 54 |
| `8` | primary button, input, nav item, menu surface | 210 |
| `7` | dense button/input/nav, icon square | 254 |
| `6` | icon button, small button, menu item, page button | 178 |
| `4` | checkbox, plan tag | 29 |
| `14` | auth centered card | — |

Kit: `sm 6`, `md 8`, `lg 10`, `xl 12`, `2xl 14`, `full`.

---

## 4. Elevation

Exactly Tailwind's default scale (verified against the Shadows page):

| Token | Value |
| --- | --- |
| 2xs | `0 1px 0 rgba(0,0,0,.05)` |
| xs | `0 1px 2px rgba(0,0,0,.05)` |
| sm | `0 1px 2px -1px rgba(0,0,0,.10), 0 1px 3px rgba(0,0,0,.10)` |
| md | `0 2px 4px -2px rgba(0,0,0,.10), 0 4px 6px -1px rgba(0,0,0,.10)` |
| lg | `0 4px 6px -4px rgba(0,0,0,.10), 0 10px 15px -3px rgba(0,0,0,.10)` |
| xl | `0 8px 10px -6px rgba(0,0,0,.10), 0 20px 25px -5px rgba(0,0,0,.10)` |
| 2xl | `0 25px 50px -12px rgba(0,0,0,.25)` |

Usage: cards none or `xs`; dropdown/popover `sm`/`md`; modal `2xl` (the invite modal uses shadow radius 32).

---

## 5. Space

Observed steps: `2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48`.

Common compositions:

| Context | Value |
| --- | --- |
| Page padding | 20 (dense) / 24 (comfortable) |
| Content gap | 14 (index) / 16 (detail, form, profile) |
| Panel padding | 16 (dense) / 20 (console) |
| Card body padding | 12 |
| Field gap (label → input) | 5 |
| Field grid gap | 12 |
| Form section gap | 16 |
| Nav gap | group 12, items 2 |
| Topbar gap | 8–12, right cluster 8 |
| Modal padding | 16–20 |
| Table cell padding | 14 horizontal / 10 vertical (dense: 16 / 8) |

---

## 6. Sizes (the ones that must not drift)

### Shell

| Token | Value |
| --- | --- |
| `--sidebar-expanded` | 280 (dense 248) |
| `--sidebar-rail` | 64 |
| `--sidebar-brand` | 58 (rail 52) |
| `--sidebar-item` | 32 (rail 32 × 32, dense 28) |
| `--topbar-app` | 56 |
| `--topbar-console` | 60 |
| `--topbar-page-header` | 76 title row + 42 tabs = 119 |
| `--topbar-marketing` | 64 |
| `--content-max` | 1280 / 1440 |
| `--form-column` | 376 (auth), 320 (compact) |

### Controls

| Size | Height | Use |
| --- | --- | --- |
| xs | 22 | badge-like button, table toolbar |
| sm | 28 | dense forms, secondary |
| md | 30–32 | default |
| lg | 34–36 | page actions |
| xl | 42 | auth, hero forms |

Icon button: 26 / 28 / 32 / 36 / 40. Avatar: 18 / 22 / 24 / 26 / 28 / 32 / 34 / 44 / 72 / 80.
Checkbox/radio: 14 (16 in settings). Switch: 44 × 24 (track), 20 knob; small 36 × 20.
Input/select/textarea: 30 (dense) / 32 / 36 / 42.
Table row: 48 (default) / 34 (log) / 44 (head 28–32).

---

## 7. Icons

Lucide only, stroke 1.5–2, sizes `12, 13, 14, 15, 16, 20, 24`. Default 16 in controls, 14 in dense
chrome, 12 inline with text, 20–24 standalone. No filled icons, no duotone.

---

## 8. Token decisions to lock before coding

1. **Font**: Geist (recommended) or Inter. One only.
2. **Accent**: violet `#6D28D9` (matches the file) or neutral. Expose as a theme switch, not a hard-code.
3. **Control radius**: 8 default / 7 dense, or collapse to one (8) for simplicity. The file uses both;
   collapsing is safer for a kit.
4. **Sidebar widths**: ship 280 + 64 rail; expose `dense` (248) only if a project needs the console look.
5. **Dark mode**: author it properly now; the file's dark coverage is partial.
6. **Density**: implement as a `data-density="comfortable|compact"` attribute that flips the size tokens
   above, rather than duplicating components.
