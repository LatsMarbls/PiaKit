# Design System

## Source of truth

- Runtime tokens: `src/app/globals.css`
- Accent application: `src/lib/theme.ts`
- Shell measurements: `src/components/starter/console-shell.tsx`, `src/components/patterns/shell/*`
- Design analysis: `analysis/03-design-tokens.md`

## Colour

### Surfaces

| Token | Light |
| --- | --- |
| `background` | `#ffffff` |
| `card` | `#ffffff` |
| `muted` | `#f5f5f5` |
| `border` | `#e5e5e5` |
| `border-subtle` | `#ededed` |
| `foreground` | `#171717` |
| `muted-foreground` | `#737373` |

Dark mode uses `#0a0a0a` background, `#141414` card, `#1a1a1a` muted, `#262626` border.

### Status

| Role | Text | Soft |
| --- | --- | --- |
| Success | `#15803d` | `#f0fdf4` |
| Warning | `#a16207` | `#fef9c3` |
| Danger | `#dc2626` | `#fee2e2` |
| Info | `#0f172a` | `#f1f5f9` |

### Accent

Accent presets:

```text
Neutral  #171717
Blue     #3B82F6
Violet   #6D28D9
Emerald  #10B981
Rose     #F43F5E
Amber    #F59E0B
```

Accent maps to:

- `--primary`
- `--primary-foreground`
- `--brand`
- `--brand-soft`
- `--ring`

Primary actions, active navigation, selection borders, and focus rings use the accent.

## Typography

Scale used across the console:

| Use | Size |
| --- | --- |
| Overlines / badges | 10px |
| Hints / meta | 11px |
| Labels / secondary | 12px |
| Body / controls | 13px |
| Dense page title | 17px |
| Page title | 20–22px |
| Auth display | 28–34px |

Body is 13px / 20px. Titles use medium weight, never heavy bold.

## Spacing

- Base unit: 4px.
- Control heights: 26, 28, 30, 32, 34, 38, 42px.
- Table rows: 34–50px depending on density.
- Content padding: 20–24px.
- Panel padding: 16–20px.
- Section gap: 16–20px.

## Radii

```text
4px   micro
6px   small controls
7px   inputs, compact buttons
8px   buttons
10px  tables, compact panels
12px  panels
14px  large cards
```

## Shadows

Use subtle elevation only:

```text
2xs  0 1px 0 rgb(0 0 0 / 0.05)
xs   0 1px 2px rgb(0 0 0 / 0.05)
sm   0 1px 2px -1px rgb(0 0 0 / 0.1)
```

Do not add large shadows to console panels.

## Shell

### Console shell

```text
sidebar  248px
top bar  60px
content  fluid, 24px padding
```

### Boilerplates shell

```text
sidebar  224px
top bar  52px
content  fluid, 20px padding
```

The sidebar contains brand, navigation, and contextual account/status content. No decorative operational status card.

## Brand

- Brand mark: `src/components/starter/brand-mark.tsx`
- Asset: `public/latsmarbls-logo.svg`
- Used in console, auth, Boilerplates shell, and favicon.
- The mark is a dark rounded square with the LatsMarbls path.

## Tabs

- Shared component: `StarterTabs`.
- Every tab has an icon.
- Active state: semibold text and a 2.5px underline.
- Inactive state: muted text.
- No active background pill.
- Use real tab state; never a static tab strip.

## Tables

### Index

- Header height 28–32px.
- Row height 44–50px.
- Header uses uppercase 10px text.
- Identity cells use 24–28px avatars.
- Actions are 26px icon buttons.
- Wide screens distribute columns instead of stretching one empty spacer.

### Matrix

- Role columns are 96px.
- Module rows are compact.
- On/off cells use 18px circular indicators.
- Super Admin header carries a crown.

## Modals

- Radius 12px.
- Panel padding 18–20px.
- Header icon tile 30–32px.
- Footer actions right-aligned.
- Destructive action separated.
- Search modal: 620px, 200ms enter, blurred backdrop.

## Forms

- Input height 32px.
- Label 11–12px medium.
- Hint 10–11px muted.
- Phone fields use `PhoneInput` with a fixed `+63` prefix and `9999999999` placeholder.
- Inline error uses destructive-soft background.

## Responsive

- 1440px is the reference layout.
- 1600px+ allows index tables to expand.
- Below 1024px the console sidebar becomes a sheet.
- Tablet and mobile use the same primitives; do not create separate screens.

## Motion

- Transitions are short: 100–200ms.
- Tables reveal with a subtle 360ms fade/translate.
- Dialogs use fade + zoom.
- Respect `prefers-reduced-motion`.
