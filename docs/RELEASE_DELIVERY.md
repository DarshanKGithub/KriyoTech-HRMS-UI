# Account recovery and HR workflow release

Updated 23 October 2026. This follows CORE_HR_DELIVERY.md.

## Implemented

- Employee invitations and password recovery use expiring, single-use links, hashed token storage and an encrypted persistent email outbox. Password changes, recovery, company deactivation and offboarding revoke sessions. Login attempts are throttled. Account security lists sessions and supports individual/all-session revocation.
- Leave cancellation restores the recorded deduction once. Historical deductions that cannot be proven require HR review. Existing payroll blocks approval and reversal for the affected period.
- In-app workflow notifications respect recipient preferences and company boundaries. SMTP notifications queue for delivery, retry temporary failures and record final delivery status. SMS and push require configured providers.
- Onboarding validates completion checklists. Closing an exit requires returned assets and an eligible last working day, then disables employee access and revokes sessions. Lifecycle forms select employees by name.
- Recruitment, performance, helpdesk, employee documents and company CSV reports have cross-module integration coverage, including imported users whose employee and login IDs differ.
- Employees can save tax declarations, upload supporting proof and submit for HR review. HR can approve a supported amount or reject with a review note. These workflows do not perform statutory tax computation or filing.

## Local backend startup

Use PowerShell in `AviCorex-HRMS-Server`:

```powershell
.\.venv-local\Scripts\Activate.ps1
$env:PYTHONPATH="$PWD\.django-deps-release;$PWD"
python -B manage.py upgrade_hrms_release
python -B manage.py runserver 127.0.0.1:8000 --noreload
```

In a second terminal, repeat activation and PYTHONPATH, then run `python -B manage.py run_mail_worker`. For a new installation, install `requirements.lock.txt` into the chosen virtual environment; the extra PYTHONPATH above is specific to the existing local installation's isolated dependency directory.

Settings read `.env` then ignored `.env.local`, with process environment variables taking precedence. Real local configuration was preserved in `.env.local`; tracked `.env` was sanitized. Keep the local signing key stable: rotating it invalidates JWT sessions and prevents decrypting already queued mail. Configure a separate production signing key and Django secret. Historical secrets already committed to Git require provider-side rotation; sanitizing the working tree does not erase Git history.

SMTP authentication was rechecked on 23 October: TLS connection succeeds, but the configured provider disconnects during authentication. No external test email was sent. Invitation/reset delivery is verified against an isolated SMTP server, including actual email contents and browser use of the links. External delivery remains dependent on working provider credentials/configuration.

## Reproduce checks

Final local results on 23 October 2026:

- Backend regression suite: **125 passed**.
- Real PostgreSQL integration journeys: **23 passed**; temporary schema removed.
- Browser suite: **14 passed** (11 enterprise checks and 3 real PostgreSQL/SMTP journeys). The two-company journey covers provisioning, company setup and attendance rules, employee creation, breaks, Manager-to-HR leave approval and reversal, half-day payroll and PDF download, proof submission and HR review, hiring, helpdesk, employee performance goals, onboarding, blocked exit before asset return, successful exit/access revocation, CSV reports, cross-company isolation and inactive-company blocking.
- Final Next.js production build, TypeScript/build lint checks, dependency policy gate and Git whitespace checks pass. Existing unrelated hook-dependency warnings remain.
- Local release migration applied twice successfully. Live backend health, Super Admin login/session listing/logout and UI login page return 200. The local mail worker is running. Existing user-started web servers were preserved.

The backend runtime audit reports no known vulnerabilities. The frontend exception below remains explicit; this is not a claim of a vulnerability-free development dependency tree. GitHub-hosted CI has not yet been executed.

From the configured backend environment:

```powershell
python -B -m pytest -q
python -B tools/validate_postgres_journey.py
$env:NEXT_BUILD_DIR='.next-release-runtime'
python -B tools/run_release_acceptance.py
```

The browser runner uses PostgreSQL in a temporary schema, Django on port 8001, Next.js on localhost:3011, an isolated SMTP mailbox, and a mail worker. It removes its schema and stops its own services after completion. It requires the selected Next build to exist. Browser test traces are kept on failure under the UI's ignored `.next/release-browser-results` directory.

UI checks: `npm run lint`, `npm run build` and `npm run audit:release`. Select a build directory with NEXT_BUILD_DIR consistently for both build and start. The final release directory is `.next-release-runtime`.

## Dependencies and CI

Backend JWT handling now uses PyJWT with a fixed algorithm and required subject/expiry. Runtime dependencies are pinned in `requirements.lock.txt`; a clean installed runtime audit reported no known vulnerabilities. Frontend compatible updates remove runtime advisories. Seven high-severity development dependency findings trace to one unpatched braces advisory, GHSA-vfj7-8cjw-p6xm. The narrowly scoped exception in `tools/dependency-exceptions.json` expires 22 November 2026; the release gate rejects new high/critical findings or an expired exception.

Both repositories contain GitHub Actions release checks. They have not been pushed or run on GitHub. The UI full-stack job checks out the backend separately; a private backend repository needs a read-capable `HRMS_CI_TOKEN`. Set HRMS_SERVER_REPOSITORY/HRMS_SERVER_REF repository variables when testing another repository/ref, and publish the corresponding backend code before running that job.

Database backups are stored in the backend's ignored `.venv-local/backups` directory. The release migration is `20261022_account_release`; its upgrade command is repeatable. Production hosting, HTTPS, worker supervision, monitoring and provider configuration remain deployment-specific work.
