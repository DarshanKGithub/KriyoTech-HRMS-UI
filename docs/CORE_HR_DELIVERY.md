# Core HR delivery — 22 October 2026

See [RELEASE_DELIVERY.md](RELEASE_DELIVERY.md) for the subsequent account recovery, tax proof review, workflow and release checks.

The four requested priorities are implemented for the tested local core HR workflow.
The earlier READINESS_AUDIT.md is a historical snapshot; this document records the subsequent fixes and evidence.

## Security

- Explicit company ownership now covers business models, ORM reads, identity-map lookups and writes. New foreign references must belong to the same company. Unowned legacy rows remain hidden instead of being assigned by email domain.
- Managers see their own records and direct reports, with configuration and payroll approval restricted to the appropriate organization roles. Company owners can complete organization setup.
- Inactive companies and inactive employee accounts are rejected during login and authenticated requests. Module APIs require both an active subscription and a module grant.
- Legacy billing order creation requires authentication and company ownership. Webhooks require the configured secret and a valid HMAC signature. Activation matches a stored order, amount and currency; replay is idempotent. Payment confirmation additionally requires a provider-confirmed captured payment.
- Plan assignment grants included module features. An existing user cannot be transferred into another company through the assignment endpoint.

## Company setup

Open **Administration → Company setup** (`/settings/company`) using an owner, HR or organization administrator account.

- Set the IANA business timezone and working week.
- Follow setup links to departments, designations, employees, shifts and holidays; counts come from the company database.
- Create or update paid/unpaid leave policies, including fractional annual entitlements.
- Allocate employee opening balances while preserving consumed days.
- Save compensation, allowances, deduction percentages and salary effective dates. Basic salary history feeds the payroll engine.
- Public and administrator company creation share atomic provisioning. Duplicate identities return a conflict. New passwords require eight characters; login and old-password verification accept existing credentials.

## Daily workflow

- Repeated punches and invalid break/checkout sequences are rejected. Company-local dates and shift lateness calculations share business timezone helpers.
- Corrections validate their employee/date link and recalculate lateness and half-day status. Cross-company correction approval and self-approval are blocked.
- Leave checks working days, holidays, half-day sessions and overlapping requests. Manager approval moves a request to HR; final approval deducts paid leave atomically. Request, employee and balance locks protect approval and initial balance creation.
- Dashboards include pending Manager/HR requests and use the company business date.
- The separate attendance worker checks company shift-end cutoffs, including overnight shifts. Run `python -B manage.py run_scheduler` from the configured server environment when scheduled checkout is required.

## Payroll

Open **Payroll & compensation → Run payroll** (`/payroll/run`).

- Choose a completed month and generate drafts. The result reports successful, existing and failed employees individually; missing compensation produces an actionable error.
- Calculations use the company workweek, holidays, salary effective dates, joining date, attendance and approved paid leave. Half days remain fractional. Decimal arithmetic rounds currency amounts.
- Compensation allowances and configured PF/insurance/tax percentages feed payslip components. Salary history is preserved; duplicate employee/month payslips are rejected.
- Review paginated drafts, approve them and record externally completed payments. Recording paid status does not initiate a bank transfer.
- Payslip detail crashes are fixed. Downloads use real ReportLab PDF bytes and a binary file response.

## Verification

- Full backend suite: **112 passed**.
- Core API journey against an isolated PostgreSQL schema: **10 passed**. The schema is removed after testing.
- Existing browser regression suite: **11 passed**, using one worker for reliable execution on this workstation.
- Real browser journey against isolated Django/PostgreSQL: **1 passed**. It signs in, saves work policy and leave policy, allocates a fractional balance, saves compensation, generates and approves payroll, then downloads a PDF and verifies its PDF signature. API responses are not mocked.
- Production Next.js build and TypeScript checks pass. Existing unrelated lint warnings remain.
- Next.js and its matching ESLint configuration were upgraded to 15.5.28. Remaining dependency advisories need separate review; this is not a claim of a vulnerability-free dependency tree.

Reproduce backend checks with `python -B -m pytest -q`, PostgreSQL checks with `python -B tools/validate_postgres_journey.py`, and the real browser check with `python -B tools/validate_browser_journey.py` after starting the production UI preview on port 3011. These commands require the project's configured environment and installed dependencies. The browser runner creates and removes its own PostgreSQL schema and Django server on port 8001.

## Local database and runtime

A verified PostgreSQL custom-format backup was saved under the server's ignored `.venv-local/backups/` directory before the upgrade. The upgrade passed twice inside a rolled-back PostgreSQL transaction, then was applied atomically and recorded as Alembic revision `20261022_secure_hr`. No unowned legacy rows were reported by the applied upgrade. Django was restarted on 127.0.0.1:8000. The verified production UI build is serving http://localhost:3000; the development process had stalled during startup and was replaced with the working production server. Live health/login returned 200, and the platform-to-company access boundary returned 403 as expected.

To serve the same production build from PowerShell in the UI directory: `$env:NEXT_BUILD_DIR='.next-core-preview'; npm run start -- -H localhost -p 3000`. Rebuild with the same build-directory environment variable after editing UI code.

## Operational boundaries

The tested core journey supports a local pilot. Production hosting, TLS, production secrets, monitoring and scheduled-worker deployment still require environment-specific setup. Live payment-provider transactions and outbound payslip email were not executed. Deduction percentages are company-configured calculation rules; statutory payroll compliance, tax filing and banking integrations require separate validation. The built preview and tests do not certify every module in the wider product.
