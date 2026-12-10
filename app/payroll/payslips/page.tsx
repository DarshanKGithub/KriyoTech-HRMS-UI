'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { notify } from '@/lib/feedback';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE = getApiBaseUrl();
type Payslip = { id: string; month: number; year: number; gross_salary: number; net_salary: number; status: string };
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const money = (amount: number) => `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PayslipsPage() {
  const auth = useAuth();
  const router = useRouter();
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchPayslips = useCallback(async () => {
    if (!auth.token) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/payroll/payslips`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (res.ok) { const data = await res.json(); setPayslips(data.items || []); setError(null); }
      else if (res.status !== 401) throw new Error('Error fetching payslips');
    } catch (err) { console.error(err); setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setLoading(false); }
  }, [auth.token]);
  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) router.push('/login');
    else if (auth.status === 'ready' && auth.token) void fetchPayslips();
    else if (auth.status === 'ready') setLoading(false);
  }, [auth.status, auth.token, auth.user, fetchPayslips, router]);
  async function downloadPayslip(id: string, month: number, year: number) {
    if (!auth.token) return;
    try {
      const res = await apiFetch(`${API_BASE}/payroll/payslips/${id}/pdf`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (!res.ok) { notify('Failed to download payslip'); return; }
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement('a'); link.href = url; link.download = `Payslip_${monthNames[month - 1]}_${year}.pdf`; link.click(); URL.revokeObjectURL(url);
    } catch (err) { console.error(err); notify('Error downloading payslip'); }
  }
  const kpiStats = useMemo(() => {
    const total = payslips.length;
    if (!total) return { total, average: 0, latest: 0 };
    const latest = payslips[0].net_salary;
    const average = payslips.reduce((sum, item) => sum + item.net_salary, 0) / total;
    return { total, average, latest };
  }, [payslips]);
  const stats = [
    { label: 'Latest net salary', value: money(kpiStats.latest), icon: 'payroll' as const, color: 'text-brand-600 bg-brand-50' },
    { label: 'Average net salary', value: money(kpiStats.average), icon: 'investment' as const, color: 'text-success bg-success/10' },
    { label: 'Total payslips', value: String(kpiStats.total), icon: 'receipt' as const, color: 'text-warning bg-warning/10' },
  ];

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5"><h1 className="text-2xl font-semibold tracking-tight text-secondary">My Payslips</h1><p className="mt-1 text-sm text-muted">Review and download your payroll statements.</p></header>
    {error && <ErrorState error={error} onRetry={() => void fetchPayslips()} />}
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stats.map(stat => <TailAdminCard key={stat.label} className="flex items-center gap-4 p-5"><span className={`grid size-12 shrink-0 place-items-center rounded-xl ${stat.color}`}><TailAdminIcon name={stat.icon} className="size-6" /></span><div><p className="text-sm font-medium text-muted">{stat.label}</p><p className="mt-1 text-xl font-semibold text-secondary">{loading ? 'Loading…' : stat.value}</p></div></TailAdminCard>)}</div>
    {loading ? <LoadingState label="Loading payslips" /> : payslips.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No payslips found" /></TailAdminCard> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[760px]"><TailAdminTableHead><TailAdminTableRow>{['Month / year', 'Gross salary', 'Net salary', 'Status', 'Action'].map((label, index) => <TailAdminTableCell key={label} isHeader className={index === 4 ? 'text-right' : ''}>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{payslips.map(payslip => <TailAdminTableRow key={payslip.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{monthNames[payslip.month - 1]} {payslip.year}</TailAdminTableCell><TailAdminTableCell>{money(payslip.gross_salary)}</TailAdminTableCell><TailAdminTableCell className="font-semibold">{money(payslip.net_salary)}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={payslip.status === 'Paid' ? 'success' : 'light'}>{payslip.status}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell className="text-right"><TailAdminButton size="sm" variant="outline" onClick={() => void downloadPayslip(payslip.id, payslip.month, payslip.year)} startIcon={<TailAdminIcon name="docs" className="size-4" />}>Download PDF</TailAdminButton></TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div></TailAdminCard>}
  </div>;
}
