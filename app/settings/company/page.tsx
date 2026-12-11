'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import type { Route } from 'next';
import dayjs from 'dayjs';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState } from '@/components/common/States';
import { useToast } from '@/components/providers/ToastProvider';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { AttendanceRules } from '@/components/attendance/AttendanceRules';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';

type LeaveType = { id: string; name: string; default_days_per_year: number; is_paid: boolean; is_active: boolean };
type Setup = { timezone: string; working_days: number[]; counts: Record<string, number>; leave_types: LeaveType[] };
type Employee = { id: string; full_name: string };
const salaryFields = { base_salary: 'Basic monthly salary', hra: 'House rent allowance', da: 'Dearness allowance', special_allowance: 'Special allowance', pf_percentage: 'PF percentage of basic', esi_percentage: 'Insurance percentage of gross', tax_bracket_percentage: 'Configured tax percentage of gross' };
type SalaryKey = keyof typeof salaryFields;
const initialSalary: Record<SalaryKey, string> = { base_salary: '', hra: '0', da: '0', special_allowance: '0', pf_percentage: '0', esi_percentage: '0', tax_bracket_percentage: '0' };
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const directoryLinks: [string, Route, string][] = [['Departments', '/org/departments', 'departments'], ['Designations', '/org/designations', 'designations'], ['Employees & roles', '/employees', 'employees'], ['Shifts', '/attendance/shifts', 'shifts'], ['Holidays', '/leaves/holidays', 'holidays']];

