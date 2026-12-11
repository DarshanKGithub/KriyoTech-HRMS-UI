'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';

const API_BASE = getApiBaseUrl();
type Workflow = { id: string; name: string; trigger_event: string; is_active: boolean; created_at: string };
type WorkflowForm = { id: string; name: string; description: string | null; is_active: boolean; created_at: string };

export default function WorkflowFormsPage() {
  const { token, user, status } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'workflows' | 'forms'>('workflows');
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [forms, setForms] = useState<WorkflowForm[]>([]);
  const [error, setError] = useState('');
  const canManage = hasPermission('manage_workflows');

  const fetchData = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [workflowResponse, formResponse] = await Promise.all([apiFetch(`${API_BASE}/workflow/templates`, { headers }), apiFetch(`${API_BASE}/workflow/forms`, { headers })]);
      if (!workflowResponse.ok || !formResponse.ok) throw new Error('Failed to load workflow data');
      setWorkflows(await workflowResponse.json()); setForms(await formResponse.json());
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load workflow data'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => {
    if (status === 'ready' && !user) { router.push('/login'); return; }
    if (status === 'ready' && user && !canManage) { router.push('/dashboard'); return; }
    if (token) void fetchData();
    else if (status === 'ready') setLoading(false);
  }, [canManage, status, token, router, user, fetchData]);

  const tabs = [{ key: 'workflows' as const, label: 'Workflow templates', icon: 'workflow' as const }, { key: 'forms' as const, label: 'Form builder', icon: 'docs' as const }];
  const rows = activeTab === 'workflows' ? workflows : forms;

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5"><h1 className="text-2xl font-semibold tracking-tight text-secondary">Dynamic Workflows &amp; Forms</h1><p className="mt-1 text-sm text-muted">Review the workflow templates and forms configured for your organization.</p></header>
    {error && <ErrorState error={error} onRetry={() => void fetchData()} />}
    <div role="tablist" aria-label="Workflow content" className="mb-4 flex flex-wrap gap-2 border-b border-line pb-3">{tabs.map(tab => <button key={tab.key} type="button" role="tab" id={`tab-${tab.key}`} aria-selected={activeTab === tab.key} aria-controls={`panel-${tab.key}`} onClick={() => setActiveTab(tab.key)} className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${activeTab === tab.key ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-canvas hover:text-secondary'}`}><TailAdminIcon name={tab.icon} className="size-4" />{tab.label}</button>)}</div>
    <section role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
      {loading ? <LoadingState label={activeTab === 'workflows' ? 'Loading workflows' : 'Loading forms'} /> : rows.length === 0 ? <TailAdminCard className="p-6"><EmptyState title={activeTab === 'workflows' ? 'No workflow templates found' : 'No dynamic forms found'} /></TailAdminCard> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[720px]"><TailAdminTableHead><TailAdminTableRow>{(activeTab === 'workflows' ? ['Workflow name', 'Trigger event', 'Status', 'Created at'] : ['Form name', 'Description', 'Status', 'Created at']).map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{activeTab === 'workflows' ? workflows.map(workflow => <TailAdminTableRow key={workflow.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{workflow.name}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color="info">{workflow.trigger_event}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={workflow.is_active ? 'success' : 'light'}>{workflow.is_active ? 'Active' : 'Inactive'}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell>{new Date(workflow.created_at).toLocaleDateString()}</TailAdminTableCell></TailAdminTableRow>) : forms.map(form => <TailAdminTableRow key={form.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{form.name}</TailAdminTableCell><TailAdminTableCell>{form.description || '—'}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={form.is_active ? 'success' : 'light'}>{form.is_active ? 'Active' : 'Inactive'}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell>{new Date(form.created_at).toLocaleDateString()}</TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div></TailAdminCard>}
    </section>
  </div>;
}
