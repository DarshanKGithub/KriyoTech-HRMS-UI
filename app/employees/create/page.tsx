'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { Alert, Autocomplete, Box, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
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
    const [departments, designations] = await Promise.all([
      apiRequest<Option[]>('/org/departments', token, { signal }),
      apiRequest<Option[]>('/org/designations', token, { signal }),
    ]);
    return { departments, designations };
  } });
  const managers = useQuery({ queryKey: ['employee-create-managers', user?.tenant_id, search], enabled, queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?page=1&size=30&q=${encodeURIComponent(search)}&is_active=true`, token, { signal }) });
  const create = useMutation({ mutationFn: (values: Values) => apiRequest<Employee>('/employees/', token, { method: 'POST', body: JSON.stringify({ ...values, email: values.email.trim(), phone: values.phone || null, joining_date: values.joining_date || null, department_id: values.department_id || null, designation_id: values.designation_id || null }) }), onSuccess: employee => {
    form.reset(defaults);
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
  return <Box sx={{ maxWidth: 960, mx: 'auto' }}>
    <PageHeader title="Create employee" description="Create an employee profile and a linked login account for your organization." />
    <Card><CardContent>
      <Box component="form" noValidate onSubmit={form.handleSubmit(submit)}>
        <Stack spacing={3}>
          {create.isError && <ErrorState error={create.error} />}
          <Alert severity="info">Create the employee, then send a secure invitation from Account security so they can verify their email and choose a password. Share the initial password only through a secure channel if immediate access is needed.</Alert>
          <Typography component="h2" variant="h6">Account details</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Full name" required fullWidth {...form.register('full_name')} error={!!form.formState.errors.full_name} helperText={form.formState.errors.full_name?.message} autoComplete="name" />
            <TextField label="Work email" type="email" required fullWidth {...form.register('email')} error={!!form.formState.errors.email} helperText={form.formState.errors.email?.message} autoComplete="email" />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Initial password" type="password" required fullWidth autoComplete="new-password" {...form.register('password')} error={!!form.formState.errors.password} helperText={form.formState.errors.password?.message ?? 'Use at least 8 characters.'} />
            <Controller name="role" control={form.control} render={({ field }) => <TextField {...field} select label="Login role" fullWidth>{['Employee', 'Worker', 'Manager'].map(role => <MenuItem key={role} value={role}>{role}</MenuItem>)}</TextField>} />
          </Stack>
          <Typography component="h2" variant="h6">Employment details</Typography>
          {lookups.isError && <ErrorState error={lookups.error} onRetry={() => void lookups.refetch()} />}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller name="department_id" control={form.control} render={({ field }) => <TextField {...field} select label="Department" fullWidth disabled={lookups.isPending}><MenuItem value="">Unassigned</MenuItem>{lookups.data?.departments.map(option => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}</TextField>} />
            <Controller name="designation_id" control={form.control} render={({ field }) => <TextField {...field} select label="Designation" fullWidth disabled={lookups.isPending}><MenuItem value="">Unassigned</MenuItem>{lookups.data?.designations.map(option => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}</TextField>} />
          </Stack>
          <Autocomplete options={managers.data?.items ?? []} value={manager} filterOptions={items => items} getOptionLabel={item => item.full_name} isOptionEqualToValue={(a, b) => a.id === b.id} loading={managers.isFetching} onInputChange={(_, value, reason) => { if (reason === 'input') setManagerSearch(value); }} onChange={(_, value) => { setManager(value); form.setValue('manager_id', value?.id ?? null, { shouldDirty: true }); }} renderInput={params => <TextField {...params} label="Reporting manager" helperText="Search active employees by name." />} />
          {managers.isError && <ErrorState error={managers.error} onRetry={() => void managers.refetch()} />}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Phone" fullWidth autoComplete="tel" {...form.register('phone')} error={!!form.formState.errors.phone} helperText={form.formState.errors.phone?.message} />
            <Controller name="joining_date" control={form.control} render={({ field }) => <DatePicker label="Joining date" value={field.value ? dayjs(field.value) : null} onChange={value => field.onChange(value?.isValid() ? value.format('YYYY-MM-DD') : '')} slotProps={{ textField: { fullWidth: true } }} />} />
          </Stack>
          <Stack direction="row" spacing={2}><Button type="submit" variant="contained" disabled={create.isPending || form.formState.isSubmitting}>{create.isPending ? 'Creating employee…' : 'Create employee'}</Button><Button onClick={() => void cancel()} disabled={create.isPending}>Cancel</Button></Stack>
        </Stack>
      </Box>
    </CardContent></Card>
  </Box>;
}
