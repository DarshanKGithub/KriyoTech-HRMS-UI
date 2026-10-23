'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Card, CardContent, Chip, Pagination, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState } from '@/components/common/States';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { businessDate } from '@/lib/businessDate';
import { useToast } from '@/components/providers/ToastProvider';
import type { PayslipPublic } from '@/types/api.generated';

type Result = { total_employees: number; successful: number; failed: number; already_exists: number; errors: { employee_name: string; error: string }[] };
export default function PayrollRunPage() {
  const { token, user } = useAuth();
  const date = businessDate(user?.tenant?.timezone);
  const previous = new Date(Number(date.slice(0,4)), Number(date.slice(5,7))-2, 1);
  const [month, setMonth] = useState(`${previous.getFullYear()}-${String(previous.getMonth()+1).padStart(2,'0')}`);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const cache = useQueryClient();
  const { showToast } = useToast();
  const [year, number] = month.split('-').map(Number);
  const query = useQuery({ queryKey:['payroll-run',user?.tenant_id,month,page], queryFn:({signal}) => apiRequest<{items:PayslipPublic[];total:number}>(`/payroll/payslips?month=${number}&year=${year}&size=20&page=${page}`,token,{signal}),enabled:Boolean(token && year && number) });
  const employees = useQuery({queryKey:['payroll-run-employees',user?.tenant_id],queryFn:({signal}) => apiRequest<{items:{id:string;full_name:string}[]}>('/employees/?size=100',token,{signal}),enabled:Boolean(token)});
  const mutation = useMutation({mutationFn:({path}:{path:string}) => apiRequest<Result>(path,token,{method:'POST',body:path==='/payroll/runs'?JSON.stringify({month:number,year}):undefined}),onSuccess:(data,variables) => {if(variables.path==='/payroll/runs')setResult(data);showToast('Payroll updated.','success');void cache.invalidateQueries({queryKey:['payroll-run']});},onError:error=>showToast(getErrorMessage(error),'error')});
  return <Box><PageHeader title="Run payroll" description="Generate drafts for a completed month, review each payslip, then approve it." />
    <Card sx={{mb:3}}><CardContent><Stack spacing={2}><TextField label="Payroll month" type="month" value={month} onChange={event=>{setMonth(event.target.value);setResult(null);setPage(1);}} InputLabelProps={{shrink:true}} inputProps={{max:`${previous.getFullYear()}-${String(previous.getMonth()+1).padStart(2,'0')}`}} /><Alert severity="info">Save compensation and verify attendance and approved leave before generating drafts. Marking a payslip paid records an external payment; it does not transfer money.</Alert><Button variant="contained" disabled={mutation.isPending || !month} onClick={()=>mutation.mutate({path:'/payroll/runs'})}>Generate payroll drafts</Button>{result && <Alert severity={result.failed?'warning':'success'}>{result.successful} generated · {result.already_exists} existing · {result.failed} failed{result.errors.map((item,index)=><Typography key={index}>{item.employee_name}: {item.error}</Typography>)}</Alert>}</Stack></CardContent></Card>
    {query.isLoading?<LoadingState />:query.isError?<ErrorState error={query.error} onRetry={()=>void query.refetch()} />:<Card><CardContent><Box sx={{overflowX:'auto'}}><Table><TableHead><TableRow>{['Employee','Worked days','Unpaid days','Net pay (INR)','Status','Actions'].map(label=><TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{query.data?.items.map(row=><TableRow key={row.id}><TableCell>{employees.data?.items.find(employee=>employee.id===row.employee_id)?.full_name ?? row.employee_id}</TableCell><TableCell>{row.days_worked}</TableCell><TableCell>{row.days_absent}</TableCell><TableCell>{row.net_salary.toLocaleString('en-IN',{minimumFractionDigits:2})}</TableCell><TableCell><Chip label={row.status} size="small" /></TableCell><TableCell>{row.status==='draft' && <Button disabled={mutation.isPending} onClick={()=>mutation.mutate({path:`/payroll/payslips/${row.id}/approve`})}>Approve draft</Button>}{row.status==='approved' && <Button disabled={mutation.isPending} onClick={()=>mutation.mutate({path:`/payroll/payslips/${row.id}/mark-paid`})}>Record as paid</Button>}</TableCell></TableRow>)}{!query.data?.items.length && <TableRow><TableCell colSpan={6}>No payslips for this month.</TableCell></TableRow>}</TableBody></Table></Box>{query.data && query.data.total>20 && <Pagination aria-label="Payroll pages" count={Math.ceil(query.data.total/20)} page={page} onChange={(_,value)=>setPage(value)} sx={{mt:2}} />}</CardContent></Card>}
  </Box>;
}
