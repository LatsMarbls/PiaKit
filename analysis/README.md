# Starter Kit analysis — `Boilerplates v1.fig`

A teardown of the Figma file's **Starter Kit** and **Boilerplates** pages, aimed at building a reusable
React + shadcn starter kit.

## Read in this order

1. [`01-whats-in-the-file.md`](01-whats-in-the-file.md) — what the two pages contain, with measured layouts
2. [`02-reusable-components.md`](02-reusable-components.md) — the component catalog, layer by layer, with APIs
3. [`03-design-tokens.md`](03-design-tokens.md) — measured tokens and the `@theme` mapping
4. [`04-page-templates.md`](04-page-templates.md) — six page templates and their slot contracts
5. [`05-build-plan.md`](05-build-plan.md) — stack, repo shape, phases, acceptance criteria

Ready-to-use: [`../starter/theme.css`](../starter/theme.css) — Tailwind v4 tokens (light, dark, density).

Raw extracts: [`reference/`](reference/) — decoded outlines, per-sample dumps, variant matrices, measurements.

## The file in numbers

| | |
| --- | --- |
| Pages | 57 (5 foundations, 24 shadcn/Nova, 3 OC, 6 charts, icons, 2 galleries) |
| Nodes | 50,649 |
| In the two galleries | 7,497 nodes — **4,115 frames, 2 instances** |
| Starter Kit | 16 screens at 1440×900 (6 auth, 5 console, 5 access control) |
| Boilerplates | 7 pattern families, 26 samples at 1280×720 |
| Primitive variants | ~450 documented combinations across the Nova pages |

## Five findings

1. **The galleries are spec sheets, not components.** 4,115 frames vs 2 instances. Nothing is linked, so the
   kit must be re-derived from repeated anatomy and then normalised.
2. **The real asset is the pattern layer.** shadcn already provides buttons and inputs. What this file
   documents is *page chrome*: sidebar + top bar + page header + tabs + status tabs + toolbar + data view +
   pagination, and *record chrome*: record header + tabs + stats + split panels.
3. **Pages are configuration, not markup.** The samples differ by ~10 data points. Model nav, columns,
   fields, stats and actions as typed config; templates render them.
4. **The file contradicts itself.** Three sidebar widths (224/248/280), four top bar heights (52/56/60/64),
   two radius systems (7/8), two fonts (Inter in screens, Geist in foundations). Lock those in Phase 0.
5. **Dark mode, responsive behaviour and empty/error states are missing.** They are required by the kit, so
   they are design decisions, not extractions.

## Recommended shape

```
tokens  →  ui (shadcn + Nova deltas)  →  patterns (shell, page, data, form, overlay, profile, auth)
        →  templates (index, detail, form, profile, settings)
        →  modules (domain data only: columns, fields, queries)
```

Ship it as **both** a template repo and a shadcn registry, so other projects can `shadcn add` the shell and
templates without forking.

## Decisions needed

1. Next.js App Router or Vite + React Router?
2. Geist (foundations) or Inter (screens)?
3. Keep violet `#6D28D9` as accent, or neutral-first with violet optional?
4. Build full kit (phases 0–7) or shell + index/detail first (phases 0–3)?
