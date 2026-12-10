'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/auth/AuthContext';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';

function isEmailValid(value: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

export function LoginForm() {
  const router = useRouter();
  const { login, sessionMessage } = useAuth();
  useEffect(() => {
    const url = new URL(window.location.href);
    const hadCredentials = url.searchParams.has('email') || url.searchParams.has('password');
    if (!hadCredentials) return;
    url.searchParams.delete('email');
    url.searchParams.delete('password');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  function validateForm() {
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) nextErrors.email = 'Email is required.';
    else if (!isEmailValid(email.trim())) nextErrors.email = 'Enter a valid work email.';
    if (!password.trim()) nextErrors.password = 'Password is required.';
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError('');
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const session = await login({ email: email.trim(), password }, { remember: rememberMe });
      router.push(session.user.role === 'Super Admin' ? '/admin/clients' : '/dashboard');
    } catch (error) { setFormError(error instanceof Error ? error.message : 'Unable to sign in right now.'); } finally { setSubmitting(false); }
  }
  return <div>
    <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-brand-600">YOUR WORKDAY, CONNECTED</p>
    <header className="space-y-1.5"><h1 className="text-3xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white">Hello again.</h1><p className="text-sm text-gray-500 dark:text-gray-400">Sign in and make yourself at work.</p></header>
    {sessionMessage && !formError && <div role="status" className="mt-5 rounded-lg border border-info-200 bg-info-50 px-4 py-3 text-sm text-info-800">{sessionMessage}</div>}
    {formError && <div role="alert" className="mt-5 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">{formError}</div>}
    <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
      <TailAdminInput label="Work email" name="email" type="email" disabled={submitting} placeholder="name@company.com" autoComplete="email" value={email} onChange={event => { setEmail(event.target.value); setFieldErrors(current => ({ ...current, email: undefined })); }} error={fieldErrors.email} leading={<svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.5"><rect x="2.5" y="4" width="15" height="12" rx="2"/><path d="m3 5 7 5 7-5"/></svg>} />
      <TailAdminInput label="Password" name="password" disabled={submitting} type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={event => { setPassword(event.target.value); setFieldErrors(current => ({ ...current, password: undefined })); }} error={fieldErrors.password} leading={<svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="8" width="14" height="10" rx="2"/><path d="M6 8V5.5a4 4 0 0 1 8 0V8m-4 4v2"/></svg>} trailing={<button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)} className="rounded p-1 text-gray-500 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-400"><svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.5"><path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5Z"/><circle cx="10" cy="10" r="2"/></svg></button>} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><input type="checkbox" checked={rememberMe} disabled={submitting} onChange={event => setRememberMe(event.target.checked)} className="size-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"/>Remember me</label>
        <Link href="/forgot-password" className="text-sm font-medium text-brand-600 hover:text-brand-700">Forgot password?</Link>
      </div>
      <TailAdminButton className="w-full justify-between" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in to KriyoHR'}<span aria-hidden="true">→</span></TailAdminButton>
    </form>
    <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">Your organization. Your people. One workspace.</p>
  </div>;
}
