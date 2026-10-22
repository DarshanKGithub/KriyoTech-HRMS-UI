'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, InputAdornment, InputLabel, MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import Add from '@mui/icons-material/Add';
import Search from '@mui/icons-material/Search';
import { DataGrid, GridActionsCellItem, GridToolbarColumnsButton, GridToolbarContainer, GridToolbarDensitySelector, type GridColDef, type GridPaginationModel, type GridSortModel } from '@mui/x-data-grid';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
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

type Employee = { id: string; full_name: string; email: string; department_id: string | null; designation_id: string | null; manager_id: string | null; is_active: boolean };
type Option = { id: string; name: string };
type Page = { items: Employee[]; total: number; page: number; size: number };
const schema = z.object({ full_name: z.string().trim().min(2, 'Enter at least 2 characters').max(120), department_id: z.string(), designation_id: z.string(), manager_id: z.string().nullable() });
type EditValues = z.infer<typeof schema>;
function TableTools() { return <GridToolbarContainer sx={{ p: 1, gap: 1 }}><GridToolbarColumnsButton /><GridToolbarDensitySelector /></GridToolbarContainer>; }

export default function EmployeesPage() {
  const { token, user, updateUser } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const [sort, setSort] = useState<GridSortModel>([{ field: 'full_name', sort: 'asc' }]);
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
  useEffect(() => {
    const timer = window.setTimeout(() => { setDebouncedSearch(search.trim()); setPagination(previous => ({ ...previous, page: 0 })); }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);
  const key = ['employees', user?.tenant_id, user?.id, pagination, debouncedSearch, department, active, sort];
  const params = new URLSearchParams({ page: String(pagination.page + 1), size: String(pagination.pageSize), sort_by: sort[0]?.field ?? 'full_name', sort_dir: sort[0]?.sort ?? 'asc' });
  if (debouncedSearch) params.set('q', debouncedSearch);
  if (department) params.set('department_id', department);
  if (active) params.set('is_active', active);
  const directory = useQuery({ queryKey: key, queryFn: ({ signal }) => apiRequest<Page>(`/employees/?${params}`, token, { signal }), enabled: Boolean(token) });
  const departments = useQuery({ queryKey: ['departments', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Option[]>('/org/departments', token, { signal }), enabled: Boolean(token) });
  const designations = useQuery({ queryKey: ['designations', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Option[]>('/org/designations', token, { signal }), enabled: Boolean(token && editing) });
  const managers = useQuery({
    queryKey: ['employee-manager-options', user?.tenant_id, managerSearch],
    queryFn: ({ signal }) => apiRequest<Page>(`/employees/?size=30&q=${encodeURIComponent(managerSearch)}`, token, { signal }),
    enabled: Boolean(token && editing),
  });
  const departmentNames = useMemo(() => new Map(departments.data?.map(item => [item.id, item.name])), [departments.data]);
  const invalidate = () => { void queryClient.invalidateQueries({ queryKey: ['employees'] }); void queryClient.invalidateQueries({ queryKey: ['workspace-dashboard'] }); };
  const save = useMutation({
    mutationFn: (values: EditValues) => apiRequest<Employee>(`/employees/${editing?.id}`, token, { method: 'PATCH', body: JSON.stringify({ ...values, department_id: values.department_id || null, designation_id: values.designation_id || null }) }),
    onSuccess: employee => { showToast('Employee updated.', 'success'); if (employee.id === user?.employee_id) updateUser({ full_name: employee.full_name }); setEditing(null); form.reset(); invalidate(); },
  });
  const remove = useMutation({
    mutationFn: () => apiRequest(`/employees/${deleting?.id}`, token, { method: 'DELETE' }),
    onSuccess: () => { showToast('Employee deleted.', 'success'); setDeleting(null); setPagination(previous => ({ ...previous, page: Math.max(0, previous.page - (directory.data?.items.length === 1 ? 1 : 0)) })); invalidate(); },
    onError: error => showToast(getErrorMessage(error), 'error'),
  });
  const changeRole = useMutation({
    mutationFn: () => apiRequest(`/employees/${roleEmployee?.id}/role`, token, { method: 'PATCH', body: JSON.stringify({ role }) }),
    onSuccess: () => { showToast('Employee role updated.', 'success'); setRoleEmployee(null); setRole(''); invalidate(); },
  });
  function startEdit(employee: Employee) {
    save.reset();
    setEditing(employee);
    form.reset({ full_name: employee.full_name, department_id: employee.department_id ?? '', designation_id: employee.designation_id ?? '', manager_id: employee.manager_id });
  }
  async function closeEdit() {
    if (save.isPending) return;
    if (form.formState.isDirty && !await confirmAction('Discard unsaved employee changes?')) return;
    setEditing(null); form.reset();
  }
  const columns: GridColDef<Employee>[] = [
    { field: 'full_name', headerName: 'Employee', minWidth: 220, flex: 1, renderCell: ({ row }) => <Button color="inherit" onClick={() => router.push(`/employees/${row.id}` as Route)} sx={{ justifyContent: 'flex-start', fontWeight: 500 }}>{row.full_name}</Button> },
    { field: 'email', headerName: 'Work email', minWidth: 220, flex: 1 },
    { field: 'department_id', headerName: 'Department', minWidth: 160, sortable: false, valueGetter: value => departmentNames.get(value as string) ?? 'Unassigned' },
    { field: 'is_active', headerName: 'Status', width: 120, renderCell: ({ value }) => <StatusChip status={value ? 'Active' : 'Inactive'} /> },
    { field: 'actions', type: 'actions', headerName: 'Actions', width: 100, getActions: ({ row }) => [
      <GridActionsCellItem key="view" icon={<OpenInNew />} label="View profile" onClick={() => router.push(`/employees/${row.id}` as Route)} showInMenu />,
      ...(hasPermission('edit_employee') ? [<GridActionsCellItem key="edit" icon={<EditOutlined />} label="Edit employee" onClick={() => startEdit(row)} showInMenu />] : []),
      ...(hasPermission('manage_roles') && row.id !== user?.employee_id ? [<GridActionsCellItem key="role" icon={<ManageAccountsOutlined />} label="Change role" onClick={() => { setRoleEmployee(row); setRole(''); changeRole.reset(); }} showInMenu />] : []),
      ...(hasPermission('delete_employee') && row.id !== user?.employee_id ? [<GridActionsCellItem key="delete" icon={<DeleteOutline />} label="Delete employee" onClick={() => setDeleting(row)} showInMenu />] : []),
    ] },
  ];
  return <Box>
    <PageHeader title="Employee directory" description="Find people, review profiles, and manage your organization's employee records." action={hasPermission('create_employee') && <Button variant="contained" startIcon={<Add />} onClick={() => router.push('/employees/create')}>Add employee</Button>} />
    <Stack direction={{ xs: 'column', md: 'row' }} gap={2} sx={{ mb: 2 }}>
      <TextField label="Search employees" placeholder="Name or work email" value={search} onChange={event => setSearch(event.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} sx={{ flex: 1 }} />
      <TextField select label="Department" value={department} onChange={event => { setDepartment(event.target.value); setPagination(previous => ({ ...previous, page: 0 })); }} sx={{ minWidth: 200 }}><MenuItem value="">All departments</MenuItem>{departments.data?.map(item => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</TextField>
      <TextField select label="Status" value={active} onChange={event => { setActive(event.target.value); setPagination(previous => ({ ...previous, page: 0 })); }} sx={{ minWidth: 160 }}><MenuItem value="">All statuses</MenuItem><MenuItem value="true">Active</MenuItem><MenuItem value="false">Inactive</MenuItem></TextField>
    </Stack>
    {departments.isError && <ErrorState error={departments.error} onRetry={() => void departments.refetch()} />}
    {directory.isError ? <ErrorState error={directory.error} onRetry={() => void directory.refetch()} /> :
      <Box sx={{ height: 600, width: '100%', bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden' }}>
        <DataGrid<Employee> aria-label="Employee directory" rows={directory.data?.items ?? []} columns={columns} rowCount={directory.data?.total ?? 0} loading={directory.isFetching} paginationMode="server" sortingMode="server" paginationModel={pagination} onPaginationModelChange={setPagination} sortModel={sort} onSortModelChange={model => { setSort(model); setPagination(previous => ({ ...previous, page: 0 })); }} pageSizeOptions={[10, 20, 50, 100]} disableRowSelectionOnClick disableColumnFilter slots={{ toolbar: TableTools, noRowsOverlay: () => <EmptyState title={debouncedSearch || department || active ? 'No matching employees' : 'No employees yet'} description={debouncedSearch || department || active ? 'Try changing your search or filters.' : 'Add the first employee to get started.'} /> }} sx={{ borderColor: 'divider', '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' } }} />
      </Box>}
    <Dialog open={Boolean(editing)} onClose={() => void closeEdit()} fullWidth maxWidth="sm" aria-labelledby="employee-edit-title">
      <DialogTitle id="employee-edit-title">Edit {editing?.full_name}</DialogTitle>
      <Box component="form" onSubmit={form.handleSubmit(values => save.mutate(values))}>
        <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
          {save.isError && <ErrorState error={save.error} />}
          <Controller name="full_name" control={form.control} render={({ field, fieldState }) => <TextField {...field} label="Full name" required error={Boolean(fieldState.error)} helperText={fieldState.error?.message} />} />
          <TextField label="Work email" value={editing?.email ?? ''} disabled helperText="Work email is managed through the employee account." />
          <Controller name="department_id" control={form.control} render={({ field }) => <TextField {...field} select label="Department"><MenuItem value="">Unassigned</MenuItem>{departments.data?.map(item => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</TextField>} />
          <Controller name="designation_id" control={form.control} render={({ field }) => <TextField {...field} select label="Designation"><MenuItem value="">Unassigned</MenuItem>{designations.data?.map(item => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</TextField>} />
          {designations.isError && <ErrorState error={designations.error} onRetry={() => void designations.refetch()} />}
          <Controller name="manager_id" control={form.control} render={({ field }) => <Autocomplete options={(managers.data?.items ?? []).filter(item => item.id !== editing?.id)} value={managers.data?.items.find(item => item.id === field.value) ?? null} getOptionLabel={item => item.full_name} isOptionEqualToValue={(a, b) => a.id === b.id} filterOptions={items => items} onInputChange={(_, value, reason) => { if (reason === 'input') setManagerSearch(value); }} onChange={(_, value) => field.onChange(value?.id ?? null)} loading={managers.isFetching} renderInput={params => <TextField {...params} label="Reporting manager" helperText="Search by name to find employees in your organization." />} />} />
          {managers.isError && <ErrorState error={managers.error} onRetry={() => void managers.refetch()} />}
        </Stack></DialogContent>
        <DialogActions><Button onClick={() => void closeEdit()} disabled={save.isPending}>Cancel</Button><Button type="submit" variant="contained" disabled={save.isPending || !form.formState.isDirty}>{save.isPending ? 'Saving…' : 'Save changes'}</Button></DialogActions>
      </Box>
    </Dialog>
    <ConfirmDialog open={Boolean(deleting)} title="Delete employee?" description={`Delete ${deleting?.full_name ?? 'this employee'} and the records the backend associates with them? This action cannot be undone.`} confirmLabel="Delete employee" destructive pending={remove.isPending} onCancel={() => setDeleting(null)} onConfirm={() => remove.mutate()} />
    <Dialog open={Boolean(roleEmployee)} onClose={changeRole.isPending ? undefined : () => setRoleEmployee(null)} maxWidth="xs" fullWidth aria-labelledby="employee-role-title">
      <DialogTitle id="employee-role-title">Change employee role</DialogTitle><DialogContent><Typography color="text.secondary" sx={{ mb: 2 }}>Choose the new access level for {roleEmployee?.full_name}. The server will verify that you may make this change.</Typography>
        {changeRole.isError && <ErrorState error={changeRole.error} />}
        <FormControl fullWidth><InputLabel id="role-label">New role</InputLabel><Select labelId="role-label" label="New role" value={role} onChange={event => setRole(event.target.value)}>{['Worker', 'Employee', 'Manager', 'HR', 'Admin', 'CEO'].map(value => <MenuItem key={value} value={value}>{value}</MenuItem>)}</Select></FormControl>
      </DialogContent><DialogActions><Button disabled={changeRole.isPending} onClick={() => setRoleEmployee(null)}>Cancel</Button><Button variant="contained" disabled={!role || changeRole.isPending} onClick={async () => { if (await confirmAction(`Change ${roleEmployee?.full_name}'s role to ${role}? This changes their access to HR data.`)) changeRole.mutate(); }}>{changeRole.isPending ? 'Updating…' : 'Update role'}</Button></DialogActions>
    </Dialog>
  </Box>;
}
