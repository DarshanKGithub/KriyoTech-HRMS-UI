# KriyoHR end-to-end readiness audit

Date: 22 October 2026

> Follow-up: the four core priorities were implemented after this audit. See [Core HR delivery](CORE_HR_DELIVERY.md) for current fixes, verification and operational boundaries.

## Decision

The product is suitable for local demonstrations and continued development. It is
not ready for a public, multi-company rollout or operational payroll use.
The next milestone should be a complete, tenant-safe core HR pilot, rather than
more visual redesign. Existing screens and routes are a substantial foundation;
passing unit tests and API-mocked browser tests do not prove the full employee
journey against PostgreSQL.

## Checks performed

- Reviewed the current UI, route policies, API handlers, SQLAlchemy models,
  payroll/leave/attendance/lifecycle services, migrations and deployment settings.
- Reran the backend suite: **102 passed** in 11.91 seconds.
- The last recorded browser suite has **11 passing tests**, primarily with mocked
  API responses. It does not cover a fresh company running actual monthly HR.
- Checked the actual PostgreSQL schema: no model tables/columns were missing.
  There is **no alembic_version table**. Matching columns do not establish correct
  constraints, indexes, data backfills or a reproducible upgrade path.
- Ran Django deployment checks: four warnings, covering HSTS, HTTPS redirection,
  secret strength and secure CSRF cookies. These are deployment-hardening gaps;
  TLS redirection can be implemented at the reverse proxy instead of Django.
- Current npm audit reports **18 affected package entries: 1 critical, 14 high,
  3 moderate**. Next.js is the critical entry. This count includes development and
  transitive dependencies and does not mean every advisory is exploitable here.
  A reviewed dependency upgrade is required before public deployment. Do not
  blindly run `npm audit fix --force` or accept its major-version suggestions.
- Reproduced three defects using an isolated, foreign-key-enforced in-memory DB:
  public registration fails with IntegrityError; payslip details fail with
  AttributeError; an active user's token is accepted for an inactive tenant.
- No live business records were created or changed during this audit.

## P0 — close before public or multi-company use

| Finding | Evidence in current source | Required result |
| --- | --- | --- |
| Tenant and manager authorization is incomplete | Recruitment passes no tenant to its service; lifecycle lists all records; financial salary structures can be read by broad roles without a tenant predicate; shifts are created/listed without tenant scope | A central tenant context, ownership checks on every CRUD/export/download, and manager scope to direct reports; tests using two companies and unrelated teams |
| Legacy analytics remain reachable | `app/api/routes/dashboard.py` summary only decodes a token and calls a global aggregate; organization uses global service data | Scope or retire legacy endpoints; block tenantless organization access and inactive users/companies |
| Company deactivation does not terminate access | `get_user_from_token` checks user activity but not Tenant.is_active; isolated probe accepted a disabled company's user | Reject login and API access for inactive tenants; refresh/revoke affected sessions |
| Module entitlements are a UI control rather than complete server enforcement | `require_entitlement` exists, but the routes directory has no references to it | Enforce the same canonical entitlement/expiry rules at API boundaries; disabled modules must reject direct API calls |
| Legacy billing is unsafe and inconsistent | `/billing/create-order` has no authentication dependency; `/billing/webhook` checks signatures only when a secret exists; table-select/scalar code returns column values where model objects are expected | Require authorized tenant ownership, mandatory verified webhooks, idempotency, amount/currency/order checks, and a consistent subscription state machine; disable external checkout until verified |
| Dependency security updates are outstanding | `.next/readiness-npm-audit.json`, installed Next.js 15.5.15 | Upgrade compatible framework/tooling/transitives and retest; assess applicability of all remaining advisories |

Ownership can be inherited through an employee, job or recipient relationship;
every table does not necessarily need a tenant column. What matters is that every
query and mutation proves ownership. New tenant columns need reviewed migrations
and data backfills where a safe ownership chain does not exist.

## P1 — finish the core operational journey

### 1. Company and account setup

Admin-created clients now work, including the previously fixed parent-insert bug.
The separate public `/auth/register` path still stages tenant, user and employee
without the required parent flush and fails with foreign keys enabled. Its default
plan branch also references fields not present on the current Plan/Subscription
models (`feature_keys` / constructor `billing_period`). Choose whether public signup
belongs in the product; fix and test it, or deliberately disable it.

Other gaps:

- Use one provisioning service for manual signup and public signup.
- Provide a clear company setup checklist: identity, departments/designations,
  roles/managers, shifts/workweek, holidays, leave policies/balances and pay settings.
- Align password rules: backend account creation/change accepts 6 characters;
  the login UI rejects passwords shorter than 8. Existing accepted credentials
  can therefore be blocked by the UI.
- Use the authoritative linked employee ID consistently. Some legacy endpoints and
  pages still assume user.id == employee.id; current provisioning preserves that
  convention, but imported/legacy accounts may not.
- Implement invitations and verified password-reset delivery, or define an explicit
  administrator-assisted account recovery process for a restricted pilot.

### 2. Attendance and leave

Ordinary attendance and leave routes exist, but a new company cannot fully
configure leave policies through the product: leave types have a read endpoint,
while type configuration and balance allocation APIs/UI are missing from the
normal setup flow. Client creation does not provision those policies.

Required before real use:

- Complete tenant-specific shift/workweek/holiday/leave setup and allocation.
- Align business dates: the new dashboard uses Asia/Kolkata, while legacy UI uses
  UTC ISO date slices and GPS attendance uses the UTC date. Check overnight shifts,
  month boundaries, late marks, breaks, corrections, half days and auto-checkout.
