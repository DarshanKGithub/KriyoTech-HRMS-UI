'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { hasFeature } from '@/lib/entitlements';
import { useToast } from '@/components/providers/ToastProvider';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminBadge, type TailAdminBadgeColor } from '@/components/tailadmin/Badge';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Workspace = {
  scope: 'platform' | 'organization' | 'team' | 'personal'; as_of: string; timezone: string; employee_linked: boolean;
  metrics: { key: string; label: string; value: number | string | null; description: string }[];
  departments: { name: string; count: number }[];
  pending_leaves: { id: string; employee_name: string; leave_type: string; start_date: string; end_date: string; status: string }[];
  tasks: { id: string; title: string; status: string; due_date: string | null }[];
  holidays: { id: string; name: string; date: string }[];
  leave_balances: { name: string; days: number }[];
  attendance: { id: string; status: string; check_in_time: string | null; check_out_time: string | null } | null;
  latest_payslip: { id: string; month: number; year: number; net_salary: number; status: string } | null;
};

function badgeColor(status: string): TailAdminBadgeColor {
  const normalized = status.toLowerCase();
  if (['active', 'approved', 'completed', 'paid', 'hired'].includes(normalized)) return 'success';
  if (['pending', 'draft', 'in_progress'].includes(normalized)) return 'warning';
  if (['inactive', 'rejected', 'cancelled'].includes(normalized)) return 'light';
  return 'info';
}

