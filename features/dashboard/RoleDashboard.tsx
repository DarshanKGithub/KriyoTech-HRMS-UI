'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Card, CardContent,
  Divider, Grid, List, ListItem, ListItemText, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, Typography,
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Refresh from '@mui/icons-material/Refresh';
import Add from '@mui/icons-material/Add';
import Login from '@mui/icons-material/Login';
import Logout from '@mui/icons-material/Logout';
import { BarChart } from '@mui/x-charts/BarChart';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { MetricCard } from '@/components/common/MetricCard';
import { EmptyState, ErrorState } from '@/components/common/States';
import { StatusChip } from '@/components/common/StatusChip';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { hasFeature } from '@/lib/entitlements';
import { brand } from '@/lib/brand';
import { useToast } from '@/components/providers/ToastProvider';

type Workspace = {
  scope: 'platform' | 'organization' | 'team' | 'personal'; as_of: string; timezone: string; employee_linked: boolean;
  metrics: { key: string; label: string; value: number | string | null; description: string }[];
  departments: { name: string; count: number }[];
  pending_leaves: { id: string; employee_name: string; leave_type: string; start_date: string; end_date: string; status: string }[];
  tasks: { id: string; title: string; status: string; due_date: string | null }[];
  holidays: { id: string; name: string; date: string }[];
  leave_balances: { name: string; days: number }[];
  attendance: { id: string; status: string; check_in_time: string | null; check_out_time: string | null } | null;
  latest_payslip: { id: string; month: number; year: number; net_salary: number; status: string } | null;
};

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <Card sx={{ height: '100%' }}><CardContent><Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 2 }}><Typography variant="h6" component="h2">{title}</Typography>{action}</Stack>{children}</CardContent></Card>;
}

