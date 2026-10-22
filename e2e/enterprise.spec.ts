import { test, expect, type Page } from '@playwright/test';

const employee = { id: 'employee-1', full_name: 'Asha Patel', email: 'asha@example.test', department_id: null, designation_id: null, manager_id: null, is_active: true };
const user = { id: 'user-1', full_name: 'HR Reviewer', email: 'hr@example.test', role: 'HR', employee_id: 'hr-employee', tenant_id: 'tenant-a', entitlements: ['attendance_module', 'document_module', 'payroll_module'] };
const workspace = { scope: 'organization', as_of: '2026-10-22', timezone: 'Asia/Kolkata', employee_linked: true, metrics: [{ key: 'employees', label: 'Employees', value: 1, description: 'Organization employees' }], departments: [], pending_leaves: [], tasks: [], holidays: [], leave_balances: [], attendance: null, latest_payslip: null };
async function session(page: Page, options: { role?: string; permissionFailure?: boolean; permissions?: string[] } = {}) {
  const identity = { ...user, role: options.role ?? user.role };
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url');
  await page.addInitScript(({ identity, token }) => sessionStorage.setItem('hrms_auth_session', JSON.stringify({ token, user: identity })), { identity, token: `test.${payload}.signature` });
  await page.route('http://127.0.0.1:8000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path === '/auth/me/permissions') return route.fulfill({ status: options.permissionFailure ? 503 : 200, headers, json: options.permissionFailure ? { detail: 'Permission service unavailable' } : { role: identity.role, permissions: options.permissions ?? ['*'] } });
    const data = path === '/auth/me' ? identity : path === '/dashboard/workspace' ? { ...workspace, scope: identity.role === 'Super Admin' ? 'platform' : 'organization' } : path === '/notifications/user/me/unread-count' ? { unread_count: 0 } : path === '/employees/' ? { items: [employee], page: 1, size: 20, total: 1 } : path === '/org/departments' || path === '/org/designations' ? [] : path === '/employees/employee-1' ? employee : [];
    return route.fulfill({ status: 200, headers, json: data });
  });
}

test('platform account receives its dashboard and cannot open employee directory', async ({ page }) => {
  await session(page, { role: 'Super Admin' });
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Platform overview', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Employee directory', exact: true })).toHaveCount(0);
  await page.goto('/employees');
  await expect(page.getByText('Access restricted', { exact: true })).toBeVisible();
});

test('permission failure blocks page content and offers retry', async ({ page }) => {
  await session(page, { permissionFailure: true });
  await page.goto('/employees');
  await expect(page.getByRole('alert').filter({ hasText: 'Permission service unavailable' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Employee', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Retry', exact: true })).toBeVisible();
});

test('server employee directory, profile and failed creation keep truthful state', async ({ page }) => {
  await session(page);
  await page.goto('/employees');
  await expect(page.getByRole('grid')).toBeVisible();
  await expect(page.getByText('Asha Patel', { exact: true })).toBeVisible();
  await page.goto('/employees/employee-1');
  await expect(page.getByRole('heading', { name: 'Asha Patel', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Documents', exact: true })).toBeVisible();
  await page.goto('/employees/create');
  await page.getByLabel('Full name', { exact: false }).fill('New Employee');
  await page.getByLabel('Work email', { exact: false }).fill('new@example.test');
  await page.getByLabel('Initial password', { exact: false }).fill('Test-only-secret-123');
  await page.route('http://127.0.0.1:8000/employees/', route => route.request().method() === 'POST' ? route.fulfill({ status: 409, headers: { 'access-control-allow-origin': '*' }, json: { detail: 'Email is already registered' } }) : route.fallback());
  await page.getByRole('button', { name: 'Create employee', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Email is already registered' })).toBeVisible();
  await expect(page.getByLabel('Full name', { exact: false })).toHaveValue('New Employee');
  await expect(page).toHaveURL(/employees\/create$/);
});

for (const width of [390, 768, 1440]) {
  test(`workspace navigation fits ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await session(page);
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Workforce overview', exact: true })).toBeVisible();
    if (width < 1024) {
      await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
      await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true })).toBeVisible();
    } else {
      await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  });
}

test('expired server session returns to login', async ({ page }) => {
  await session(page);
  await page.route('http://127.0.0.1:8000/auth/me', route => route.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, json: { detail: 'Session expired' } }));
  await page.goto('/employees');
  await expect(page).toHaveURL(/login/);
  await expect(page.getByLabel('Work email', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('hrms_auth_session'))).toBeNull();
});

test('entitlement alone never grants payroll access', async ({ page }) => {
  await session(page, { permissions: ['view_dashboard', 'view_profile'] });
  await page.goto('/payroll');
  await expect(page.getByText('Access restricted', { exact: true })).toBeVisible();
});

test('recruitment stage changes appear only after server acceptance', async ({ page }) => {
  await session(page);
  let stage = 'Applied';
  let attempts = 0;
  await page.route('http://127.0.0.1:8000/recruitment/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path.endsWith('/status')) {
      attempts++;
      if (attempts === 1) return route.fulfill({ status: 503, headers, json: { detail: 'Stage update temporarily unavailable' } });
      stage = route.request().postDataJSON().status;
      return route.fulfill({ status: 200, headers, json: { id: 'application-1', job_id: 'job-1', candidate_id: 'candidate-1', status: stage, applied_at: '2026-10-22T09:00:00Z' } });
    }
    const data = path.endsWith('/jobs') ? { items: [{ id: 'job-1', title: 'Frontend engineer', status: 'Open' }] } : path.endsWith('/candidates') ? [{ id: 'candidate-1', first_name: 'Test', last_name: 'Candidate', email: 'candidate@example.test' }] : path.endsWith('/applications') ? [{ id: 'application-1', job_id: 'job-1', candidate_id: 'candidate-1', status: stage, applied_at: '2026-10-22T09:00:00Z' }] : [];
    return route.fulfill({ status: 200, headers, json: data });
  });
  await page.goto('/recruitment');
  await page.getByRole('tab', { name: 'Applications', exact: true }).click();
  const stageSelect = page.getByRole('combobox', { name: /^Stage for Test Candidate/ });
  await stageSelect.click();
  await page.getByRole('option', { name: 'Screening', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Stage update temporarily unavailable' })).toBeVisible();
  await expect(stageSelect).toHaveText('Applied');
  await stageSelect.click();
  await page.getByRole('option', { name: 'Screening', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Screening applications', exact: true }).getByText('Test Candidate', { exact: true })).toBeVisible();
});


for (const width of [390, 1440]) {
  test(`redesigned login is usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Hello again.', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Sign in to KriyoHR', exact: true }).click();
    await expect(page.getByText('Email is required.', { exact: true })).toBeVisible();
    await expect(page.getByText('Password is required.', { exact: true })).toBeVisible();
    await page.getByLabel('Password', { exact: true }).fill('Preview-password-only');
    await page.getByRole('button', { name: 'Show password', exact: true }).click();
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password', exact: true }).click();
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'password');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  });
}
