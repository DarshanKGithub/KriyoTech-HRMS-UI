'use client';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { apiRequest } from '@/lib/api';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';

type Employee = { id: string; full_name: string; email: string };
export function EmployeePicker({ label = 'Employee', value, onChange }: { label?: string; value: string; onChange: (id: string) => void }) {
  const { token, user } = useAuth();
  const [search, setSearch] = useState('');
  const query = useQuery({ queryKey: ['employee-picker', user?.tenant_id, search], queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?size=30&q=${encodeURIComponent(search)}`, token, { signal }), enabled: Boolean(token) });
  const selected = useQuery({ queryKey: ['employee-picker-selected', user?.tenant_id, value], queryFn: ({ signal }) => apiRequest<Employee>(`/employees/${value}`, token, { signal }), enabled: Boolean(token && value) });
  const options = useMemo(() => {
    const employees = query.data?.items ?? [];
    return value && selected.data && !employees.some(item => item.id === selected.data?.id) ? [selected.data, ...employees] : employees;
  }, [query.data?.items, selected.data, value]);
  return <div className="space-y-2">
    <TailAdminInput label={`${label} search`} name="employee-picker-search" type="search" placeholder="Search employees by name or email" value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} />
    <TailAdminSelect label={label} name="employee-picker" value={value} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)} error={query.isError ? 'Could not load employees.' : selected.isError ? 'Employee not available.' : undefined}>
      <option value="">Select an employee</option>{options.map(item => <option key={item.id} value={item.id}>{item.full_name} ({item.email})</option>)}
    </TailAdminSelect>
    {query.isFetching && <p role="status" className="text-xs text-gray-500">Searching employees…</p>}
  </div>;
}