export function RoleDashboard() {
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['workspace-dashboard', user?.id, user?.tenant_id, user?.role],
    queryFn: ({ signal }) => apiRequest<Workspace>('/dashboard/workspace', token, { signal }),
    enabled: Boolean(token),
  });
  const data = query.data;
  const go = (href: string) => router.push(href as Route);
  const attendanceEnabled = hasFeature(user?.entitlements ?? [], 'attendance_tracking') && Boolean(user?.employee_id) && hasPermission('mark_attendance');
  const payrollEnabled = hasFeature(user?.entitlements ?? [], 'payroll') && (hasPermission('view_payroll') || hasPermission('view_payslip_own'));
  const attendance = useMutation({
    mutationFn: (action: 'check-in' | 'check-out') => apiRequest(`/attendance/${action}`, token, {
      method: 'POST', body: JSON.stringify({ employee_id: user?.employee_id, attendance_date: data?.as_of, [action === 'check-in' ? 'check_in_time' : 'check_out_time']: new Date().toISOString() }),
    }),
    onMutate: () => setAttendanceError(null),
    onSuccess: () => { showToast('Attendance recorded by the server.', 'success'); void queryClient.invalidateQueries({ queryKey: ['workspace-dashboard'] }); void queryClient.invalidateQueries({ queryKey: ['attendance'] }); },
    onError: error => setAttendanceError(getErrorMessage(error)),
  });
  const title = data?.scope === 'platform' ? 'Platform overview' : data?.scope === 'team' ? 'Your team at a glance' : data?.scope === 'organization' ? 'Workforce overview' : 'Your workspace';
  const firstName = user?.full_name.split(' ')[0] ?? 'there';
  return <Box>
    <PageHeader title={title} eyebrow={`Welcome back, ${firstName}`} description={data ? `Live ${data.scope === 'personal' ? 'personal' : data.scope} data · ${data.as_of} · ${data.timezone}` : 'Your authorized workspace, with real data from KriyoHR.'} action={<>
      <Button startIcon={<Refresh />} onClick={() => void query.refetch()} disabled={query.isFetching}>Refresh</Button>
      {user?.role === 'Super Admin' ? <Button variant="contained" startIcon={<Add />} onClick={() => go('/admin/clients')}>Manage clients</Button> : hasPermission('create_employee') && <Button variant="contained" startIcon={<Add />} onClick={() => go('/employees/create')}>Add employee</Button>}
    </>} />
    <Box sx={{ mb: 3, p: { xs: 3, md: 4 }, bgcolor: brand.colors.forest, borderRadius: 5, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <Box aria-hidden="true" sx={{ position: 'absolute', width: 230, height: 230, borderRadius: '50%', border: '45px solid #d4ed9120', right: -30, top: -75, pointerEvents: 'none' }} />
      <Typography sx={{ color: brand.colors.lime, fontSize: 10, fontWeight: 700, letterSpacing: '.15em', mb: 1 }}>A LITTLE CLARITY. A BETTER WORKDAY.</Typography>
      <Typography component="p" sx={{ fontFamily: brand.headingFontFamily, fontSize: { xs: 24, md: 30 }, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.2, maxWidth: '85%', position: 'relative' }}>{user?.role === 'Super Admin' ? 'Your organizations. One connected view.' : 'More space for the people behind the work.'}</Typography>
      <Typography sx={{ color: '#c3d5c7', mt: 1.5, fontSize: 13, maxWidth: 560, position: 'relative' }}>{user?.role === 'Super Admin' ? 'Keep client workspaces, subscriptions and product access in order.' : 'A clear view of your people, priorities and everyday HR.'}</Typography>
    </Box>
    {query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {(query.isPending ? Array.from({ length: 4 }, (_, index) => ({ key: String(index), label: 'Loading metric', value: null, description: undefined })) : data?.metrics ?? []).map(metric => <Grid item xs={12} sm={6} xl={3} key={metric.key}><MetricCard title={metric.label} value={metric.value} description={metric.description} loading={query.isPending} /></Grid>)}
    </Grid>
    {data?.scope === 'platform' ? <Grid container spacing={2.5}>
      {[
        { title: 'Client organizations', description: 'Create clients, review their status, and manage subscriptions.', href: '/admin/clients', action: 'Open client directory' },
        { title: 'Feature packages', description: 'Configure the product capabilities available to each organization.', href: '/admin/packages', action: 'Manage packages' },
        { title: 'Security & audit', description: 'Inspect recorded administration events and changes.', href: '/admin/audit-logs', action: 'Review audit logs' },
      ].map(card => <Grid item xs={12} md={4} key={card.href}><Section title={card.title}><Typography color="text.secondary" sx={{ mb: 3 }}>{card.description}</Typography><Button variant="outlined" onClick={() => go(card.href)}>{card.action}</Button></Section></Grid>)}
      <Grid item xs={12}><Alert severity="info">This platform account manages client organizations. Employee attendance and payroll belong to individual client workspaces.</Alert></Grid>
    </Grid> : data && <>
      {!data.employee_linked && <Alert severity="info" sx={{ mb: 3 }}>Your account has no linked employee record. Organization reporting remains available to authorized administrators; personal attendance and payslips require an employee profile.</Alert>}
      <Grid container spacing={2.5}>
        {data.scope !== 'personal' && <Grid item xs={12} md={7}><Section title={data.scope === 'team' ? 'Direct reports by department' : 'Employees by department'}>
          {data.departments.length ? <><Box role="img" aria-label={`Employee distribution: ${data.departments.map(item => `${item.name}: ${item.count}`).join(', ')}`}><BarChart height={260} xAxis={[{ scaleType: 'band', data: data.departments.map(item => item.name) }]} series={[{ data: data.departments.map(item => item.count), label: 'Employees', color: brand.colors.primary }]} grid={{ horizontal: true }} skipAnimation /></Box>
            <Accordion disableGutters elevation={0}><AccordionSummary expandIcon={<ExpandMore />}>View chart data</AccordionSummary><AccordionDetails><Table size="small"><TableHead><TableRow><TableCell>Department</TableCell><TableCell align="right">Employees</TableCell></TableRow></TableHead><TableBody>{data.departments.map(item => <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell align="right">{item.count}</TableCell></TableRow>)}</TableBody></Table></AccordionDetails></Accordion>
          </> : <EmptyState title="No department data" description="Employees assigned to departments will appear here." />}
        </Section></Grid>}
        {data.scope !== 'personal' && <Grid item xs={12} md={5}><Section title="Leave approvals" action={hasFeature(user?.entitlements ?? [], 'leave_management') && <Button size="small" onClick={() => go('/leaves')}>View requests</Button>}>
          {data.pending_leaves.length ? <List disablePadding>{data.pending_leaves.map(item => <ListItem key={item.id} disableGutters divider><ListItemText primary={item.employee_name} secondary={`${item.leave_type} · ${item.start_date} to ${item.end_date}`} /><StatusChip status={item.status} /></ListItem>)}</List> : <EmptyState title="No pending leave requests" description="Requests awaiting your review will appear here." />}
        </Section></Grid>}
        {data.employee_linked && <Grid item xs={12} md={4}><Section title="Today's attendance">
          <Typography color="text.secondary" sx={{ mb: 2 }}>{data.as_of} · {data.timezone}</Typography>
          {data.attendance ? <Stack spacing={1}><StatusChip status={data.attendance.status} /><Typography>In: {data.attendance.check_in_time ? new Date(data.attendance.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: data.timezone }) : 'Not recorded'}</Typography><Typography>Out: {data.attendance.check_out_time ? new Date(data.attendance.check_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: data.timezone }) : 'Not recorded'}</Typography></Stack> : <Typography>No check-in recorded today.</Typography>}
          {attendanceError && <Alert severity="error" sx={{ mt: 2 }}>{attendanceError}</Alert>}
          {attendanceEnabled ? <Stack direction="row" gap={1} sx={{ mt: 3 }}><Button variant="contained" startIcon={<Login />} disabled={attendance.isPending || query.isFetching || Boolean(data.attendance?.check_in_time)} onClick={() => attendance.mutate('check-in')}>{attendance.isPending ? 'Recording…' : 'Check in'}</Button><Button variant="outlined" startIcon={<Logout />} disabled={attendance.isPending || query.isFetching || !data.attendance?.check_in_time || Boolean(data.attendance?.check_out_time)} onClick={() => attendance.mutate('check-out')}>Check out</Button></Stack> : <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Attendance actions are not enabled for this account.</Typography>}
        </Section></Grid>}
        {data.employee_linked && <Grid item xs={12} md={4}><Section title="Leave balances">{data.leave_balances.length ? <List disablePadding>{data.leave_balances.map(item => <ListItem key={item.name} disableGutters divider><ListItemText primary={item.name} /><Typography fontWeight={600}>{item.days} days</Typography></ListItem>)}</List> : <EmptyState title="No balances configured" description="Your HR team can assign leave entitlements." />}
          {hasFeature(user?.entitlements ?? [], 'leave_management') && hasPermission('request_leave') && <Button sx={{ mt: 2 }} onClick={() => go('/leaves')}>Apply for leave</Button>}
        </Section></Grid>}
        {data.employee_linked && <Grid item xs={12} md={4}><Section title="Your tasks">{data.tasks.length ? <List disablePadding>{data.tasks.map(task => <ListItem key={task.id} disableGutters divider><ListItemText primary={task.title} secondary={task.due_date ? `Due ${task.due_date}` : 'No due date'} /><StatusChip status={task.status} /></ListItem>)}</List> : <EmptyState title="You're all caught up" description="No open personal tasks were returned by the server." />}<Button onClick={() => go('/todo')}>Open tasks</Button></Section></Grid>}
        <Grid item xs={12} md={payrollEnabled && data.employee_linked ? 8 : 12}><Section title="Upcoming holidays">{data.holidays.length ? <List disablePadding>{data.holidays.map(holiday => <ListItem key={holiday.id} disableGutters divider><ListItemText primary={holiday.name} secondary={holiday.date} /></ListItem>)}</List> : <EmptyState title="No upcoming holidays" description="Your organization's published holidays will appear here." />}</Section></Grid>
        {payrollEnabled && data.employee_linked && <Grid item xs={12} md={4}><Section title="Latest published payslip">{data.latest_payslip ? <><Typography color="text.secondary">{data.latest_payslip.month}/{data.latest_payslip.year}</Typography><Typography variant="h4" sx={{ my: 2 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(data.latest_payslip.net_salary)}</Typography><StatusChip status={data.latest_payslip.status} /><Divider sx={{ my: 2 }} /><Button onClick={() => go('/payroll/payslips')}>View payslips</Button></> : <EmptyState title="No published payslip" description="Only approved or paid payslips appear here." />}</Section></Grid>}
      </Grid>
    </>}
  </Box>;
}