export default function CompanySetupPage() {
  const { token, user } = useAuth();
  const cache = useQueryClient();
  const { showToast } = useToast();
  const query = useQuery({ queryKey: ['company-setup', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Setup>('/org/setup', token, { signal }), enabled: Boolean(token) });
  const [zone, setZone] = useState('Asia/Kolkata');
  const [week, setWeek] = useState<number[]>([0, 1, 2, 3, 4]);
  const [leaveId, setLeaveId] = useState('');
  const [leaveName, setLeaveName] = useState('');
  const [days, setDays] = useState('0');
  const [paid, setPaid] = useState(true);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [balanceType, setBalanceType] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [balance, setBalance] = useState('');
  const [salary, setSalary] = useState(initialSalary);
  const [effective, setEffective] = useState(dayjs().format('YYYY-MM-DD'));
  useEffect(() => { if (query.data) { setZone(query.data.timezone); setWeek(query.data.working_days); } }, [query.data]);
  useEffect(() => { const timer = window.setTimeout(() => setDebounced(search), 300); return () => window.clearTimeout(timer); }, [search]);
  const employees = useQuery({ queryKey: ['setup-employees', user?.tenant_id, debounced], queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?size=30&q=${encodeURIComponent(debounced)}`, token, { signal }), enabled: Boolean(token) });
  const save = useMutation({ mutationFn: ({ path, body, method }: { path: string; body: unknown; method?: string }) => apiRequest(path, token, { method: method ?? 'PUT', body: JSON.stringify(body) }), onSuccess: () => { showToast('Company setup saved.', 'success'); void cache.invalidateQueries({ queryKey: ['company-setup'] }); void cache.invalidateQueries({ queryKey: ['workspace-dashboard'] }); }, onError: error => showToast(getErrorMessage(error), 'error') });
  const submit = (event: FormEvent, path: string, body: unknown, method?: string) => { event.preventDefault(); if (!save.isPending) save.mutate({ path, body, method }); };
  if (query.isPending) return <LoadingState label="Loading company setup" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;

  const sectionTitle = 'text-lg font-semibold text-secondary';
  return <div className="space-y-5 p-4 md:p-6">
    <PageHeader title="Company setup" description="Configure the working calendar, leave entitlements and compensation before your team starts using daily HR." />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{directoryLinks.map(([label, href, key]) => <TailAdminCard key={key} className="p-4"><p className="text-2xl font-semibold text-secondary">{query.data.counts[key] ?? 0}</p><Link href={href} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">{label}<TailAdminIcon name="services" className="size-4" /></Link></TailAdminCard>)}</div>
    <div role="note" className="rounded-xl border border-info/20 bg-info/10 px-4 py-3 text-sm leading-6 text-info">Company owners can create employees and assign HR or Manager roles from the employee directory. Paid modules require an active subscription and feature access assigned by the platform administrator.</div>
    {save.isError && <ErrorState error={save.error} />}
    <TailAdminCard className="p-4 sm:p-5"><AttendanceRules /></TailAdminCard>
    <div className="grid gap-4 xl:grid-cols-2">
      <TailAdminCard className="p-5"><form onSubmit={event => submit(event, '/org/settings', { timezone: zone, working_days: week })} className="space-y-4"><h2 className={sectionTitle}>Workweek &amp; timezone</h2><TailAdminInput label="Business timezone" required value={zone} onChange={event => setZone(event.target.value)} hint="IANA timezone, for example Asia/Kolkata. Used for business dates and payroll." /><fieldset><legend className="mb-2 text-sm font-medium text-gray-700">Working days</legend><div className="flex flex-wrap gap-2">{weekdays.map((day, index) => { const selected = week.includes(index); return <button key={day} type="button" aria-pressed={selected} onClick={() => setWeek(current => selected ? current.length > 1 ? current.filter(item => item !== index) : current : [...current, index].sort())} className={`min-h-10 rounded-lg border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${selected ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white text-muted hover:bg-canvas'}`}>{day}</button>; })}</div></fieldset><TailAdminButton type="submit" disabled={save.isPending}>Save work policy</TailAdminButton></form></TailAdminCard>
      <TailAdminCard className="p-5"><form onSubmit={event => submit(event, '/org/leave-types', { id: leaveId || null, name: leaveName, default_days_per_year: Number(days), is_paid: paid, is_active: true }, 'POST')} className="space-y-4"><h2 className={sectionTitle}>Leave policy</h2><TailAdminSelect label="Policy to edit" value={leaveId} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { const item = query.data.leave_types.find(type => type.id === e.target.value); setLeaveId(item?.id ?? ''); setLeaveName(item?.name ?? ''); setDays(String(item?.default_days_per_year ?? 0)); setPaid(item?.is_paid ?? true); }}><option value="">Create new policy</option>{query.data.leave_types.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}</TailAdminSelect><TailAdminInput label="Leave type name" required value={leaveName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLeaveName(e.target.value)} /><TailAdminInput label="Annual default days" required type="number" min="0" max="366" step="0.5" value={days} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDays(e.target.value)} /><label className="flex items-center gap-3 text-sm font-medium text-secondary"><input type="checkbox" checked={paid} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPaid(e.target.checked)} className="size-4 rounded border-line text-brand-600 focus:ring-brand-500" />Paid leave</label><TailAdminButton type="submit" disabled={save.isPending}>Save leave policy</TailAdminButton></form></TailAdminCard>
    </div>
    <TailAdminCard className="p-5"><h2 className={`${sectionTitle} mb-4`}>Employee setup</h2><div className="relative max-w-xl"><TailAdminInput label="Select employee for balances and salary" required value={employee?.full_name ?? search} onChange={event => { setEmployee(null); setSearch(event.target.value); }} placeholder="Search employees" />{search && !employee && <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-line bg-white p-1 shadow-theme-lg">{employees.isFetching ? <li className="px-3 py-2 text-sm text-muted">Searching…</li> : employees.data?.items.length ? employees.data.items.map(item => <li key={item.id}><button type="button" className="w-full rounded-md px-3 py-2 text-left text-sm text-secondary hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" onClick={() => { setEmployee(item); setSearch(''); }}>{item.full_name}</button></li>) : <li className="px-3 py-2 text-sm text-muted">No employees found.</li>}</ul>}</div>{employee && <p className="mt-2 text-xs text-muted">Selected employee ID: {employee.id}</p>}{employees.isError && <ErrorState error={employees.error} onRetry={() => void employees.refetch()} />}</TailAdminCard>
    <div className="grid gap-4 xl:grid-cols-2">
      <TailAdminCard className="p-5"><form onSubmit={event => submit(event, '/org/leave-balances', { employee_id: employee?.id, leave_type_id: balanceType, year: Number(year), granted_days: Number(balance) })} className="space-y-4"><h2 className={sectionTitle}>Opening leave balance</h2><TailAdminSelect label="Leave type" required value={balanceType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBalanceType(e.target.value)}><option value="">Select leave type</option>{query.data.leave_types.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}</TailAdminSelect><TailAdminInput label="Year" required type="number" min="2000" max="2200" value={year} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setYear(e.target.value)} /><TailAdminInput label="Granted days for the year" required type="number" min="0" max="366" step="0.5" value={balance} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBalance(e.target.value)} hint="Existing consumed leave is preserved when this grant changes." /><TailAdminButton type="submit" disabled={!employee || save.isPending}>Allocate balance</TailAdminButton></form></TailAdminCard>
      <TailAdminCard className="p-5"><form onSubmit={event => submit(event, '/financials/salary-structures', { employee_id: employee?.id, ...Object.fromEntries(Object.entries(salary).map(([key, value]) => [key, Number(value)])), effective_from: effective }, 'POST')} className="space-y-4"><h2 className={sectionTitle}>Salary &amp; deductions</h2><div role="note" className="rounded-lg border border-info/20 bg-info/10 px-3 py-2.5 text-sm leading-5 text-info">Enter approved monthly amounts and deduction percentages. These are configurable calculation rules; they do not certify statutory compliance. Payroll is generated for completed months.</div><TailAdminInput label="Salary effective from" type="date" required value={effective} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEffective(e.target.value)} /><div className="grid gap-4 sm:grid-cols-2">{(Object.keys(salaryFields) as SalaryKey[]).map(key => <TailAdminInput key={key} label={salaryFields[key]} type="number" min="0" step="0.01" max={key.endsWith('percentage') ? 100 : undefined} required value={salary[key]} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSalary(previous => ({ ...previous, [key]: e.target.value }))} />)}</div><TailAdminButton type="submit" disabled={!employee || save.isPending}>Save compensation</TailAdminButton></form></TailAdminCard>
    </div>
  </div>;
}
