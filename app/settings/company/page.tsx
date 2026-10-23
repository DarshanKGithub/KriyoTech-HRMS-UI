'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Autocomplete, Box, Button, Card, CardContent, Checkbox, FormControlLabel, Grid, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import Link from 'next/link';
import type { Route } from 'next';
import dayjs from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState } from '@/components/common/States';
import { useToast } from '@/components/providers/ToastProvider';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { AttendanceRules } from '@/components/attendance/AttendanceRules';

type LeaveType = { id: string; name: string; default_days_per_year: number; is_paid: boolean; is_active: boolean };
type Setup = { timezone: string; working_days: number[]; counts: Record<string, number>; leave_types: LeaveType[] };
type Employee = { id: string; full_name: string };
const salaryFields = { base_salary: 'Basic monthly salary', hra: 'House rent allowance', da: 'Dearness allowance', special_allowance: 'Special allowance', pf_percentage: 'PF percentage of basic', esi_percentage: 'Insurance percentage of gross', tax_bracket_percentage: 'Configured tax percentage of gross' };
type SalaryKey = keyof typeof salaryFields;
const initialSalary: Record<SalaryKey, string> = { base_salary: '', hra: '0', da: '0', special_allowance: '0', pf_percentage: '0', esi_percentage: '0', tax_bracket_percentage: '0' };

