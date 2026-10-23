'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert,Box,Button,Card,CardContent,Grid,Typography } from '@mui/material';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState,LoadingState } from '@/components/common/States';
import { apiRequest,getErrorMessage } from '@/lib/api';
import { apiFetch,buildApiUrl } from '@/lib/apiBase';
export default function ReportsPage(){
 const {token,user}=useAuth();const [error,setError]=useState('');
 const query=useQuery({queryKey:['core-report',user?.tenant_id],queryFn:({signal})=>apiRequest<{counts:Record<string,number>}>('/dashboard/reports/core',token,{signal}),enabled:Boolean(token)});
 async function download(){try{const response=await apiFetch(buildApiUrl('/dashboard/reports/core.csv'),{headers:{Authorization:`Bearer ${token}`}});if(!response.ok)throw new Error('Report could not be downloaded.');const url=URL.createObjectURL(await response.blob());const link=document.createElement('a');link.href=url;link.download='core-hr-report.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(error){setError(getErrorMessage(error));}}
 return <Box><PageHeader title="HR reports" description="Current company totals across people, hiring, lifecycle, support and document workflows." />{error && <Alert severity="error">{error}</Alert>}{query.isLoading?<LoadingState />:query.isError?<ErrorState error={query.error} onRetry={()=>void query.refetch()} />:<><Button variant="contained" sx={{mb:3}} onClick={()=>void download()}>Download company report</Button><Grid container spacing={2}>{Object.entries(query.data?.counts ?? {}).map(([name,value])=><Grid item xs={12} sm={6} md={4} key={name}><Card><CardContent><Typography color="text.secondary" sx={{textTransform:'capitalize'}}>{name.replaceAll('_',' ')}</Typography><Typography variant="h4">{value}</Typography></CardContent></Card></Grid>)}</Grid></>}</Box>;
}
