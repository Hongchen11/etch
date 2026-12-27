---
description: React and Next.js rules for the landing page
paths:
  - "applications/landing/**"
---

# React and Next.js

- Server Components by default. A Client Component only for real interaction, in its own file.
- One function component per file, named after what it shows. Top-level functions use `function`, named exports, explicit return types.
- Parameters typed by a named type, never an inline object literal. No `any`, no `as` except `as const`.
- Imports through `@/`, never `./` or `../`.
- Styling with Tailwind and the theme tokens in `src/styles/global.css`. No hex values in components.
- Read `frontend-design`, `vercel-react-best-practices` and `web-design-guidelines` before a new section.