- Make single and bulk approvals use the same authorization checks. Single leave
  approval validates a manager's direct-report relationship; the bulk route/service
  does not perform that equivalent check.
- Align approval states across the UI, dashboard and API: new requests use
  `pending_manager` / `pending_hr`, while workspace dashboard queries count only
  literal `pending`. Display the Manager -> HR stages and pending counts correctly.
- Verify overlap handling, balance reservation/deduction, cancellation/reversal,
  rejected requests and notification behavior against real persisted data.
- Run the attendance scheduler as a monitored separate process with an explicit
  timezone. Having the management command does not prove it is deployed/running.

### 3. Payroll — currently contains confirmed runtime blockers

- `get_payslip_details` references `Employee.name` and `Employee.user`; the model has
  `full_name` and `email`. The first AttributeError was reproduced. PDF and email
  flows call this function and are blocked.
- Batch payroll's error handler also references `emp.name`, so an employee-level
  failure can crash the batch instead of returning a useful failure summary.
- PDF download passes an iterator to the custom `FileResponse`, which expects a
  filesystem path. Also, missing WeasyPrint falls back to HTML bytes that could be
  mislabeled as a PDF. Generate and validate an actual PDF or report unavailable.
- Compensation configuration is split: `/financials/salary-structures` writes
  SalaryStructure, while payslip generation reads Salary and EmployeeSalaryComponent.
  Connect these into one reliable setup-to-payroll workflow.
- Attendance counts are recorded but do not prorate the shown gross/net calculation.
  Half days are accumulated as fractions and then cast to int; working-day logic
  assumes Monday-Friday without consulting published holidays or approved leave.
- Salary revisions and payslip/component creation use multiple commits. Make
  individual operations atomic and enforce uniqueness/retry safety in the database.
- Define rounding, effective dates, paid/unpaid leave, LOP, deductions and statutory
  requirements for the intended customer configuration. Validate with approved
  reference examples; do not label this a statutory-compliant payroll engine yet.
- Configure and test email delivery in a test mailbox. Marking a payslip paid is a
  status change; it does not perform a bank payment or establish reconciliation.

### 4. Production operations and schema lifecycle

- Establish and test an Alembic baseline for the existing PostgreSQL database.
  `create_all` initialization is not an upgrade strategy for existing databases.
- Create repeatable fresh-install and upgrade procedures, with backup/restore tests.
- Configure deployment secrets, TLS/proxy behavior, CORS/hosts, upload storage,
  access logs, error tracking, health monitoring and scheduler supervision.
- Add authentication throttling and a session invalidation/recovery policy.
- Check file retention, access and content-validation policies for HR documents.
- Configure CI to run lint/type/build, backend tests, migrations and real-backend
  browser workflows before release.

## Module status

| Module | Current readiness |
| --- | --- |
| Brand/UI/login/navigation | Implemented foundation; Inter typography and responsive shell available |
| Super Admin/client provisioning | Manual provisioning verified; subscription/billing and inactive-company access need work |
| Employee directory/profile/documents | Implemented foundation with targeted isolation tests; complete import/account lifecycle and real role workflow checks remain |
| Organization/shifts/leave setup | Partial; new-company configuration and ownership gaps block normal rollout |
| Attendance/leave | Existing working operations; timezone, setup, manager bulk authorization and integration validation remain |
| Payroll/payslips | Partial; reproduced runtime errors and calculation/integration gaps block end-to-end payroll |
| Recruitment/performance/lifecycle | Existing CRUD and UI; tenant enforcement and cross-module handoffs need completion |
| Engagement/helpdesk/notifications | Existing functionality; ownership, permission and delivery verification remain |
| Tax declaration/POI/password-reset delivery | Deliberately unavailable until backend support exists |
| Advanced reports/teams/locations/travel | Further scope; not required for a restricted core-HR pilot unless promised to the customer |

## Recommended implementation order

1. Security and access: dependency upgrade, tenant/manager boundaries, disabled
   company access, entitlement enforcement, safe/disabled billing endpoints.
2. First-company setup: shared account provisioning, aligned password rules,
   organization masters, shifts, holidays, leave types and opening balances.
3. Daily HR: employee login, check-in/break/check-out, corrections, leave request,
   manager decision and correctly updated balances, across business-date boundaries.
4. Payroll: one compensation source, correct calculations and transactional run,
   approvals, real PDF, employee download and verified test email.
5. Lifecycle and operations: onboarding/offboarding handoffs, access removal,
   asset return, notifications, reports and deployment hardening.

## End-to-end acceptance gate

On an isolated staging PostgreSQL database, exercise this journey in the browser:

Super Admin creates company -> assigns plan/features -> company owner signs in ->
sets up HR/Manager, departments/designations, shifts, holidays, leave and salary ->
HR creates employee and assigns manager -> employee signs in -> records attendance ->
requests leave -> manager approves -> HR gives final approval -> balance updates ->
HR generates and approves
payroll -> employee downloads an actual payslip PDF -> offboarding disables access.

Repeat with a second company. Confirm unrelated employees/managers cannot read,
modify, approve, export or download each other's data. Test inactive companies,
expired subscriptions, failed operations, retries, and refreshed pages. Do not use
mocked APIs for this gate. Payroll can only pass once agreed calculation examples
match exactly and partial failures cannot leave inconsistent records.

A controlled pilot can follow that gate. Broad production launch requires the
security, recovery, deployment and monitoring checks above as well. Avoid invented
completion percentages or calendar estimates until the blocker fixes are scoped.
