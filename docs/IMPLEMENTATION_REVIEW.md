# KriyoHR implementation review — 22 October 2026

## Delivered in this increment

The KriyoTech Labs identity uses the approved CollectFlow green palette, shared
MUI typography, compact navigation, focus states, reduced motion, and responsive
drawers. Existing product URLs remain intact.

| Area | Implemented behavior | Routes |
| --- | --- | --- |
| Authentication | Server-validated session bootstrap, 401 expiry, cache clearing, remembered-session choice, permission failures deny access | `/login`, protected layouts |
| Navigation | Shared role/permission/entitlement policy, direct URL checks, grouped sections, collapsed desktop sidebar, mobile drawer | All registered workspace routes |
| Dashboard | Real platform, organization, manager and personal aggregates; empty/error states; published payslip only; server-confirmed check-in/out | `/dashboard` |
| Employee directory | Server pagination, sorting, debounced search, department/status filters, column/density tools, edit/delete/role actions | `/employees` |
| Employee creation | RHF/Zod validation, permitted account roles, searchable manager, organization lookups, joining-date picker, duplicate-submit protection, discard confirmation | `/employees/create` |
| Employee profile | Employment, personal, emergency, document and permission-dependent compensation tabs; sensitive identifiers masked | `/employees/[id]` |
| Documents | Reusable Data Grid, bounded uploads, explicit errors, authenticated download with server ownership checks | `/documents`, employee Documents tab |
| Recruitment | Compact workflow header, candidate search across application stages, keyboard-accessible stage selection, server-confirmed stage updates | `/recruitment` |
| Leave and interview dates | MUI Date Picker / Date Time Picker instead of native date controls in the updated forms | `/leaves`, `/recruitment` |
| Feedback | Shared confirmation dialog and toast handling replace browser alerts/confirmations | Existing module actions |
| Unsupported features | Password-reset delivery, tax declaration and POI persistence clearly unavailable; service label preferences described as browser-local | `/forgot-password`, `/payroll/it-declaration`, `/payroll/poi`, `/services` |

Attendance, payroll, performance, lifecycle, engagement, helpdesk and administration
retain their existing business actions and APIs. They inherit the shared shell,
branding, session handling and feedback. Their complete domain-specific UX redesign
and authorization audit are still pending; they are not represented as finished.

## API and server changes

- Added `GET /dashboard/workspace` with tenant and direct-report scope and the
  configured Asia/Kolkata business date. No synthetic payroll/trend metrics.
- Employee creation retains tenant ownership for both employee and login account.
  Employment links reject a different tenant; nullable links can be cleared.
- Employee search accepts validated page/size, sort order and active/manager filters.
  Sensitive employee fields are restricted on detail responses.
- Centralized employee document upload/access checks. Uploads validate extension,
  cap size at 10 MB, persist required metadata, and clean up failed writes.
  Downloads verify ownership and resolve inside the upload directory.
- Platform administration requires Super Admin; role updates cannot promote a
  tenant user to platform privileges or target a different tenant.
- Organization lookups/hierarchy require authentication and tenant assignment.
- Audit records are filtered to the requesting tenant for non-platform users.
- Notification bulk-read updates reject IDs owned by another recipient.
- Inactive user tokens are rejected.

Django continues to use the existing SQLAlchemy persistence and API adapter.
This is not a rewrite to Django ORM. There are 232 route registrations.
No database migration or production deployment was performed in this increment.

## Reusable components and contracts

`components/common`: PageHeader, MetricCard, StatusChip, ConfirmDialog, EmptyState,
ErrorState, LoadingState, PermissionDenied, UnavailableFeature.
`features`: RoleDashboard, EmployeeProfile, DocumentManager.
`lib`: typed API errors/requests, shared navigation and entitlement aliases,
feedback, payment provider types, validated local service preferences.
`hooks/useUnsavedChanges.ts` protects browser refresh/close; explicit Cancel
buttons ask before discarding. Global interception of every sidebar/browser-back
navigation with dirty form data is not implemented.

`types/api.generated.ts` contains response contracts generated from local Pydantic
schemas by server `tools/generate_ui_types.py`; no credentials or database access
are needed to regenerate them.

## Validation

- Production build passed on Next.js 15.5.15, including type validation and lint.
- Standalone TypeScript check passed.
- ESLint reports zero errors and 56 legacy warnings (unused bindings and effect
  dependency warnings). No lint bypass or TypeScript suppression was introduced.
- Backend: **102 tests passed**, including tenant-preserving provisioning,
  cross-tenant manager/document rejection, nullable link updates, inactive JWT,
  platform authorization, pagination, scoped organization lookup, and manager
  dashboard isolation. 31 existing Pydantic warnings remain.
- Browser contracts: **11 tests passed** against the final production preview. They use isolated mocked API responses, not production database
  mutations. They cover platform route restrictions, permission-service failure,
  employee directory/profile, failed creation with preserved input, session expiry,
  permission AND entitlement requirements, recruitment failure/success, and shell
  layout at 390/768/1440 px. See `e2e/enterprise.spec.ts`.
- Live browser sign-in and platform dashboard were separately verified against
  the restarted local Django server and configured PostgreSQL database.

Run `npm run test:enterprise` against a production preview at localhost:3011, or
set `E2E_BASE_URL`. If the expected Playwright browser version is not installed,
set `E2E_CHROMIUM_PATH` to an installed Chromium executable. The old browser tests
remain separately available and need migration to the current role/form flows.
Use `NEXT_BUILD_DIR=.next-enterprise-preview` to keep preview builds separate from
an active development server's `.next` directory.

## Remaining priorities and limits

1. Complete server-side tenant ownership and manager scoping across recruitment,
   performance, workflows, engagement, financials and notifications. Some models
   have no tenant column. Legacy `/dashboard/summary`, `/dashboard/organization`
   and extended calendar endpoints still require an isolation audit; the new
   dashboard does not call them. UI route checks do not secure these APIs.
2. Apply subscription entitlement checks consistently to backend module APIs.
   Department/designation names still have global uniqueness constraints; a
   tenant-aware schema migration is needed before identical names across clients.
3. Finish the domain-specific attendance/leave approval, payroll, performance,
   lifecycle and reporting UX. Verify all role workflows against real APIs.
4. Implement password reset delivery, invitations, tax declaration/POI storage,
   statutory payroll rules, scheduled reports, teams, locations and travel before
   offering those capabilities. Existing APIs do not cover the full master brief.
5. Resolve remaining effect-dependency warnings, dependency security advisories
   reported during installation, and Pydantic deprecations before deployment.
6. Add broader end-to-end integration coverage, accessibility automation, file
   content inspection/storage policies, production session controls and deployment
   configuration. Current checks do not constitute compliance certification or a
   complete enterprise security review.

The local app is ready to review as this increment. Full enterprise readiness
requires the work above. No production billing, payroll, employee records or
external messages were created by the browser checks.

The product-wide visual refresh is documented in [VISUAL_REFRESH.md](VISUAL_REFRESH.md).
