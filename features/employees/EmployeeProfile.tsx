'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Box, Button, Card, CardContent, Grid, Stack, Tab, Tabs, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusChip } from '@/components/common/StatusChip';
import { ErrorState, LoadingState } from '@/components/common/States';
import { DocumentManager } from './DocumentManager';
import type { EmployeePublic } from '@/types/api.generated';

function Details({ fields }: { fields: [string, string | null | undefined][] }) {
  return <Grid container spacing={3}>{fields.map(([name, value]) => <Grid item xs={12} sm={6} key={name}><Typography color="text.secondary" variant="body2">{name}</Typography><Typography sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>{value || 'Not provided'}</Typography></Grid>)}</Grid>;
}
export function EmployeeProfile() {
  const id = useParams<{ id: string }>()?.id ?? '';
  const router = useRouter();
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const [tab, setTab] = useState(0);
  const query = useQuery({ queryKey: ['employee-profile', user?.id, id], queryFn: ({ signal }) => apiRequest<EmployeePublic>(`/employees/${id}`, token, { signal }), enabled: Boolean(token && id) });
  const departments = useQuery({ queryKey: ['departments', user?.tenant_id], queryFn: ({ signal }) => apiRequest<{ id: string; name: string }[]>('/org/departments', token, { signal }), enabled: Boolean(token) });
  const designations = useQuery({ queryKey: ['designations', user?.tenant_id], queryFn: ({ signal }) => apiRequest<{ id: string; name: string }[]>('/org/designations', token, { signal }), enabled: Boolean(token) });
  if (query.isPending) return <LoadingState label="Loading employee profile" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  const employee = query.data;
  const mask = (value: string | null) => value ? `•••• ${value.slice(-4)}` : null;
  return <Box><PageHeader title={employee.full_name} description={employee.email} action={<Button startIcon={<ArrowBack />} onClick={() => router.push('/employees')}>Employee directory</Button>} />
    <Card sx={{ mb: 3 }}><CardContent><Stack direction="row" spacing={2} alignItems="center"><Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>{employee.full_name.split(' ').map(part => part[0]).slice(0, 2).join('')}</Avatar><Box sx={{ flex: 1 }}><Typography component="h2" variant="h6">{designations.data?.find(item => item.id === employee.designation_id)?.name ?? 'Designation unassigned'}</Typography><Typography color="text.secondary">{departments.data?.find(item => item.id === employee.department_id)?.name ?? 'Department unassigned'}</Typography></Box><StatusChip status={employee.is_active ? 'Active' : 'Inactive'} /></Stack></CardContent></Card>
    <Tabs value={tab} onChange={(_, value: number) => setTab(value)} variant="scrollable" scrollButtons="auto" aria-label="Employee profile sections" sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}>{['Employment', 'Personal details', 'Emergency contact', 'Documents', ...(hasPermission('view_payroll') ? ['Compensation'] : [])].map((label, index) => <Tab key={label} id={`profile-tab-${index}`} aria-controls={`profile-panel-${index}`} label={label} />)}</Tabs>
    <Card><CardContent role="tabpanel" id={`profile-panel-${tab}`} aria-labelledby={`profile-tab-${tab}`}>
      {tab === 0 && <Details fields={[["Work email", employee.email], ["Phone", employee.phone], ["Joining date", employee.joining_date], ["Confirmation date", employee.date_of_confirmation], ["Department", departments.data?.find(item => item.id === employee.department_id)?.name], ["Designation", designations.data?.find(item => item.id === employee.designation_id)?.name]]} />}
      {tab === 1 && <Details fields={[["Date of birth", employee.date_of_birth], ["Gender", employee.gender], ["Personal email", employee.personal_email], ["Address", employee.address], ["City", employee.city], ["State", employee.state], ["Postal code", employee.zip_code], ["Country", employee.country]]} />}
      {tab === 2 && <Details fields={[["Contact name", employee.emergency_contact_name], ["Relationship", employee.emergency_contact_relationship], ["Phone", employee.emergency_contact_phone]]} />}
      {tab === 3 && <DocumentManager employeeId={employee.id} />}
      {tab === 4 && <Stack spacing={3}><Typography color="text.secondary">Compensation calculations and payslips are managed in the authorized Payroll workspace. Sensitive identifiers are masked here.</Typography><Details fields={[["Bank account", mask(employee.bank_account_number)], ["Bank IFSC", employee.bank_ifsc_code], ["PAN", mask(employee.pan_number)], ["Aadhaar", mask(employee.aadhar_number)]]} /><Button onClick={() => router.push('/payroll/financials')} variant="outlined" sx={{ alignSelf: 'flex-start' }}>Open payroll workspace</Button></Stack>}
    </CardContent></Card>
  </Box>;
}