export function RoleDashboard() {
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['workspace-dashboard', user?.id, user?.tenant_id, user?.role],
    queryFn: ({ signal }) => apiRequest<Workspace>('/dashboard/workspace', token, { signal }),
    enabled: Boolean(token),
  });
  const data = query.data;
  const go = (href: string) => router.push(href as Route);
  const attendanceEnabled = hasFeature(user?.entitlements ?? [], 'attendance_tracking') && Boolean(user?.employee_id) && hasPermission('mark_attendance');
  const payrollEnabled = hasFeature(user?.entitlements ?? [], 'payroll') && (hasPermission('view_payroll') || hasPermission('view_payslip_own'));
  const attendance = useMutation({
    mutationFn: (action: 'check-in' | 'check-out') => apiRequest(`/attendance/${action}`, token, {
      method: 'POST', body: JSON.stringify({ employee_id: user?.employee_id, attendance_date: data?.as_of, [action === 'check-in' ? 'check_in_time' : 'check_out_time']: new Date().toISOString() }),
    }),
    onMutate: () => setAttendanceError(null),
    onSuccess: () => { showToast('Attendance recorded by the server.', 'success'); void queryClient.invalidateQueries({ queryKey: ['workspace-dashboard'] }); void queryClient.invalidateQueries({ queryKey: ['attendance'] }); },
    onError: error => setAttendanceError(getErrorMessage(error)),
  });
  const title = data?.scope === 'platform' ? 'Platform overview' : data?.scope === 'team' ? 'Your team at a glance' : data?.scope === 'organization' ? 'Workforce overview' : 'Your workspace';
  const firstName = user?.full_name.split(' ')[0] ?? 'there';
  const maxDepartmentCount = Math.max(1, ...(data?.departments.map(item => item.count) ?? []));

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-muted">Welcome back, {firstName}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-secondary md:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">
            {data ? `Live ${data.scope === 'personal' ? 'personal' : data.scope} data · ${data.as_of} · ${data.timezone}` : 'Your authorized workspace, with real data from KriyoHR.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <TailAdminButton variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>Refresh</TailAdminButton>
          {user?.role === 'Super Admin'
            ? <TailAdminButton onClick={() => go('/admin/clients')}>Manage clients</TailAdminButton>
            : hasPermission('create_employee') && <TailAdminButton onClick={() => go('/employees/create')}>Add employee</TailAdminButton>}
        </div>
      </header>

      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-secondary p-6 text-white sm:flex-row sm:items-center md:p-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-lime">KriyoHR workspace</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight md:text-2xl">
            {user?.role === 'Super Admin' ? 'Your organizations, in one view.' : `Good to see you, ${firstName}.`}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            {user?.role === 'Super Admin' ? 'Review client workspaces and platform activity.' : 'Here is the latest information available to your account.'}
          </p>
        </div>
        {data && <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
          <p className="text-sm font-semibold">{data.as_of}</p><p className="mt-0.5 text-xs text-white/70">{data.timezone}</p>
        </div>}
      </section>

      {query.isError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/20 bg-error/5 px-4 py-3 text-sm text-error">
        <span>{getErrorMessage(query.error)}</span><TailAdminButton size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</TailAdminButton>
      </div>}

      <section aria-label="Workspace metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(query.isPending ? Array.from({ length: 4 }, (_, index) => ({ key: String(index), label: 'Loading metric', value: null, description: undefined })) : data?.metrics ?? []).map(metric => (
          <TailAdminCard key={metric.key} className="p-5">
            <p className="text-sm font-medium text-muted">{metric.label}</p>
            {query.isPending
              ? <div role="status" aria-label="Loading metric" className="mt-3 h-9 w-24 rounded bg-canvas" />
              : <p className="mt-3 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{metric.value ?? 'Unavailable'}</p>}
            {metric.description && <p className="mt-4 border-t border-line pt-3 text-xs leading-5 text-muted">{metric.description}</p>}
          </TailAdminCard>
        ))}
      </section>

      {data?.scope === 'platform' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[
            { title: 'Client organizations', description: 'Create clients, review their status, and manage subscriptions.', href: '/admin/clients', action: 'Open client directory' },
            { title: 'Feature packages', description: 'Configure product capabilities available to each organization.', href: '/admin/packages', action: 'Manage packages' },
            { title: 'Security & audit', description: 'Inspect recorded administration events and changes.', href: '/admin/audit-logs', action: 'Review audit logs' },
          ].map(card => (
            <TailAdminCard key={card.href} className="p-5">
              <h2 className="text-base font-semibold text-secondary">{card.title}</h2>
              <p className="mt-2 min-h-10 text-sm leading-6 text-muted">{card.description}</p>
              <TailAdminButton variant="outline" className="mt-4" onClick={() => go(card.href)}>{card.action}</TailAdminButton>
            </TailAdminCard>
          ))}
          <div role="status" className="rounded-xl border border-info/20 bg-info/5 px-4 py-3 text-sm text-info lg:col-span-3">
            This platform account manages client organizations. Employee attendance and payroll belong to individual client workspaces.
          </div>
        </div>
      ) : data && (
        <>
          {!data.employee_linked && <div role="status" className="rounded-xl border border-info/20 bg-info/5 px-4 py-3 text-sm leading-6 text-info">
            Your account has no linked employee record. Organization reporting remains available to authorized administrators; personal attendance and payslips require an employee profile.
          </div>}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {data.scope !== 'personal' && <TailAdminCard className="p-5 xl:col-span-7">
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-secondary">{data.scope === 'team' ? 'Direct reports by department' : 'Employees by department'}</h2>
              </div>
              {data.departments.length ? (
                <div className="space-y-4" role="img" aria-label={`Employee distribution: ${data.departments.map(item => `${item.name}: ${item.count}`).join(', ')}`}>
                  {data.departments.map(item => (
                    <div key={item.name}>
                      <div className="mb-1.5 flex justify-between gap-3 text-sm"><span className="truncate text-secondary">{item.name}</span><span className="font-medium tabular-nums text-muted">{item.count}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.max(3, item.count / maxDepartmentCount * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              ) : <p className="py-6 text-center text-sm text-muted">No department data. Employees assigned to departments will appear here.</p>}
              {!!data.departments.length && <details className="mt-4 border-t border-line pt-2">
                <summary className="cursor-pointer py-2 text-sm font-medium text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">View chart data</summary>
                <div className="overflow-x-auto rounded-lg border border-line">
                  <TailAdminTable aria-label="Employees by department">
                    <TailAdminTableHead><TailAdminTableRow><TailAdminTableCell isHeader>Department</TailAdminTableCell><TailAdminTableCell isHeader className="text-right">Employees</TailAdminTableCell></TailAdminTableRow></TailAdminTableHead>
                    <TailAdminTableBody>{data.departments.map(item => <TailAdminTableRow key={item.name}><TailAdminTableCell>{item.name}</TailAdminTableCell><TailAdminTableCell className="text-right tabular-nums">{item.count}</TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody>
                  </TailAdminTable>
                </div>
              </details>}
            </TailAdminCard>}

            {data.scope !== 'personal' && <TailAdminCard className="p-5 xl:col-span-5">
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-secondary">Leave approvals</h2>
                {hasFeature(user?.entitlements ?? [], 'leave_management') && <TailAdminButton size="sm" variant="outline" onClick={() => go('/leaves')}>View requests</TailAdminButton>}
              </div>
              {data.pending_leaves.length ? <ul className="divide-y divide-line">
                {data.pending_leaves.map(item => <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-secondary">{item.employee_name}</p><p className="mt-1 text-xs text-muted">{item.leave_type} · {item.start_date} to {item.end_date}</p></div>
                  <TailAdminBadge color={badgeColor(item.status)}>{item.status.replace(/_/g, ' ')}</TailAdminBadge>
                </li>)}
              </ul> : <p className="py-6 text-center text-sm text-muted">No pending leave requests.</p>}
            </TailAdminCard>}

            {data.employee_linked && <TailAdminCard className="p-5 xl:col-span-4">
              <h2 className="mb-4 border-b border-line pb-3 text-sm font-semibold text-secondary">Today&apos;s attendance</h2>
              <p className="mb-3 text-xs text-muted">{data.as_of} · {data.timezone}</p>
              {data.attendance ? <div className="space-y-2 text-sm text-secondary">
                <TailAdminBadge color={badgeColor(data.attendance.status)}>{data.attendance.status.replace(/_/g, ' ')}</TailAdminBadge>
                <p>In: {data.attendance.check_in_time ? new Date(data.attendance.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: data.timezone }) : 'Not recorded'}</p>
                <p>Out: {data.attendance.check_out_time ? new Date(data.attendance.check_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: data.timezone }) : 'Not recorded'}</p>
              </div> : <p className="text-sm text-muted">No check-in recorded today.</p>}
              {attendanceError && <div role="alert" className="mt-3 rounded-lg border border-error/20 bg-error/5 px-3 py-2 text-sm text-error">{attendanceError}</div>}
              {attendanceEnabled ? <div className="mt-4 flex flex-wrap gap-2">
                <TailAdminButton disabled={attendance.isPending || query.isFetching || Boolean(data.attendance?.check_in_time)} onClick={() => attendance.mutate('check-in')}>{attendance.isPending ? 'Recording…' : 'Check in'}</TailAdminButton>
                <TailAdminButton variant="outline" disabled={attendance.isPending || query.isFetching || !data.attendance?.check_in_time || Boolean(data.attendance?.check_out_time)} onClick={() => attendance.mutate('check-out')}>Check out</TailAdminButton>
              </div> : <p className="mt-3 text-xs text-muted">Attendance actions are not enabled for this account.</p>}
            </TailAdminCard>}

            {data.employee_linked && <TailAdminCard className="p-5 xl:col-span-4">
              <h2 className="mb-4 border-b border-line pb-3 text-sm font-semibold text-secondary">Leave balances</h2>
              {data.leave_balances.length ? <ul className="divide-y divide-line">
                {data.leave_balances.map(item => <li key={item.name} className="flex justify-between gap-3 py-3 first:pt-0 last:pb-0"><span className="text-sm text-secondary">{item.name}</span><span className="text-sm font-semibold tabular-nums text-secondary">{item.days} days</span></li>)}
              </ul> : <p className="py-6 text-center text-sm text-muted">No balances configured. Your HR team can assign leave entitlements.</p>}
              {hasFeature(user?.entitlements ?? [], 'leave_management') && hasPermission('request_leave') && <TailAdminButton variant="outline" className="mt-4" onClick={() => go('/leaves')}>Apply for leave</TailAdminButton>}
            </TailAdminCard>}

            {data.employee_linked && <TailAdminCard className="p-5 xl:col-span-4">
              <h2 className="mb-4 border-b border-line pb-3 text-sm font-semibold text-secondary">Your tasks</h2>
              {data.tasks.length ? <ul className="divide-y divide-line">
                {data.tasks.map(task => <li key={task.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-secondary">{task.title}</p><p className="mt-1 text-xs text-muted">{task.due_date ? `Due ${task.due_date}` : 'No due date'}</p></div>
                  <TailAdminBadge color={badgeColor(task.status)}>{task.status.replace(/_/g, ' ')}</TailAdminBadge>
                </li>)}
              </ul> : <p className="py-6 text-center text-sm text-muted">You&apos;re all caught up. No open personal tasks were returned by the server.</p>}
              <TailAdminButton variant="outline" className="mt-4" onClick={() => go('/todo')}>Open tasks</TailAdminButton>
            </TailAdminCard>}

            <TailAdminCard className={`p-5 ${payrollEnabled && data.employee_linked ? 'xl:col-span-8' : 'xl:col-span-12'}`}>
              <h2 className="mb-4 border-b border-line pb-3 text-sm font-semibold text-secondary">Upcoming holidays</h2>
              {data.holidays.length ? <ul className="divide-y divide-line">
                {data.holidays.map(holiday => <li key={holiday.id} className="flex justify-between gap-3 py-3 first:pt-0 last:pb-0"><span className="text-sm font-medium text-secondary">{holiday.name}</span><span className="text-sm text-muted">{holiday.date}</span></li>)}
              </ul> : <p className="py-6 text-center text-sm text-muted">No upcoming holidays.</p>}
            </TailAdminCard>

            {payrollEnabled && data.employee_linked && <TailAdminCard className="p-5 xl:col-span-4">
              <h2 className="mb-4 border-b border-line pb-3 text-sm font-semibold text-secondary">Latest published payslip</h2>
              {data.latest_payslip ? <>
                <p className="text-sm text-muted">{data.latest_payslip.month}/{data.latest_payslip.year}</p>
                <p className="my-3 text-2xl font-semibold tracking-tight text-secondary">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(data.latest_payslip.net_salary)}</p>
                <TailAdminBadge color={badgeColor(data.latest_payslip.status)}>{data.latest_payslip.status.replace(/_/g, ' ')}</TailAdminBadge>
                <TailAdminButton variant="outline" className="mt-4" onClick={() => go('/payroll/payslips')}>View payslips</TailAdminButton>
              </> : <p className="py-6 text-center text-sm text-muted">No published payslip. Only approved or paid payslips appear here.</p>}
            </TailAdminCard>}
          </div>
        </>
      )}
    </div>
  );
}

