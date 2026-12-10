'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState, PermissionDenied } from '@/components/common/States';
import { useToast } from '@/components/providers/ToastProvider';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { apiRequest } from '@/lib/api';
import { confirmAction } from '@/lib/feedback';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';

type Option = { id: string; name: string };
type Employee = { id: string; full_name: string };
const schema = z.object({
  full_name: z.string().trim().min(2, 'Enter at least 2 characters.').max(120),
  email: z.email('Enter a valid work email.'),
  password: z.string().min(8, 'Use at least 8 characters.').max(128),
  role: z.enum(['Employee', 'Worker', 'Manager']),
  phone: z.string().max(30), joining_date: z.string(),
  department_id: z.string(), designation_id: z.string(), manager_id: z.string().nullable(),
});
type Values = z.infer<typeof schema>;
const defaults: Values = { full_name: '', email: '', password: '', role: 'Employee', phone: '', joining_date: '', department_id: '', designation_id: '', manager_id: null };

export default function CreateEmployeePage() {
  const { token, user } = useAuth();
  const permissions = usePermissions();
  const router = useRouter();
  const cache = useQueryClient();
  const { showToast } = useToast();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults, mode: 'onBlur' });
  const [managerSearch, setManagerSearch] = useState('');
  const [search, setSearch] = useState('');
  const [manager, setManager] = useState<Employee | null>(null);
  useEffect(() => { const timer = window.setTimeout(() => setSearch(managerSearch), 350); return () => window.clearTimeout(timer); }, [managerSearch]);
  const enabled = Boolean(token && permissions.status === 'ready' && permissions.hasPermission('create_employee'));
  const lookups = useQuery({ queryKey: ['employee-create-lookups', user?.tenant_id], enabled, queryFn: async ({ signal }) => {
    const [departments, designations] = await Promise.all([apiRequest<Option[]>('/org/departments', token, { signal }), apiRequest<Option[]>('/org/designations', token, { signal })]);
    return { departments, designations };
  } });
  const managers = useQuery({ queryKey: ['employee-create-managers', user?.tenant_id, search], enabled, queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?page=1&size=30&q=${encodeURIComponent(search)}&is_active=true`, token, { signal }) });
  const create = useMutation({ mutationFn: (values: Values) => apiRequest<Employee>('/employees/', token, { method: 'POST', body: JSON.stringify({ ...values, email: values.email.trim(), phone: values.phone || null, joining_date: values.joining_date || null, department_id: values.department_id || null, designation_id: values.designation_id || null }) }), onSuccess: employee => {
    form.reset(defaults); setManager(null); setManagerSearch('');
    void cache.invalidateQueries({ queryKey: ['employees'] });
    void cache.invalidateQueries({ queryKey: ['workspace-dashboard'] });
    showToast('Employee profile and login account created.', 'success');
    router.push(`/employees/${employee.id}` as Route);
  } });
  useUnsavedChanges(form.formState.isDirty && !create.isSuccess);
  async function cancel() { if (!form.formState.isDirty || await confirmAction('Discard the employee details you entered?')) router.push('/employees'); }
  async function submit(values: Values) { if (create.isPending) return; if (await confirmAction(`Create a profile and ${values.role} login account for ${values.full_name}?`)) create.mutate(values); }
  if (permissions.status === 'loading') return <LoadingState label="Checking employee access" />;
  if (permissions.status === 'error') return <ErrorState error={permissions.error} onRetry={() => void permissions.refetch()} />;
  if (!permissions.hasPermission('create_employee')) return <PermissionDenied />;
  return <div className="mx-auto max-w-5xl">
    <PageHeader title="Create employee" description="Create an employee profile and a linked login account for your organization." />
    <TailAdminCard className="p-5 sm:p-6">
      <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-5">
        {create.isError && <ErrorState error={create.error} />}
        <div role="note" className="rounded-lg border border-info-200 bg-info-50 p-4 text-sm leading-6 text-info-800">Create the employee, then send a secure invitation from Account security so they can verify their email and choose a password. Share the initial password only through a secure channel if immediate access is needed.</div>
        <section aria-labelledby="account-details-heading" className="space-y-4"><h2 id="account-details-heading" className="text-lg font-semibold text-secondary">Account details</h2>
          <div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Full name" required autoComplete="name" {...form.register('full_name')} error={form.formState.errors.full_name?.message} /><TailAdminInput label="Work email" type="email" required autoComplete="email" {...form.register('email')} error={form.formState.errors.email?.message} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Initial password" type="password" required autoComplete="new-password" hint={form.formState.errors.password?.message ?? 'Use at least 8 characters.'} {...form.register('password')} error={form.formState.errors.password?.message} /><Controller name="role" control={form.control} render={({ field }) => <TailAdminSelect label="Login role" value={field.value} onChange={field.onChange}>{['Employee', 'Worker', 'Manager'].map(role => <option key={role} value={role}>{role}</option>)}</TailAdminSelect>} /></div>
        </section>
        <section aria-labelledby="employment-details-heading" className="space-y-4"><h2 id="employment-details-heading" className="text-lg font-semibold text-secondary">Employment details</h2>
          {lookups.isError && <ErrorState error={lookups.error} onRetry={() => void lookups.refetch()} />}
          <div className="grid gap-4 sm:grid-cols-2"><Controller name="department_id" control={form.control} render={({ field }) => <TailAdminSelect label="Department" value={field.value} onChange={field.onChange} disabled={lookups.isPending}><option value="">Unassigned</option>{lookups.data?.departments.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</TailAdminSelect>} /><Controller name="designation_id" control={form.control} render={({ field }) => <TailAdminSelect label="Designation" value={field.value} onChange={field.onChange} disabled={lookups.isPending}><option value="">Unassigned</option>{lookups.data?.designations.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</TailAdminSelect>} /></div>
          <div className="relative"><TailAdminInput label="Reporting manager" value={manager ? manager.full_name : managerSearch} onChange={event => { setManager(null); setManagerSearch(event.target.value); form.setValue('manager_id', null, { shouldDirty: true }); }} hint="Search active employees by name." autoComplete="off" />{managerSearch && !manager && managers.data?.items.length ? <ul role="listbox" aria-label="Reporting manager results" className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-theme-lg">{managers.data.items.map(option => <li key={option.id} role="option" aria-selected="false"><button type="button" onClick={() => { setManager(option); setManagerSearch(option.full_name); form.setValue('manager_id', option.id, { shouldDirty: true }); }} className="w-full px-3 py-2 text-left text-sm text-secondary hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500">{option.full_name}</button></li>)}</ul> : null}{managers.isFetching && <p role="status" className="mt-1 text-xs text-muted">Searching…</p>}{managers.isError && <div className="mt-2"><ErrorState error={managers.error} onRetry={() => void managers.refetch()} /></div>}</div>
          <div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Phone" autoComplete="tel" {...form.register('phone')} error={form.formState.errors.phone?.message} /><Controller name="joining_date" control={form.control} render={({ field }) => <TailAdminInput label="Joining date" type="date" value={field.value} onChange={field.onChange} />} /></div>
        </section>
        <div className="flex flex-wrap gap-2 border-t border-line pt-4"><TailAdminButton type="submit" disabled={create.isPending || form.formState.isSubmitting}>{create.isPending ? 'Creating employee…' : 'Create employee'}</TailAdminButton><TailAdminButton type="button" variant="outline" onClick={() => void cancel()} disabled={create.isPending}>Cancel</TailAdminButton></div>
      </form>
    </TailAdminCard>
  </div>;
}
