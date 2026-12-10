'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { apiRequest, getErrorMessage } from '@/lib/api';

type Employee = { id: string; full_name: string; email: string };
type Session = { id: string; created_at: string; expires_at: string };
export default function AccountSecurityPage() {
  const auth = useAuth();
  const { hasPermission } = usePermissions();
  const cache = useQueryClient();
  const [search, setSearch] = useState('');
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [message, setMessage] = useState('');
  const sessions = useQuery({ queryKey: ['account-sessions', auth.user?.id], queryFn: ({ signal }) => apiRequest<Session[]>('/auth/sessions', auth.token, { signal }), enabled: Boolean(auth.token) });
  const canInvite = hasPermission('create_employee') && auth.user?.role !== 'Super Admin';
  const employees = useQuery({ queryKey: ['invite-employees', auth.user?.tenant_id, search], queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?is_active=true&size=30&q=${encodeURIComponent(search)}`, auth.token, { signal }), enabled: Boolean(auth.token && canInvite) });
  const save = useMutation({
    mutationFn: ({ path, body }: { path: string; body?: unknown }) => apiRequest<{ message: string }>(path, auth.token, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    onSuccess: (data, variables) => { setMessage(data.message); void cache.invalidateQueries({ queryKey: ['account-sessions'] }); if (variables.path === '/auth/sessions/revoke-all') auth.logout(); },
  });
  return <div>
    <PageHeader title="Account security" description="Manage your sign-in sessions and send secure employee invitations." />
    {message && <div role="status" className="mb-4 rounded-lg border border-success-200 bg-success-50 p-3 text-sm text-success-800">{message}</div>}
    {save.isError && <div role="alert" className="mb-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{getErrorMessage(save.error)}</div>}
    <div className="space-y-5">
      <TailAdminCard className="space-y-3 p-5 sm:p-6">
        <div><h2 className="text-lg font-semibold text-secondary">Active sessions</h2><p className="mt-1 text-sm text-muted">Revoking your current session requires you to sign in again.</p></div>
        {sessions.isLoading ? <LoadingState /> : sessions.isError ? <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} /> : sessions.data?.length ? <ul className="divide-y divide-line">{sessions.data.map(item => <li key={item.id} className="flex flex-col justify-between gap-3 py-3 first:pt-0 sm:flex-row sm:items-center"><p className="text-sm text-secondary">Started {new Date(item.created_at).toLocaleString()} · expires {new Date(item.expires_at).toLocaleString()}</p><TailAdminButton size="sm" variant="outline" disabled={save.isPending} onClick={() => save.mutate({ path: `/auth/sessions/${item.id}/revoke` })}>Revoke session</TailAdminButton></li>)}</ul> : <p className="text-sm text-muted">No active sessions were returned.</p>}
        <TailAdminButton variant="outline" disabled={save.isPending} onClick={() => save.mutate({ path: '/auth/sessions/revoke-all' })}>Sign out all sessions</TailAdminButton>
      </TailAdminCard>
      {canInvite && <TailAdminCard className="space-y-4 p-5 sm:p-6">
        <div><h2 className="text-lg font-semibold text-secondary">Invite an employee</h2><p className="mt-1 text-sm leading-6 text-muted">Select an active employee. They will receive a single-use email link to verify their address and choose a password. Sending a new invitation replaces the previous link.</p></div>
        <div className="max-w-xl"><TailAdminInput label="Employee to invite" value={employee ? `${employee.full_name} (${employee.email})` : search} onChange={event => { setEmployee(null); setSearch(event.target.value); }} hint="Search by employee name or email" />
          {employees.isFetching && <p role="status" className="mt-2 text-xs text-muted">Searching employees…</p>}
          {employees.isError && <div className="mt-2"><ErrorState error={employees.error} onRetry={() => void employees.refetch()} /></div>}
          {!employee && !!search && !!employees.data?.items.length && <ul role="listbox" aria-label="Employee results" className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-line bg-white shadow-theme-xs">{employees.data.items.map(item => <li key={item.id}><button type="button" role="option" aria-selected="false" onClick={() => { setEmployee(item); setSearch(''); }} className="w-full px-3 py-2 text-left text-sm hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"><span className="block font-medium text-secondary">{item.full_name}</span><span className="text-xs text-muted">{item.email}</span></button></li>)}</ul>}
        </div>
        <TailAdminButton disabled={!employee || save.isPending} onClick={() => save.mutate({ path: '/auth/invitations', body: { employee_id: employee?.id } })}>Send invitation</TailAdminButton>
      </TailAdminCard>}
    </div>
  </div>;
}
