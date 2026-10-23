'use client';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Button, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '@/components/auth/AuthContext';
import { ErrorState } from '@/components/common/States';
import { useToast } from '@/components/providers/ToastProvider';
import { apiRequest } from '@/lib/api';
type Rule = { name:string; rule_type:string; threshold_minutes:number; is_active:boolean };
const labels:Record<string,string> = { half_day:'Half-day threshold', late_entry:'Late entry threshold', early_exit:'Early exit threshold' };
export function AttendanceRules() {
  const { token,user } = useAuth(); const cache = useQueryClient(); const { showToast } = useToast();
  const [type,setType] = useState('half_day'); const [minutes,setMinutes] = useState('240'); const [active,setActive] = useState(true);
  const query = useQuery({queryKey:['attendance-rules',user?.tenant_id],queryFn:({signal})=>apiRequest<Rule[]>('/attendance/rules',token,{signal}),enabled:Boolean(token)});
  useEffect(()=>{const row=query.data?.find(rule=>rule.rule_type===type);setMinutes(String(row?.threshold_minutes ?? (type==='half_day'?240:15)));setActive(row?.is_active ?? true);},[query.data,type]);
  const save=useMutation({mutationFn:()=>apiRequest('/attendance/rules',token,{method:'POST',body:JSON.stringify({name:labels[type],rule_type:type,threshold_minutes:Number(minutes),is_active:active})}),onSuccess:()=>{void cache.invalidateQueries({queryKey:['attendance-rules']});showToast('Attendance rule saved.','success');}});
  return <Box component="form" onSubmit={event=>{event.preventDefault();if(!save.isPending)save.mutate();}}><Stack spacing={2.5}>
    <Typography component="h2" variant="h6">Attendance rules</Typography>
    {query.isError && <ErrorState error={query.error} onRetry={()=>void query.refetch()} />}{save.isError && <ErrorState error={save.error} />}
    <TextField id="attendance-rule-type" select label="Attendance rule" value={type} onChange={event=>setType(event.target.value)}>{Object.entries(labels).map(([value,label])=><MenuItem key={value} value={value}>{label}</MenuItem>)}</TextField>
    <TextField required type="number" label="Threshold in minutes" value={minutes} onChange={event=>setMinutes(event.target.value)} inputProps={{min:0,max:1440,step:1}} helperText={type==='half_day'?'Completed attendance below this working duration counts as half a day. Changes apply when attendance is calculated.':'Minutes used to classify attendance.'} />
    <FormControlLabel control={<Checkbox checked={active} onChange={event=>setActive(event.target.checked)} />} label="Rule enabled" />
    <Button variant="contained" type="submit" disabled={save.isPending || query.isPending || query.isError}>Save attendance rule</Button>
  </Stack></Box>;
}
