'use client';

import { useEffect, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';

type PreferenceState = { email_enabled: boolean; sms_enabled: boolean; in_app_enabled: boolean; push_enabled: boolean; quiet_hours_start: string; quiet_hours_end: string };
const defaultPreferences: PreferenceState = { email_enabled: true, sms_enabled: false, in_app_enabled: true, push_enabled: true, quiet_hours_start: '', quiet_hours_end: '' };
const API_BASE = getApiBaseUrl();
const channels: { key: keyof Pick<PreferenceState, 'email_enabled' | 'sms_enabled' | 'in_app_enabled' | 'push_enabled'>; label: string }[] = [
  { key: 'email_enabled', label: 'Email notifications' }, { key: 'sms_enabled', label: 'SMS notifications' }, { key: 'in_app_enabled', label: 'In app notifications' }, { key: 'push_enabled', label: 'Push notifications' },
];
export default function NotificationSettingsPage() {
  const { token } = useAuth();
  const [preferences, setPreferences] = useState<PreferenceState>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    const load = async () => {
      setLoading(true); setError(null);
      try {
        const response = await apiFetch(`${API_BASE}/notifications/preferences/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (!response.ok) throw new Error('Unable to load notification settings.');
        const payload = await response.json();
        setPreferences({ email_enabled: !!payload.email_enabled, sms_enabled: !!payload.sms_enabled, in_app_enabled: !!payload.in_app_enabled, push_enabled: !!payload.push_enabled, quiet_hours_start: payload.quiet_hours_start ?? '', quiet_hours_end: payload.quiet_hours_end ?? '' });
      } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load notification settings.'); }
      finally { setLoading(false); }
    };
    void load();
  }, [token]);
  async function savePreferences() {
    if (!token) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const response = await apiFetch(`${API_BASE}/notifications/preferences/me`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(preferences) });
      if (!response.ok) throw new Error('Unable to save notification settings.');
      setSuccess('Preferences saved successfully.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save notification settings.'); }
    finally { setSaving(false); }
  }
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <h1 className="mb-5 text-2xl font-semibold tracking-tight text-secondary">Notification Settings</h1>
    {error && <div role="alert" className="mb-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}</div>}
    {success && <div role="status" className="mb-4 rounded-lg border border-success-200 bg-success-50 p-3 text-sm text-success-800">{success}</div>}
    <TailAdminCard className="max-w-3xl p-5 sm:p-6">
      {loading ? <p role="status" className="py-8 text-center text-sm text-muted">Loading notification settings…</p> : <div className="space-y-5">
        <fieldset className="space-y-3"><legend className="mb-3 text-sm font-semibold text-secondary">Delivery channels</legend>{channels.map(channel => <label key={channel.key} className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg border border-line px-4 py-2 text-sm text-secondary focus-within:ring-2 focus-within:ring-brand-500"><span>{channel.label}</span><input type="checkbox" checked={preferences[channel.key]} onChange={event => setPreferences(current => ({ ...current, [channel.key]: event.target.checked }))} className="size-4 accent-brand-600" /></label>)}</fieldset>
        <div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Quiet Hours Start" type="time" value={preferences.quiet_hours_start} onChange={event => setPreferences(current => ({ ...current, quiet_hours_start: event.target.value }))} /><TailAdminInput label="Quiet Hours End" type="time" value={preferences.quiet_hours_end} onChange={event => setPreferences(current => ({ ...current, quiet_hours_end: event.target.value }))} /></div>
        <TailAdminButton onClick={() => void savePreferences()} disabled={saving}>{saving ? 'Saving…' : 'Save Preferences'}</TailAdminButton>
      </div>}
    </TailAdminCard>
  </div>;
}
