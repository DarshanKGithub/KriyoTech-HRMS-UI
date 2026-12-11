'use client';

import { useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { ErrorState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';

const API_BASE = getApiBaseUrl();

export default function BiometricsPage() {
  const { token, user } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ device_id: '', log_type: 'IN', employee_id: user?.id || '' });

  async function handleManualSync() {
    if (!formData.device_id || !formData.employee_id) { setError('Please fill all required fields'); return; }
    setSyncing(true); setError(null); setSuccess(null);
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/biometrics/sync`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...formData, timestamp: new Date().toISOString() }),
      });
      if (res.ok) setSuccess('Biometric log synchronized successfully.');
      else { const payload = await res.json().catch(() => ({})); setError(payload.detail || 'Failed to sync biometric log'); }
    } catch { setError('Network error'); }
    finally { setSyncing(false); }
  }

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="biometrics" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Biometric Integration</h1><p className="mt-1 text-sm text-muted">Manually synchronize a device punch log.</p></div></header>
    <div className="grid gap-5 lg:grid-cols-3">
      <TailAdminCard className="flex flex-col items-center justify-center p-6 text-center lg:col-span-1"><span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><TailAdminIcon name="biometrics" className="size-7" /></span><h2 className="mt-4 text-lg font-semibold text-secondary">Device log sync</h2><p className="mt-2 text-sm leading-6 text-muted">Send an authenticated biometric punch to the attendance sync endpoint.</p><TailAdminBadge color="info" className="mt-4">Manual sync</TailAdminBadge></TailAdminCard>
      <TailAdminCard className="p-5 sm:p-6 lg:col-span-2"><div className="mb-5"><h2 className="text-lg font-semibold text-secondary">Manual log synchronization</h2><p className="mt-1 text-sm leading-6 text-muted">Submit a device log to record a punch or correct a missed packet.</p></div>
        {error && <div className="mb-4"><ErrorState error={error} /></div>}
        {success && <p role="status" className="mb-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}
        <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Device ID" required value={formData.device_id} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(current => ({ ...current, device_id: e.target.value }))} placeholder="e.g. BIO-HW-001" /><TailAdminInput label="Employee ID" required value={formData.employee_id} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(current => ({ ...current, employee_id: e.target.value }))} /></div><TailAdminSelect label="Log type (punch direction)" value={formData.log_type} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData(current => ({ ...current, log_type: e.target.value }))}><option value="IN">Punch in</option><option value="OUT">Punch out</option></TailAdminSelect><TailAdminButton onClick={() => void handleManualSync()} disabled={syncing} startIcon={<TailAdminIcon name="biometrics" className="size-4" />}>{syncing ? 'Syncing…' : 'Sync log to system'}</TailAdminButton></div>
      </TailAdminCard>
    </div>
  </div>;
}
