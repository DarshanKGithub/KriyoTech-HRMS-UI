'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { readServices, saveServices } from '@/lib/servicePreferences';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminCard } from '@/components/tailadmin/Card';

export default function NewServicePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [icon, setIcon] = useState('dashboard');
  const [error, setError] = useState('');
  const handleCreate = () => {
    setError('');
    if (!key || !label) return setError('Key and label are required');
    const services = readServices();
    if (services.find(s => s.key === key)) return setError('A service with this key already exists');
    services.push({ key, label, icon, created_by: user?.id || null, created_at: new Date().toISOString() });
    saveServices(services);
    router.push('/settings');
  };
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs />
    <h1 className="mb-5 text-2xl font-semibold tracking-tight text-secondary">Create New Service</h1>
    <TailAdminCard className="max-w-xl space-y-4 p-5 sm:p-6">
      {error && <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}</div>}
      <TailAdminInput label="Key (unique, used in URL)" value={key} onChange={e => setKey(e.target.value.trim())} required />
      <TailAdminInput label="Label" value={label} onChange={e => setLabel(e.target.value)} required />
      <TailAdminInput label="Icon (iconMap key)" value={icon} onChange={e => setIcon(e.target.value)} hint="Examples: dashboard, people, attendance" />
      <div className="flex flex-wrap gap-2 pt-1"><TailAdminButton onClick={handleCreate}>Create</TailAdminButton><TailAdminButton variant="outline" onClick={() => router.back()}>Cancel</TailAdminButton></div>
    </TailAdminCard>
  </div>;
}
