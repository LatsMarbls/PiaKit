# PiaKit documentation

- [Architecture](architecture.md) — system shape, auth, RBAC, data model, deployment
- [Backend standards](backend-standards.md) — actions, permissions, D1, audit, types
- [Frontend standards](frontend-standards.md) — components, tabs, tables, modals, forms
- [Design system](design-system.md) — tokens, shell measurements, typography, spacing
- [Development and deployment](development.md) — setup, database, tests, Cloudflare
- [Design analysis](../analysis/README.md) — Figma extraction and measurements
- [Starter screenshots](screenshots/starter) — rendered screen references

## Core protocols

1. Cloudflare only: Workers, D1, R2, OpenNext.
2. Next.js 15 is pinned.
3. Better Auth owns authentication.
4. RBAC is catalog-driven and server-authoritative.
5. The physical admin table is `admin`.
6. One role per admin; `super_admin` is locked.
7. Shared contracts live in `src/types`.
8. No comments inside functions.
9. Shared components are reused; no one-off duplicates.
10. The console matches the 1440px design and expands above 1600px.
