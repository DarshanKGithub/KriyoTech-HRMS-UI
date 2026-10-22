# KriyoHR product audit and execution plan

## Baseline

Next.js 15 App Router, React 19, TypeScript strict mode, MUI 6, MUI X Charts 7,
React Query 5, React Hook Form and Zod. Django serves 232 registrations after the workspace endpoint;
SQLAlchemy/Alembic retain persistence. The approved KriyoTech CollectFlow green
identity takes precedence over the brief's suggested blue starting palette.

## Prioritized findings

| Priority | Finding | Consequence | Implementation direction |
| --- | --- | --- | --- |
| P0 | Stored users trusted before `/auth/me`; 401 does not clear sessions | Expired sessions remain visible | Validate bootstrap; expire on 401; clear caches on identity changes |
| P0 | Role fallback grants HR `*` when permission fetch fails | Incorrect UI authorization | One shared, server-authoritative permissions query; fail closed |
| P0 | Sidebar entitlement OR permissions and no URL-level gate | Direct navigation bypasses UI rules | Explicit role/permission policies, inherited entitlement checks, route gate |
| P0 | Employee provisioning drops tenant ID | New records escape tenant scope | Preserve tenant on both user and employee; regression test |
| P0 | Document download/list missing ownership and tenant checks | Private document disclosure | Central document access service, authenticated downloads, bounded uploads |
| P0 | Some legacy services have no tenant key or scoped queries | Cross-company exposure remains possible | Do not certify enterprise readiness; enumerate backend work below |
| P1 | One dashboard requests organization/payroll data for every role | Wrong experience, unnecessary requests and missing employee errors | Platform, HR, manager and employee experiences with distinct enabled queries |
| P1 | Fake zero payroll trend and attendance labeled satisfaction | Misleading analytics | Remove invented metrics; unavailable stays unavailable |
| P1 | 300px sidebar, 84px toolbar, nested page padding | Reduced usable workspace | Compact shell, grouped supported routes, mobile drawer, collapsed tooltips |
| P1 | Employee list has no table columns; search fires per keystroke; errors become empty lists | Poor directory workflow | MUI Data Grid, server paging/sorting/filtering, search debounce, explicit states |
| P1 | No working lint command (`next lint` on Next 15), mismatched ESLint config 16 | Quality checks do not run | Repair the command/configuration; report baseline findings honestly |
| P2 | Password reset, tax declaration and POI controls do not submit | Unsupported flows look functional | Honest unavailable states, disabled controls, no fabricated completion |
| P2 | Legacy screens use alerts, inline colors and inconsistent headings | Inconsistent interactions | Shared MUI feedback, headers, status and form components; migrate by domain |
| P2 | Existing browser tests reference removed role buttons and old forms | False test failures | New deterministic API-backed UI contracts; no production data mutations |

## Information architecture

Preserve all existing URLs. Group supported routes under Overview, People,
Talent & Lifecycle, Time & Attendance, Payroll, Performance, Workforce Operations,
and Administration. Platform Super Admin receives platform administration,
notifications and account settings rather than employee self-service.
No Teams, Locations, Travel, report scheduling or requisition routes are invented.

## Incremental implementation sequence

1. Shared API, session and permission foundations; fix confirmed document and
   employee isolation defects with backend regression coverage.
2. Theme/component standards and shared loading/empty/error/confirmation states.
3. Permission-aware grouped shell, direct-route gate, notifications and mobile UI.
4. Role dashboards using existing real endpoints; replace misleading analytics.
5. Employee directory Data Grid while preserving create/edit/delete/role flows.
6. Attendance, leave, recruitment, payroll, performance and lifecycle retain
   existing working APIs; expose supported routes and clearly label missing flows.
7. TypeScript, actual lint execution, backend suite, browser checks and release notes.

## Backend gaps that block an enterprise-readiness claim

Recruitment, performance, workflow, engagement, financials and notifications need
a complete tenant/data-ownership audit. Several models lack tenant ownership.
Manager permissions are broad and must be narrowed to direct-report data server
side. Platform administration now requires explicit Super Admin enforcement; the
remaining module authorization audit is tracked in IMPLEMENTATION_REVIEW.md. Subscription entitlement enforcement
is not consistently installed on module APIs. Payroll statutory rules need verified
organization-specific implementation; there is no compliance certification.
Password reset delivery, tax declarations/POI persistence, report scheduling,
locations, teams, travel and full review cycles need backend capability work.

UI guards improve usability; they are not a replacement for these server controls.
