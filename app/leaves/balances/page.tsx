'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { apiFetch, API_BASE_URL } from '@/lib/apiBase';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminSelect } from '@/components/tailadmin/Select';

type LeaveBalance = { id: string; leave_type_name: string; year: number; granted_days: number; balance_days: number };

export default function LeaveBalancesPage() {
  const auth = useAuth();
  const router = useRouter();
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const fetchBalances = useCallback(async () => {
    if (!auth.token) return;
    try {
      const res = await apiFetch(`${API_BASE_URL}/leave/balances/with-details`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (res.ok) setBalances(await res.json() || []);
      else if (res.status !== 401) setError('Error fetching balances');
    } catch (err) { console.error(err); setError('Network error'); }
    finally { setLoading(false); }
  }, [auth.token]);
  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) router.push('/login');
    else if (auth.status === 'ready' && auth.token) void fetchBalances();
    else if (auth.status === 'ready') setLoading(false);
  }, [auth.status, auth.token, auth.user, fetchBalances, router]);
  useEffect(() => {
    if (!balances.length) return;
    const years = [...new Set(balances.map(balance => balance.year))].sort((a, b) => b - a);
    if (!years.includes(selectedYear)) setSelectedYear(years[0]);
  }, [balances, selectedYear]);
  const yearOptions = [...new Set([new Date().getFullYear(), ...balances.map(balance => balance.year)])].sort((a, b) => b - a);
  const currentYearBalances = balances.filter(balance => balance.year === selectedYear);
  function downloadYearBalancesCsv() {
    if (!currentYearBalances.length) { setError('No balances available to export for selected year.'); return; }
    const header = ['leave_type', 'year', 'granted_days', 'balance_days', 'consumed_days'];
    const rows = currentYearBalances.map(balance => [JSON.stringify(balance.leave_type_name), String(balance.year), String(balance.granted_days), String(balance.balance_days), String(Math.max(balance.granted_days - balance.balance_days, 0))].join(','));
    const url = URL.createObjectURL(new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = `leave-balances-${selectedYear}.csv`; document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
  }
  function colorForLeaveType(name: string) {
    const lower = name.toLowerCase();
    if (lower.includes('sick')) return { fill: 'bg-error', text: 'text-error' };
    if (lower.includes('casual')) return { fill: 'bg-warning', text: 'text-warning' };
    return { fill: 'bg-brand-600', text: 'text-brand-600' };
  }

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="balance" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Leave Balances</h1><p className="mt-1 text-sm text-muted">Available and used days by leave type.</p></div></div><div className="flex flex-wrap items-end gap-2"><TailAdminButton variant="outline" onClick={() => router.push('/leaves')}>Apply leave</TailAdminButton><TailAdminButton onClick={downloadYearBalancesCsv} startIcon={<TailAdminIcon name="docs" className="size-4" />}>Export CSV</TailAdminButton><TailAdminSelect aria-label="Balance year" value={String(selectedYear)} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedYear(Number(e.target.value))} className="w-28">{yearOptions.map(year => <option key={year} value={String(year)}>{year}</option>)}</TailAdminSelect></div></header>
    {error && <ErrorState error={error} />}
    {loading ? <LoadingState label="Loading leave balances" /> : currentYearBalances.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{currentYearBalances.map(balance => {
      const consumed = balance.granted_days - balance.balance_days;
      const utilization = balance.granted_days > 0 ? Math.min(Math.max(consumed / balance.granted_days * 100, 0), 100) : 0;
      const colors = colorForLeaveType(balance.leave_type_name);
      return <TailAdminCard key={balance.id} className="flex min-h-64 flex-col p-5"><div className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${colors.fill}`} /><h2 className="font-semibold text-secondary">{balance.leave_type_name}</h2></div><div className="my-6 text-center"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Available balance</p><p className={`mt-1 text-5xl font-semibold ${colors.text}`}>{balance.balance_days.toString().padStart(2, '0')}</p></div><div className="mt-auto"><div className="mb-2 flex justify-between text-xs font-medium text-muted"><span>Consumed: {consumed}</span><span>Granted: {balance.granted_days}</span></div><div className="h-2 overflow-hidden rounded-full bg-canvas"><div className={`h-full rounded-full ${colors.fill} transition-[width] duration-700`} style={{ width: `${utilization}%` }} /></div></div></TailAdminCard>;
    })}</div> : <TailAdminCard className="p-6"><EmptyState title="No leave balances for selected year" description="Try another year or wait until balances are generated." /></TailAdminCard>}
  </div>;
}