export default function CompanySetupPage() {
  const { token, user } = useAuth();
  const cache = useQueryClient();
  const { showToast } = useToast();
  const query = useQuery({ queryKey: ['company-setup', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Setup>('/org/setup', token, { signal }), enabled: Boolean(token) });
  const [zone, setZone] = useState('Asia/Kolkata');
  const [week, setWeek] = useState<number[]>([0,1,2,3,4]);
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
  const employees = useQuery({ queryKey: ['setup-employees',user?.tenant_id,debounced], queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?size=30&q=${encodeURIComponent(debounced)}`,token,{signal}), enabled:Boolean(token) });
  const save = useMutation({ mutationFn: ({ path, body, method }: { path: string; body: unknown; method?: string }) => apiRequest(path,token,{method:method ?? 'PUT',body:JSON.stringify(body)}), onSuccess: () => { showToast('Company setup saved.','success'); void cache.invalidateQueries({queryKey:['company-setup']}); void cache.invalidateQueries({queryKey:['workspace-dashboard']}); }, onError: error => showToast(getErrorMessage(error),'error') });
  const submit = (event: FormEvent, path: string, body: unknown, method?: string) => { event.preventDefault(); if (!save.isPending) save.mutate({path,body,method}); };
  if (query.isPending) return <LoadingState label="Loading company setup" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  return <Box>
    <PageHeader title="Company setup" description="Configure the working calendar, leave entitlements and compensation before your team starts using daily HR." />
    <Grid container spacing={2} sx={{ mb: 3 }}>{[['Departments','/org/departments','departments'],['Designations','/org/designations','designations'],['Employees & roles','/employees','employees'],['Shifts','/attendance/shifts','shifts'],['Holidays','/leaves/holidays','holidays']].map(([label,href,key]) => <Grid item xs={6} md key={key}><Card><CardContent><Typography variant="h6">{query.data.counts[key] ?? 0}</Typography><Button component={Link} href={href as Route} size="small">{label}</Button></CardContent></Card></Grid>)}</Grid>
    <Alert severity="info" sx={{ mb: 3 }}>Company owners can create employees and assign HR or Manager roles from the employee directory. Paid modules require an active subscription and feature access assigned by the platform administrator.</Alert>
    {save.isError && <ErrorState error={save.error} />}
    <Grid container spacing={3}>
      <Grid item xs={12}><Card><CardContent><AttendanceRules /></CardContent></Card></Grid>
      <Grid item xs={12} md={6}><Card sx={{ height: '100%' }}><CardContent><Box component="form" onSubmit={event => submit(event,'/org/settings',{timezone:zone,working_days:week})}><Stack spacing={2.5}><Typography component="h2" variant="h6">Workweek & timezone</Typography><TextField label="Business timezone" required value={zone} onChange={event => setZone(event.target.value)} helperText="IANA timezone, for example Asia/Kolkata. Used for business dates and payroll." /><Typography variant="body2">Working days</Typography><ToggleButtonGroup aria-label="Working days" value={week} onChange={(_,value:number[]) => { if (value.length) setWeek(value); }} sx={{ flexWrap:'wrap' }}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((name,index) => <ToggleButton key={name} value={index} aria-label={name}>{name}</ToggleButton>)}</ToggleButtonGroup><Button type="submit" variant="contained" disabled={save.isPending}>Save work policy</Button></Stack></Box></CardContent></Card></Grid>
      <Grid item xs={12} md={6}><Card><CardContent><Box component="form" onSubmit={event => submit(event,'/org/leave-types',{id:leaveId || null,name:leaveName,default_days_per_year:Number(days),is_paid:paid,is_active:true},'POST')}><Stack spacing={2.5}><Typography component="h2" variant="h6">Leave policy</Typography><TextField id="setup-leave-policy" select label="Policy to edit" value={leaveId} onChange={event => { const item=query.data.leave_types.find(type => type.id===event.target.value); setLeaveId(item?.id ?? ''); setLeaveName(item?.name ?? ''); setDays(String(item?.default_days_per_year ?? 0)); setPaid(item?.is_paid ?? true); }}><MenuItem value="">Create new policy</MenuItem>{query.data.leave_types.map(type => <MenuItem key={type.id} value={type.id}>{type.name}</MenuItem>)}</TextField><TextField label="Leave type name" required value={leaveName} onChange={event => setLeaveName(event.target.value)} /><TextField label="Annual default days" required type="number" inputProps={{min:0,max:366,step:.5}} value={days} onChange={event => setDays(event.target.value)} /><FormControlLabel control={<Checkbox checked={paid} onChange={event => setPaid(event.target.checked)} />} label="Paid leave" /><Button type="submit" variant="contained" disabled={save.isPending}>Save leave policy</Button></Stack></Box></CardContent></Card></Grid>
      <Grid item xs={12}><Card><CardContent><Typography component="h2" variant="h6" sx={{ mb: 2 }}>Employee setup</Typography><Autocomplete options={employees.data?.items ?? []} value={employee} getOptionLabel={item => item.full_name} isOptionEqualToValue={(a,b) => a.id===b.id} filterOptions={items => items} loading={employees.isFetching} onInputChange={(_,value,reason) => { if (reason==='input') setSearch(value); }} onChange={(_,value) => setEmployee(value)} renderInput={params => <TextField {...params} label="Select employee for balances and salary" required />} />{employees.isError && <ErrorState error={employees.error} onRetry={() => void employees.refetch()} />}</CardContent></Card></Grid>
      <Grid item xs={12} md={5}><Card><CardContent><Box component="form" onSubmit={event => submit(event,'/org/leave-balances',{employee_id:employee?.id,leave_type_id:balanceType,year:Number(year),granted_days:Number(balance)})}><Stack spacing={2.5}><Typography component="h2" variant="h6">Opening leave balance</Typography><TextField id="setup-balance-leave-type" select required label="Leave type" value={balanceType} onChange={event => setBalanceType(event.target.value)}>{query.data.leave_types.map(type => <MenuItem key={type.id} value={type.id}>{type.name}</MenuItem>)}</TextField><TextField label="Year" required type="number" inputProps={{min:2000,max:2200}} value={year} onChange={event => setYear(event.target.value)} /><TextField label="Granted days for the year" required type="number" inputProps={{min:0,max:366,step:.5}} value={balance} onChange={event => setBalance(event.target.value)} helperText="Existing consumed leave is preserved when this grant changes." /><Button type="submit" variant="contained" disabled={!employee || save.isPending}>Allocate balance</Button></Stack></Box></CardContent></Card></Grid>
      <Grid item xs={12} md={7}><Card><CardContent><Box component="form" onSubmit={event => submit(event,'/financials/salary-structures',{employee_id:employee?.id,...Object.fromEntries(Object.entries(salary).map(([key,value]) => [key,Number(value)])),effective_from:effective},'POST')}><Stack spacing={2.5}><Typography component="h2" variant="h6">Salary & deductions</Typography><Alert severity="info">Enter your approved monthly amounts and deduction percentages. These are configurable calculation rules; they do not certify statutory compliance. Payroll is generated for completed months.</Alert><DatePicker label="Salary effective from" value={dayjs(effective)} onChange={value => { if (value?.isValid()) setEffective(value.format('YYYY-MM-DD')); }} slotProps={{textField:{required:true}}} /><Grid container spacing={2}>{(Object.keys(salaryFields) as SalaryKey[]).map(key => <Grid item xs={12} sm={6} key={key}><TextField fullWidth required label={salaryFields[key]} type="number" inputProps={{min:0,step:.01,...(key.endsWith('percentage')?{max:100}:{})}} value={salary[key]} onChange={event => setSalary(previous => ({...previous,[key]:event.target.value}))} /></Grid>)}</Grid><Button type="submit" variant="contained" disabled={!employee || save.isPending}>Save compensation</Button></Stack></Box></CardContent></Card></Grid>
    </Grid>
  </Box>;
}
