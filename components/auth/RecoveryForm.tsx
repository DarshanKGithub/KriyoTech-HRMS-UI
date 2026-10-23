'use client';
import { useEffect,useState,type FormEvent } from 'react';
import { Alert,Button,Stack,TextField,Typography } from '@mui/material';
import Link from 'next/link';
import { AuthShell } from './AuthShell';
import { apiRequest,getErrorMessage } from '@/lib/api';
export function RecoveryForm({mode}:{mode:'forgot'|'reset'|'invite'}) {
  const [token,setToken]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirmation,setConfirmation]=useState('');
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{if(mode!=='forgot'){setToken(new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '');window.history.replaceState(null,'',window.location.pathname);}},[mode]);
  async function submit(event:FormEvent) {
    event.preventDefault();setError('');
    if(mode!=='forgot' && password!==confirmation){setError('Passwords do not match.');return;}
    setBusy(true);
    try {
      const response=await apiRequest<{message:string}>(mode==='forgot'?'/auth/forgot-password':mode==='invite'?'/auth/accept-invitation':'/auth/reset-password',null,{method:'POST',body:JSON.stringify(mode==='forgot'?{email}:{token,password})});
      setSuccess(response.message);setToken('');setPassword('');setConfirmation('');
    }catch(error){setError(getErrorMessage(error));}finally{setBusy(false);}
  }
  return <AuthShell><Stack spacing={3}><Typography variant="h4" component="h1">{mode==='forgot'?'Recover account access':mode==='invite'?'Accept your invitation':'Choose a new password'}</Typography><Typography color="text.secondary">{mode==='forgot'?'Enter your work email to request a secure password reset link.':'Choose at least eight characters. This link can be used once; existing sessions will be signed out.'}</Typography>{error && <Alert severity="error">{error}</Alert>}{success?<Alert severity="success">{success}</Alert>:<Stack component="form" spacing={2.5} onSubmit={submit}>{mode==='forgot'?<TextField label="Work email" type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} />:<><TextField label="New password" type="password" autoComplete="new-password" required inputProps={{minLength:8,maxLength:128}} value={password} onChange={event=>setPassword(event.target.value)} /><TextField label="Confirm new password" type="password" autoComplete="new-password" required inputProps={{minLength:8,maxLength:128}} value={confirmation} onChange={event=>setConfirmation(event.target.value)} />{!token && <Alert severity="warning">Open a fresh link from your email. Links expire and can only be used once.</Alert>}</>}<Button type="submit" variant="contained" disabled={busy || mode!=='forgot' && !token}>{busy?'Saving…':mode==='forgot'?'Send reset link':'Save password'}</Button></Stack>}<Button component={Link} href="/login">Back to sign in</Button></Stack></AuthShell>;
}
