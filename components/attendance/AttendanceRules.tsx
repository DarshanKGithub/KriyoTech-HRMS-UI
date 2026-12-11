'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { ErrorState } from '@/components/common/States';
import { useToast } from '@/components/providers/ToastProvider';
import { apiRequest } from '@/lib/api';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';

type Rule = { name: string; rule_type: string; threshold_minutes: number; is_active: boolean };
const labels: Record<string, string> = { half_day: 'Half-day threshold', late_entry: 'Late entry threshold', early_exit: 'Early exit threshold' };
export function AttendanceRules() {
  const { token, user } = useAuth();
  const cache = useQueryClient();
  const { showToast } = useToast();
  const [type, setType] = useState('half_day');
  const [minutes, setMinutes] = useState('240');
  const [active, setActive] = useState(true);
  const query = useQuery({ queryKey: ['attendance-rules', user?.tenant_id], queryFn: ({ signal }) => apiRequest<Rule[]>('/attendance/rules', token, { signal }), enabled: Boolean(token) });
  useEffect(() => { const row = query.data?.find(rule => rule.rule_type === type); setMinutes(String(row?.threshold_minutes ?? (type === 'half_day' ? 240 : 15))); setActive(row?.is_active ?? true); }, [query.data, type]);
  const save = useMutation({ mutationFn: () => apiRequest('/attendance/rules', token, { method: 'POST', body: JSON.stringify({ name: labels[type], rule_type: type, threshold_minutes: Number(minutes), is_active: active }) }), onSuccess: () => { void cache.invalidateQueries({ queryKey: ['attendance-rules'] }); showToast('Attendance rule saved.', 'success'); } });
  function submit(event: FormEvent) { event.preventDefault(); if (!save.isPending) save.mutate(); }
  return <form onSubmit={submit} className="space-y-4">
    <h2 className="text-base font-semibold text-gray-900 dark:text-white">Attendance rules</h2>
    {query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}{save.isError && <ErrorState error={save.error} />}
    <TailAdminSelect label="Attendance rule" name="attendance-rule-type" value={type} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setType(e.target.value)}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</TailAdminSelect>
    <TailAdminInput required type="number" label="Threshold in minutes" name="threshold-minutes" value={minutes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinutes(e.target.value)} min={0} max={1440} step={1} hint={type === 'half_day' ? 'Completed attendance below this working duration counts as half a day. Changes apply when attendance is calculated.' : 'Minutes used to classify attendance.'} />
    <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><input type="checkbox" checked={active} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActive(e.target.checked)} className="size-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />Rule enabled</label>
    <div><TailAdminButton type="submit" disabled={save.isPending || query.isPending || query.isError}>{save.isPending ? 'Saving…' : 'Save attendance rule'}</TailAdminButton></div>
  </form>;
}
