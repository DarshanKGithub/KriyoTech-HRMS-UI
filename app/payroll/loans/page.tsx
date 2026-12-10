'use client';

import type { EmployeeLoanPublic } from '@/types/api.generated';
import { notify } from '@/lib/feedback';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, LoadingState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE = getApiBaseUrl();
const initialLoanForm = { loan_type: 'Personal', amount: 0, interest_rate: 0, emi_amount: 0, remaining_balance: 0 };

export default function LoansPage() {
  const { token, user, status } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<EmployeeLoanPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [openLoanModal, setOpenLoanModal] = useState(false);
  const [loanForm, setLoanForm] = useState(initialLoanForm);
  const fetchLoans = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/financials/loans`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Unable to load loans');
      setLoans(await res.json());
    } catch (err) { console.error(err); notify(err instanceof Error ? err.message : 'Unable to load loans'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => {
    if (status === 'ready' && !user) router.push('/login');
    else if (token && user) void fetchLoans();
    else if (status === 'ready') setLoading(false);
  }, [status, token, user, router, fetchLoans]);
  async function applyLoan() {
    try {
      const res = await apiFetch(`${API_BASE}/financials/loans`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...loanForm, remaining_balance: loanForm.amount }) });
      if (!res.ok) { notify('Failed to submit loan application'); return; }
      setOpenLoanModal(false); setLoanForm(initialLoanForm); await fetchLoans();
    } catch { notify('Network error'); }
  }
  const stats = useMemo(() => ({
    activeLoans: loans.filter(loan => loan.status === 'Approved' || loan.status === 'Pending').length,
    totalAmount: loans.reduce((sum, loan) => sum + (loan.amount || 0), 0),
    totalRemaining: loans.reduce((sum, loan) => sum + (loan.remaining_balance || 0), 0),
  }), [loans]);
  const items = [
    { label: 'Active loans', value: String(stats.activeLoans), icon: 'payroll' as const, color: 'text-brand-600 bg-brand-50' },
    { label: 'Total borrowed', value: `₹${stats.totalAmount.toLocaleString()}`, icon: 'savings' as const, color: 'text-success bg-success/10' },
    { label: 'Remaining balance', value: `₹${stats.totalRemaining.toLocaleString()}`, icon: 'calendar' as const, color: 'text-warning bg-warning/10' },
  ];
  const badgeColor = (loanStatus: string) => loanStatus === 'Approved' ? 'success' : loanStatus === 'Pending' ? 'warning' : 'light';

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Loans &amp; Advances</h1><p className="mt-1 text-sm text-muted">Review your loan applications and balances.</p></div><TailAdminButton onClick={() => setOpenLoanModal(true)} startIcon={<TailAdminIcon name="savings" className="size-4" />}>Apply for loan</TailAdminButton></header>
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <TailAdminCard key={item.label} className="flex items-center gap-4 p-5"><span className={`grid size-12 place-items-center rounded-xl ${item.color}`}><TailAdminIcon name={item.icon} className="size-6" /></span><div><p className="text-sm font-medium text-muted">{item.label}</p><p className="mt-1 text-xl font-semibold text-secondary">{loading ? 'Loading…' : item.value}</p></div></TailAdminCard>)}</div>
    {loading ? <LoadingState label="Loading loans" /> : loans.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No active loans found" /></TailAdminCard> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[720px]"><TailAdminTableHead><TailAdminTableRow>{['Loan type', 'Amount', 'EMI', 'Remaining', 'Status'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{loans.map(loan => <TailAdminTableRow key={loan.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{loan.loan_type}</TailAdminTableCell><TailAdminTableCell>₹{loan.amount?.toLocaleString()}</TailAdminTableCell><TailAdminTableCell>₹{loan.emi_amount?.toLocaleString()}</TailAdminTableCell><TailAdminTableCell className="font-medium">₹{loan.remaining_balance?.toLocaleString()}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={badgeColor(loan.status)}>{loan.status}</TailAdminBadge></TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div></TailAdminCard>}
    <TailAdminModal open={openLoanModal} onClose={() => setOpenLoanModal(false)} title="Apply for loan" description="Enter the requested loan amount and repayment details." size="md" footer={<><TailAdminButton variant="outline" onClick={() => setOpenLoanModal(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void applyLoan()}>Submit application</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Loan type" required value={loanForm.loan_type} onChange={event => setLoanForm(current => ({ ...current, loan_type: event.target.value }))} placeholder="e.g. Personal, Salary Advance" /><TailAdminInput label="Amount (₹)" type="number" min="0" required value={loanForm.amount} onChange={event => setLoanForm(current => ({ ...current, amount: Number.parseFloat(event.target.value) || 0 }))} /><TailAdminInput label="EMI amount (₹)" type="number" min="0" required value={loanForm.emi_amount} onChange={event => setLoanForm(current => ({ ...current, emi_amount: Number.parseFloat(event.target.value) || 0 }))} /></div>
    </TailAdminModal>
  </div>;
}
