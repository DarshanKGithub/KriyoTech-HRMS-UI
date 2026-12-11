'use client';

import { getErrorMessage } from '@/lib/api';
import { notify } from '@/lib/feedback';
import { apiFetch, API_BASE_URL } from '@/lib/apiBase';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState, PermissionDenied } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminSelect } from '@/components/tailadmin/Select';

interface SalaryComponent { id: string; name: string; component_type: string; description: string | null; is_active: boolean }

export default function PayrollSettingsPage() {
  const { token, user } = useAuth();
  const [components, setComponents] = useState<SalaryComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [componentType, setComponentType] = useState('earning');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const canManageSettings = user?.role === 'Admin' || user?.role === 'HR' || user?.role === 'CEO' || user?.role === 'Super Admin';

  const loadComponents = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      setLoading(true);
      const res = await apiFetch(`${API_BASE_URL}/payroll/components`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load salary components');
      setComponents(await res.json());
      setError(null);
    } catch (err: unknown) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void loadComponents(); }, [loadComponents]);

  const handleOpenDialog = (comp?: SalaryComponent) => {
    setEditingId(comp?.id ?? null); setName(comp?.name ?? ''); setComponentType(comp?.component_type ?? 'earning'); setDescription(comp?.description ?? ''); setIsActive(comp?.is_active ?? true); setDialogOpen(true);
  };
  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      const url = editingId ? `${API_BASE_URL}/payroll/components/${editingId}` : `${API_BASE_URL}/payroll/components`;
      const res = await apiFetch(url, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ name, component_type: componentType, description, is_active: isActive }) });
      if (!res.ok) throw new Error('Failed to save component');
      await loadComponents(); setDialogOpen(false);
    } catch (err: unknown) { notify(getErrorMessage(err)); }
  };
  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await apiFetch(`${API_BASE_URL}/payroll/components/${deletingId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to delete component');
      await loadComponents(); setDeleteDialogOpen(false);
    } catch (err: unknown) { notify(getErrorMessage(err)); }
  };
  if (!canManageSettings) return <div className="p-4 md:p-6"><Breadcrumbs items={[{ label: 'Payroll', href: '/payroll' }, { label: 'Settings' }]} /><PermissionDenied description="You do not have permission to view payroll settings." /></div>;

  return <div className="p-4 md:p-6"><Breadcrumbs items={[{ label: 'Payroll', href: '/payroll' }, { label: 'Settings' }]} />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Payroll Settings</h1><p className="mt-1 text-sm text-muted">Manage salary components, earnings, and deductions for your company.</p></div><TailAdminButton onClick={() => handleOpenDialog()} startIcon={<TailAdminIcon name="settings" className="size-4" />}>Add component</TailAdminButton></header>
    {error && <ErrorState error={error} onRetry={() => void loadComponents()} />}
    {loading ? <LoadingState label="Loading salary components" /> : components.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No salary components found" /></TailAdminCard> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{components.map(comp => <TailAdminCard key={comp.id} className="flex h-full flex-col p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-lg font-semibold text-secondary">{comp.name}</h2><TailAdminBadge color={comp.component_type === 'earning' ? 'success' : comp.component_type === 'deduction' ? 'error' : 'warning'}>{comp.component_type}</TailAdminBadge></div><p className="mt-3 min-h-10 text-sm text-muted">{comp.description || 'No description provided.'}</p><p className="mt-3 text-sm text-muted">Status: <TailAdminBadge color={comp.is_active ? 'success' : 'light'}>{comp.is_active ? 'Active' : 'Inactive'}</TailAdminBadge></p><div className="mt-5 flex justify-end gap-2 border-t border-line pt-4"><TailAdminButton size="sm" variant="outline" onClick={() => handleOpenDialog(comp)} startIcon={<TailAdminIcon name="settings" className="size-4" />}>Edit</TailAdminButton><TailAdminButton size="sm" variant="outline" className="!text-error-600 hover:!border-error-200 hover:!bg-error-50" onClick={() => { setDeletingId(comp.id); setDeleteDialogOpen(true); }} startIcon={<TailAdminIcon name="problem" className="size-4" />}>Delete</TailAdminButton></div></TailAdminCard>)}</div>}
    <TailAdminModal open={dialogOpen} onClose={() => setDialogOpen(false)} title={editingId ? 'Edit salary component' : 'Add salary component'} size="md" footer={<><TailAdminButton variant="outline" onClick={() => setDialogOpen(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void handleSave()} disabled={!name.trim()}>Save</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Component name" required value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} placeholder="e.g., House Rent Allowance" /><TailAdminSelect label="Type" required value={componentType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setComponentType(e.target.value)}><option value="earning">Earning</option><option value="deduction">Deduction</option><option value="tax">Tax</option></TailAdminSelect><div><label htmlFor="component-description" className="mb-1.5 block text-sm font-medium text-gray-700">Description</label><textarea id="component-description" rows={3} value={description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div><label className="flex items-center gap-3 text-sm font-medium text-secondary"><input type="checkbox" checked={isActive} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIsActive(e.target.checked)} className="size-4 rounded border-line text-brand-600 focus:ring-brand-500" />Active status</label></div>
    </TailAdminModal>
    <TailAdminModal open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} title="Delete component" description="Are you sure you want to delete this salary component?" size="sm" footer={<><TailAdminButton variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</TailAdminButton><TailAdminButton className="!bg-error-600 hover:!bg-error-700" onClick={() => void confirmDelete()}>Delete</TailAdminButton></>}><p className="text-sm text-muted">This action cannot be undone.</p></TailAdminModal>
  </div>;
}
