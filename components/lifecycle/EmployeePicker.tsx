'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Autocomplete,TextField } from '@mui/material';
import { useAuth } from '@/components/auth/AuthContext';
import { apiRequest } from '@/lib/api';
type Employee={id:string;full_name:string;email:string};
export function EmployeePicker({label='Employee',value,onChange}:{label?:string;value:string;onChange:(id:string)=>void}){
  const {token,user}=useAuth();const [search,setSearch]=useState('');
  const query=useQuery({queryKey:['employee-picker',user?.tenant_id,search],queryFn:({signal})=>apiRequest<{items:Employee[]}>(`/employees/?size=30&q=${encodeURIComponent(search)}`,token,{signal}),enabled:Boolean(token)});
  const selected=useQuery({queryKey:['employee-picker-selected',user?.tenant_id,value],queryFn:({signal})=>apiRequest<Employee>(`/employees/${value}`,token,{signal}),enabled:Boolean(token && value)});
  return <Autocomplete options={query.data?.items ?? []} value={selected.data ?? null} getOptionLabel={item=>`${item.full_name} (${item.email})`} filterOptions={items=>items} isOptionEqualToValue={(a,b)=>a.id===b.id} onInputChange={(_,text,reason)=>{if(reason==='input')setSearch(text);}} onChange={(_,item)=>onChange(item?.id ?? '')} loading={query.isFetching} renderInput={params=><TextField {...params} label={label} error={query.isError || selected.isError} helperText={query.isError?'Could not load employees.':selected.isError?'Employee not available.':undefined} />} />;
}
