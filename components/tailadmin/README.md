# TailAdmin integration

Adapted from [TailAdmin Free React Tailwind Admin Dashboard](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard), MIT licensed.

The shared UI here ports TailAdmin's Button, Badge, composable Table, Card, AppHeader, sidebar menu item, Input, Select, and Modal patterns to the project's Next.js App Router and Tailwind CSS 3 setup. The TailAdmin palette and Outfit typography are in the shared application tokens and are used by Tailwind and the remaining MUI compatibility theme.

- Button.tsx, Badge.tsx, and Table.tsx adapt the corresponding TailAdmin UI primitives.
- Card.tsx uses TailAdmin's dashboard panel surface pattern.
- AppHeader.tsx and SidebarItem.tsx provide the TailAdmin navigation shell patterns and receive user/route data already filtered through KriyoHR authentication and permissions.
- Icon.tsx ports TailAdmin-style line symbols for KriyoHR's existing navigation keys; shell/iconMapping.tsx maps those symbols to the unchanged navigation configuration.
- Input.tsx, Select.tsx, and Modal.tsx provide TailAdmin form and modal patterns for migrated workflows.
- Shared page headings, dashboard metric cards, status chips, loading/error/empty states, confirmation dialogs, and toast notifications use TailAdmin-based primitives.

The upstream starter currently uses Tailwind CSS 4 and Vite. KriyoHR stays on Next.js App Router and Tailwind CSS 3; the upstream app configuration and router are not copied. Migration is underway: legacy page-level MUI controls remain in modules that have not yet been converted. The original Inter dependency was removed; Outfit is loaded using the same Google Fonts family as the upstream theme. MUI dependencies remain only until the remaining page conversions and their form, chart, and table replacements are complete.

