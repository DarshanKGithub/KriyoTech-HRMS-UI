'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState, EmptyState } from '@/components/common/States';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { businessDate } from '@/lib/businessDate';
import { useToast } from '@/components/providers/ToastProvider';
import type { PayslipPublic } from '@/types/api.generated';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Result = { total_employees: number; successful: number; failed: number; already_exists: number; errors: { employee_name: string; error: string }[] };

export default function PayrollRunPage() {
  const { token, user } = useAuth();
  const date = businessDate(user?.tenant?.timezone);
  const previous = new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 2, 1);
  const [month, setMonth] = useState(`${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, '0')}`);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const cache = useQueryClient();
  const { showToast } = useToast();
  const [year, number] = month.split('-').map(Number);
  const query = useQuery({ queryKey: ['payroll-run', user?.tenant_id, month, page], queryFn: ({ signal }) => apiRequest<{ items: PayslipPublic[]; total: number }>(`/payroll/payslips?month=${number}&year=${year}&size=20&page=${page}`, token, { signal }), enabled: Boolean(token && year && number) });
  const payrollPage = query.data ?? { items: [], total: 0 };
  const employees = useQuery({ queryKey: ['payroll-run-employees', user?.tenant_id], queryFn: ({ signal }) => apiRequest<{ items: { id: string; full_name: string }[] }>('/employees/?size=100', token, { signal }), enabled: Boolean(token) });
  const mutation = useMutation({ mutationFn: ({ path }: { path: string }) => apiRequest<Result>(path, token, { method: 'POST', body: path === '/payroll/runs' ? JSON.stringify({ month: number, year }) : undefined }), onSuccess: (data, variables) => { if (variables.path === '/payroll/runs') setResult(data); showToast('Payroll updated.', 'success'); void cache.invalidateQueries({ queryKey: ['payroll-run'] }); }, onError: error => showToast(getErrorMessage(error), 'error') });
  const pageCount = Math.ceil(payrollPage.total / 20);
  const monthMax = `${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, '0')}`;

  return <div className="space-y-5 p-4 md:p-6"><PageHeader title="Run payroll" description="Generate drafts for a completed month, review each payslip, then approve it." />
    <TailAdminCard className="p-5"><div className="max-w-md space-y-4"><TailAdminInput label="Payroll month" type="month" value={month} max={monthMax} onChange={event => { setMonth(event.target.value); setResult(null); setPage(1); }} /><div role="note" className="rounded-lg border border-info/20 bg-info/10 px-3 py-2.5 text-sm leading-5 text-info">Save compensation and verify attendance and approved leave before generating drafts. Marking a payslip paid records an external payment; it does not transfer money.</div><TailAdminButton disabled={mutation.isPending || !month} onClick={() => mutation.mutate({ path: '/payroll/runs' })}>{mutation.isPending ? 'Processing…' : 'Generate payroll drafts'}</TailAdminButton>
      {result && <div role="status" className={`rounded-lg border px-3 py-2.5 text-sm ${result.failed ? 'border-warning/20 bg-warning/10 text-warning' : 'border-success/20 bg-success/10 text-success'}`}><p>{result.successful} generated · {result.already_exists} existing · {result.failed} failed</p>{result.errors.map((item, index) => <p key={`${item.employee_name}-${index}`} className="mt-1">{item.employee_name}: {item.error}</p>)}</div>}</div></TailAdminCard>
    {query.isLoading ? <LoadingState label="Loading payroll records" /> : query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[850px]"><TailAdminTableHead><TailAdminTableRow>{['Employee', 'Worked days', 'Unpaid days', 'Net pay (INR)', 'Status', 'Actions'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{payrollPage.items.map(row => <TailAdminTableRow key={row.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium">{employees.data?.items.find(employee => employee.id === row.employee_id)?.full_name ?? row.employee_id}</TailAdminTableCell><TailAdminTableCell>{row.days_worked}</TailAdminTableCell><TailAdminTableCell>{row.days_absent}</TailAdminTableCell><TailAdminTableCell>{row.net_salary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={row.status === 'approved' ? 'success' : row.status === 'paid' ? 'primary' : row.status === 'draft' ? 'warning' : 'light'}>{row.status}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell>{row.status === 'draft' && <TailAdminButton size="sm" variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ path: `/payroll/payslips/${row.id}/approve` })}>Approve draft</TailAdminButton>}{row.status === 'approved' && <TailAdminButton size="sm" variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ path: `/payroll/payslips/${row.id}/mark-paid` })}>Record as paid</TailAdminButton>}</TailAdminTableCell></TailAdminTableRow>)}{!payrollPage.items.length && <TailAdminTableRow><TailAdminTableCell colSpan={6}><EmptyState title="No payslips for this month" /></TailAdminTableCell></TailAdminTableRow>}</TailAdminTableBody></TailAdminTable></div>{pageCount > 1 && <footer className="flex items-center justify-end gap-3 border-t border-line px-4 py-3"><TailAdminButton size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</TailAdminButton><span className="text-sm text-muted">Page {page} of {pageCount}</span><TailAdminButton size="sm" variant="outline" disabled={page >= pageCount} onClick={() => setPage(value => value + 1)}>Next</TailAdminButton></footer>}</TailAdminCard>}
  </div>;
}
