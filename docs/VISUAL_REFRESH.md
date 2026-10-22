# KriyoHR visual refresh

The new visual direction pairs an ivory workspace with forest navigation, lime
selection accents and consistent Inter sans-serif typography. The KriyoTech Labs green identity and
existing product routes remain in place.

- Login: new two-column layout, original geometric people illustration, clearer
  form spacing, password visibility toggle, accessible validation and mobile layout.
- Shell: inset forest sidebar, lime active item, floating toolbar, compact mode,
  mobile drawer, workspace footer and existing permission-aware navigation.
- Shared components: new page-header hierarchy, larger metric values, subtle card
  separators, rounded dialogs, pill tabs, softer input focus rings, consistent
  Data Grid and table headers. Direct table cards can scroll on small screens.
- Main pages: dashboard welcome panel; employee directory/profile shared styles;
  refreshed attendance, leave, payroll, performance, lifecycle, settings and client
  administration headings. Removed the old payroll promotional banner.

The illustration is code-native SVG and carries no invented employee data or
metrics. Inter is self-hosted through @fontsource/inter; no external image or font service is required. Business
API contracts, role policies and tenant provisioning are unchanged by this refresh.

Primary files: `lib/brand.ts`, `components/ThemeRegistry.tsx`,
`components/auth/AuthShell.tsx`, `components/auth/LoginForm.tsx`,
`components/shell/ProtectedShell.tsx`, `components/common/PageHeader.tsx`,
`components/common/MetricCard.tsx`, `features/dashboard/RoleDashboard.tsx`,
`app/globals.css`, and the updated module pages.

Validation: TypeScript, production build with lint, and the browser suite are run
for this change. The suite now includes login validation and password visibility
at mobile and desktop widths, alongside the existing workflow and access tests.

Screenshots: `login-redesign.png` and `workspace-redesign.png`.

Typography: Inter 400 for body text, 500 for controls and metrics, 600 for headings,
and 700 for emphasis. Serif headings and decorative italic type have been removed.
The MUI theme, Tailwind sans stack, global CSS and holiday calendar share this font.
