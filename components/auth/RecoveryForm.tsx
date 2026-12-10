'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AuthShell } from './AuthShell';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';

export function RecoveryForm({ mode }: { mode: 'forgot' | 'reset' | 'invite' }) {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (mode !== 'forgot') { setToken(new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''); window.history.replaceState(null, '', window.location.pathname); } }, [mode]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    if (mode !== 'forgot' && password !== confirmation) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      const response = await apiRequest<{ message: string }>(mode === 'forgot' ? '/auth/forgot-password' : mode === 'invite' ? '/auth/accept-invitation' : '/auth/reset-password', null, { method: 'POST', body: JSON.stringify(mode === 'forgot' ? { email } : { token, password }) });
      setSuccess(response.message); setToken(''); setPassword(''); setConfirmation('');
    } catch (requestError) { setError(getErrorMessage(requestError)); } finally { setBusy(false); }
  }
  const title = mode === 'forgot' ? 'Recover account access' : mode === 'invite' ? 'Accept your invitation' : 'Choose a new password';
  return <AuthShell><div className="space-y-6">
    <header><h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">{title}</h1><p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">{mode === 'forgot' ? 'Enter your work email to request a secure password reset link.' : 'Choose at least eight characters. This link can be used once; existing sessions will be signed out.'}</p></header>
    {error && <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700" role="alert">{error}</div>}
    {success ? <div className="rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700" role="status">{success}</div> : <form className="space-y-5" onSubmit={submit}>
      {mode === 'forgot' ? <TailAdminInput label="Work email" name="email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /> : <>
        <TailAdminInput label="New password" name="new-password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} />
        <TailAdminInput label="Confirm new password" name="confirm-password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation} onChange={event => setConfirmation(event.target.value)} />
        {!token && <div className="rounded-lg border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-800" role="status">Open a fresh link from your email. Links expire and can only be used once.</div>}
      </>}
      <TailAdminButton className="w-full" type="submit" disabled={busy || (mode !== 'forgot' && !token)}>{busy ? 'Saving…' : mode === 'forgot' ? 'Send reset link' : 'Save password'}</TailAdminButton>
    </form>}
    <Link href="/login" className="inline-flex text-sm font-medium text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">Back to sign in</Link>
  </div></AuthShell>;
}
