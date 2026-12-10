'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { readServices, saveServices, type LocalService } from '@/lib/servicePreferences';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminModal } from '@/components/tailadmin/Modal';

export default function ServiceEditPage() {
  const router = useRouter();
  const params = useParams();
  const key = params?.key as string;
  const { user } = useAuth();
  const [service, setService] = useState<LocalService | null>(null);
  const [label, setLabel] = useState('');
  const [icon, setIcon] = useState('');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  useEffect(() => {
    const found = readServices().find(s => s.key === key) || null;
    setService(found);
    if (found) { setLabel(found.label || ''); setIcon(found.icon || 'dashboard'); }
  }, [key]);
  const handleSave = () => {
    if (!service) return setError('Service not found');
    const services = readServices();
    const idx = services.findIndex(s => s.key === key);
    if (idx === -1) return setError('Service not found');
    services[idx] = { ...services[idx], label, icon, updated_by: user?.id || null, updated_at: new Date().toISOString() };
    saveServices(services);
    router.push('/settings');
  };
  const handleDelete = () => { saveServices(readServices().filter(s => s.key !== key)); router.push('/settings'); };
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs items={[{ label: 'Services', href: '/services' }, { label: service?.label || 'Service' }]} />
    {!service ? <TailAdminCard className="max-w-xl p-5"><h1 className="text-lg font-semibold text-secondary">Service not found</h1><TailAdminButton className="mt-4" onClick={() => router.push('/settings')}>Back</TailAdminButton></TailAdminCard> : <>
      <h1 className="mb-5 text-2xl font-semibold tracking-tight text-secondary">Edit Service — {service.label}</h1>
      <TailAdminCard className="max-w-xl space-y-4 p-5 sm:p-6">
        {error && <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}</div>}
        <TailAdminInput label="Key" value={service.key} disabled />
        <TailAdminInput label="Label" value={label} onChange={e => setLabel(e.target.value)} required />
        <TailAdminInput label="Icon" value={icon} onChange={e => setIcon(e.target.value)} hint="iconMap key" />
        <div className="flex flex-wrap gap-2 pt-1"><TailAdminButton onClick={handleSave}>Save</TailAdminButton><TailAdminButton variant="outline" onClick={() => router.push('/settings')}>Cancel</TailAdminButton><TailAdminButton className="!bg-error-600 hover:!bg-error-700 focus-visible:!ring-error-500" onClick={() => setConfirmOpen(true)}>Delete</TailAdminButton></div>
      </TailAdminCard>
      <TailAdminModal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete service?" description="Are you sure you want to remove this service? This cannot be undone." footer={<><TailAdminButton variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</TailAdminButton><TailAdminButton className="!bg-error-600 hover:!bg-error-700 focus-visible:!ring-error-500" onClick={handleDelete}>Delete</TailAdminButton></>}>
        <p className="text-sm text-muted">This removes the service from this browser&apos;s local service list.</p>
      </TailAdminModal>
    </>}
  </div>;
}
