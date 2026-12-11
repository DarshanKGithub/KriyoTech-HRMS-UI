'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState } from '@/components/common/States';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StatusChip } from '@/components/common/StatusChip';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { confirmAction } from '@/lib/feedback';
import { useToast } from '@/components/providers/ToastProvider';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Employee = { id: string; full_name: string; email: string; department_id: string | null; designation_id: string | null; manager_id: string | null; is_active: boolean };
type Option = { id: string; name: string };
type Page = { items: Employee[]; total: number; page: number; size: number };
const schema = z.object({ full_name: z.string().trim().min(2, 'Enter at least 2 characters').max(120), department_id: z.string(), designation_id: z.string(), manager_id: z.string().nullable() });
type EditValues = z.infer<typeof schema>;
const roleOptions = ['Worker', 'Employee', 'Manager', 'HR', 'Admin', 'CEO'];

export default function EmployeesPage() {
  const { token, user, updateUser } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [pagination, setPagination] = useState({ page: 0, pageSize: 20 });
  const [sort, setSort] = useState<{ field: string; sort: 'asc' | 'desc' }>({ field: 'full_name', sort: 'asc' });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [active, setActive] = useState('');
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const [roleEmployee, setRoleEmployee] = useState<Employee | null>(null);
  const [role, setRole] = useState('');
  const [managerSearch, setManagerSearch] = useState('');
  const form = useForm<EditValues>({ resolver: zodResolver(schema), defaultValues: { full_name: '', department_id: '', designation_id: '', manager_id: null } });
  useUnsavedChanges(Boolean(editing) && form.formState.isDirty);
  useEffect(() => { const timer = window.setTimeout(() => { setDebouncedSearch(search.trim()); setPagination(previous => ({ ...previous, page: 0 })); }, 350); return () => window.clearTimeout(timer); }, [search]);
  const key = ['employees', user?.tenant_id, user?.id, pagination, debouncedSearch, department, active, sort];
  const params = new URLSearchParams({ page: String(pagination.page + 1), size: String(pagination.pageSize), sort_by: sort.field, sort_dir: sort.sort });
  if (debouncedSearch) params.set('q', debouncedSearch);
  if (department) params.set('department_id', department);
  if (active) params.set('is_active', active);
  const directory = useQuery({ queryKey: key, queryFn: ({ signal }) => apiRequest<Page>(`/employees/?${params}`, token, { signal }), enabled: Boolean(token) });
  const departments = useQuery({ queryKey: ['departments', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Option[]>('/org/departments', token, { signal }), enabled: Boolean(token) });
  const designations = useQuery({ queryKey: ['designations', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Option[]>('/org/designations', token, { signal }), enabled: Boolean(token && editing) });
  const managers = useQuery({ queryKey: ['employee-manager-options', user?.tenant_id, managerSearch], queryFn: ({ signal }) => apiRequest<Page>(`/employees/?size=30&q=${encodeURIComponent(managerSearch)}`, token, { signal }), enabled: Boolean(token && editing) });
  const departmentNames = useMemo(() => new Map(departments.data?.map(item => [item.id, item.name])), [departments.data]);
  const pageCount = Math.max(1, Math.ceil((directory.data?.total ?? 0) / pagination.pageSize));
  const invalidate = () => { void queryClient.invalidateQueries({ queryKey: ['employees'] }); void queryClient.invalidateQueries({ queryKey: ['workspace-dashboard'] }); };
  const save = useMutation({ mutationFn: (values: EditValues) => apiRequest<Employee>(`/employees/${editing?.id}`, token, { method: 'PATCH', body: JSON.stringify({ ...values, department_id: values.department_id || null, designation_id: values.designation_id || null }) }), onSuccess: employee => { showToast('Employee updated.', 'success'); if (employee.id === user?.employee_id) updateUser({ full_name: employee.full_name }); setEditing(null); form.reset(); invalidate(); } });
  const remove = useMutation({ mutationFn: () => apiRequest(`/employees/${deleting?.id}`, token, { method: 'DELETE' }), onSuccess: () => { showToast('Employee deleted.', 'success'); setDeleting(null); setPagination(previous => ({ ...previous, page: Math.max(0, previous.page - (directory.data?.items.length === 1 ? 1 : 0)) })); invalidate(); }, onError: error => showToast(getErrorMessage(error), 'error') });
  const changeRole = useMutation({ mutationFn: () => apiRequest(`/employees/${roleEmployee?.id}/role`, token, { method: 'PATCH', body: JSON.stringify({ role }) }), onSuccess: () => { showToast('Employee role updated.', 'success'); setRoleEmployee(null); setRole(''); invalidate(); } });
  function startEdit(employee: Employee) { save.reset(); setEditing(employee); setManagerSearch(''); form.reset({ full_name: employee.full_name, department_id: employee.department_id ?? '', designation_id: employee.designation_id ?? '', manager_id: employee.manager_id }); }
  async function closeEdit() { if (save.isPending) return; if (form.formState.isDirty && !await confirmAction('Discard unsaved employee changes?')) return; setEditing(null); form.reset(); }
  function toggleSort(field: string) { setSort(current => ({ field, sort: current.field === field && current.sort === 'asc' ? 'desc' : 'asc' })); setPagination(previous => ({ ...previous, page: 0 })); }
  const sortLabel = (field: string, label: string) => <button type="button" onClick={() => toggleSort(field)} className="inline-flex items-center gap-1 rounded text-left hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{label}<span aria-hidden="true">{sort.field === field ? sort.sort === 'asc' ? '↑' : '↓' : '↕'}</span></button>;
  const noMatches = Boolean(debouncedSearch || department || active);
  return <div>
    <PageHeader title="Employee directory" description="Find people, review profiles, and manage your organization's employee records." action={hasPermission('create_employee') && <TailAdminButton startIcon={<span aria-hidden="true">+</span>} onClick={() => router.push('/employees/create')}>Add employee</TailAdminButton>} />
    <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(15rem,1fr)_minmax(11rem,14rem)_minmax(9rem,12rem)]">
      <TailAdminInput label="Search employees" name="employee-search" placeholder="Name or work email" value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} leading={<svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.5"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>} />
      <TailAdminSelect label="Department" name="department-filter" value={department} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setDepartment(e.target.value); setPagination(previous => ({ ...previous, page: 0 })); }}><option value="">All departments</option>{departments.data?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</TailAdminSelect>
      <TailAdminSelect label="Status" name="status-filter" value={active} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setActive(e.target.value); setPagination(previous => ({ ...previous, page: 0 })); }}><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></TailAdminSelect>
    </div>
    {departments.isError && <ErrorState error={departments.error} onRetry={() => void departments.refetch()} />}
    {directory.isError ? <ErrorState error={directory.error} onRetry={() => void directory.refetch()} /> : <TailAdminCard className="overflow-hidden">
      <div className="overflow-x-auto">
        <TailAdminTable aria-label="Employee directory">
          <TailAdminTableHead><TailAdminTableRow><TailAdminTableCell isHeader>{sortLabel('full_name', 'Employee')}</TailAdminTableCell><TailAdminTableCell isHeader>{sortLabel('email', 'Work email')}</TailAdminTableCell><TailAdminTableCell isHeader>Department</TailAdminTableCell><TailAdminTableCell isHeader>{sortLabel('is_active', 'Status')}</TailAdminTableCell><TailAdminTableCell isHeader><span className="sr-only">Actions</span></TailAdminTableCell></TailAdminTableRow></TailAdminTableHead>
          <TailAdminTableBody>
            {directory.isFetching && !directory.data ? <TailAdminTableRow><TailAdminTableCell colSpan={5}><p role="status" className="py-8 text-center text-sm text-gray-500">Loading employees…</p></TailAdminTableCell></TailAdminTableRow> : directory.data?.items.length ? directory.data.items.map(employee => <TailAdminTableRow key={employee.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
              <TailAdminTableCell><button type="button" className="font-medium text-gray-900 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-white" onClick={() => router.push(`/employees/${employee.id}` as Route)}>{employee.full_name}</button></TailAdminTableCell>
              <TailAdminTableCell className="whitespace-nowrap">{employee.email}</TailAdminTableCell><TailAdminTableCell>{departmentNames.get(employee.department_id ?? '') ?? 'Unassigned'}</TailAdminTableCell><TailAdminTableCell><StatusChip status={employee.is_active ? 'Active' : 'Inactive'} /></TailAdminTableCell>
              <TailAdminTableCell><div className="flex min-w-40 flex-wrap gap-1.5">
                <TailAdminButton variant="outline" size="sm" onClick={() => router.push(`/employees/${employee.id}` as Route)}>View</TailAdminButton>
                {hasPermission('edit_employee') && <TailAdminButton variant="outline" size="sm" onClick={() => startEdit(employee)}>Edit</TailAdminButton>}
                {hasPermission('manage_roles') && employee.id !== user?.employee_id && <TailAdminButton variant="outline" size="sm" onClick={() => { setRoleEmployee(employee); setRole(''); changeRole.reset(); }}>Role</TailAdminButton>}
                {hasPermission('delete_employee') && employee.id !== user?.employee_id && <TailAdminButton variant="outline" size="sm" className="!text-error-700" onClick={() => setDeleting(employee)}>Delete</TailAdminButton>}
              </div></TailAdminTableCell>
            </TailAdminTableRow>) : <TailAdminTableRow><TailAdminTableCell colSpan={5}><EmptyState title={noMatches ? 'No matching employees' : 'No employees yet'} description={noMatches ? 'Try changing your search or filters.' : 'Add the first employee to get started.'} /></TailAdminTableCell></TailAdminTableRow>}
          </TailAdminTableBody>
        </TailAdminTable>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
        <p className="text-xs text-gray-500 dark:text-gray-400">{directory.data?.total ?? 0} employees · Page {Math.min(pagination.page + 1, pageCount)} of {pageCount}</p>
        <div className="flex items-center gap-2">
          <TailAdminSelect aria-label="Employees per page" value={String(pagination.pageSize)} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPagination({ page: 0, pageSize: Number(e.target.value) })} className="h-9 w-24 px-2"><option value={10}>10 / page</option><option value={20}>20 / page</option><option value={50}>50 / page</option><option value={100}>100 / page</option></TailAdminSelect>
          <TailAdminButton variant="outline" size="sm" disabled={pagination.page <= 0} onClick={() => setPagination(previous => ({ ...previous, page: previous.page - 1 }))}>Previous</TailAdminButton>
          <TailAdminButton variant="outline" size="sm" disabled={pagination.page + 1 >= pageCount} onClick={() => setPagination(previous => ({ ...previous, page: previous.page + 1 }))}>Next</TailAdminButton>
        </div>
      </div>
    </TailAdminCard>}
    <TailAdminModal open={Boolean(editing)} onClose={() => void closeEdit()} title={`Edit ${editing?.full_name ?? 'employee'}`} size="md" footer={<><TailAdminButton variant="outline" onClick={() => void closeEdit()} disabled={save.isPending}>Cancel</TailAdminButton><TailAdminButton type="submit" form="employee-edit-form" disabled={save.isPending || !form.formState.isDirty}>{save.isPending ? 'Saving…' : 'Save changes'}</TailAdminButton></>}>
      <form id="employee-edit-form" onSubmit={form.handleSubmit(values => save.mutate(values))} className="space-y-4">
        {save.isError && <ErrorState error={save.error} />}
        <TailAdminInput label="Full name" required {...form.register('full_name')} error={form.formState.errors.full_name?.message} />
        <TailAdminInput label="Work email" value={editing?.email ?? ''} disabled hint="Work email is managed through the employee account." />
        <TailAdminSelect label="Department" {...form.register('department_id')}><option value="">Unassigned</option>{departments.data?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</TailAdminSelect>
        <TailAdminSelect label="Designation" {...form.register('designation_id')}><option value="">Unassigned</option>{designations.data?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</TailAdminSelect>
        {designations.isError && <ErrorState error={designations.error} onRetry={() => void designations.refetch()} />}
        <TailAdminInput label="Search reporting manager" name="manager-search" value={managerSearch} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setManagerSearch(e.target.value)} hint="Search by name to find employees in your organization." />
        <TailAdminSelect label="Reporting manager" value={form.watch('manager_id') ?? ''} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => form.setValue('manager_id', e.target.value || null, { shouldDirty: true })}><option value="">No manager</option>{(managers.data?.items ?? []).filter(item => item.id !== editing?.id).map(item => <option key={item.id} value={item.id}>{item.full_name}</option>)}</TailAdminSelect>
        {managers.isError && <ErrorState error={managers.error} onRetry={() => void managers.refetch()} />}
      </form>
    </TailAdminModal>
    <ConfirmDialog open={Boolean(deleting)} title="Delete employee?" description={`Delete ${deleting?.full_name ?? 'this employee'} and the records the backend associates with them? This action cannot be undone.`} confirmLabel="Delete employee" destructive pending={remove.isPending} onCancel={() => setDeleting(null)} onConfirm={() => remove.mutate()} />
    <TailAdminModal open={Boolean(roleEmployee)} onClose={() => { if (!changeRole.isPending) setRoleEmployee(null); }} title="Change employee role" description={`Choose the new access level for ${roleEmployee?.full_name ?? 'this employee'}. The server will verify that you may make this change.`} size="sm" footer={<><TailAdminButton variant="outline" disabled={changeRole.isPending} onClick={() => setRoleEmployee(null)}>Cancel</TailAdminButton><TailAdminButton disabled={!role || changeRole.isPending} onClick={async () => { if (await confirmAction(`Change ${roleEmployee?.full_name}'s role to ${role}? This changes their access to HR data.`)) changeRole.mutate(); }}>{changeRole.isPending ? 'Updating…' : 'Update role'}</TailAdminButton></>}>
      <div className="space-y-4">{changeRole.isError && <ErrorState error={changeRole.error} />}<TailAdminSelect label="New role" name="new-role" value={role} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRole(e.target.value)}><option value="">Select a role</option>{roleOptions.map(value => <option key={value} value={value}>{value}</option>)}</TailAdminSelect></div>
    </TailAdminModal>
  </div>;
}
