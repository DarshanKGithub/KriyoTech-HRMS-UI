'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { ErrorState, LoadingState } from '@/components/common/States';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';

interface SubscriptionData {
  tenant_name: string;
  domain: string;
  has_active_subscription: boolean;
  subscription: {
    id: string;
    status: string;
    starts_at: string;
    ends_at: string | null;
    price_paid_cents: number;
    plan: { id: string; name: string; billing_cycle: string; max_employees: number };
  } | null;
}
const API_BASE = getApiBaseUrl();

export default function SubscriptionPage() {
  const router = useRouter();
  const auth = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SubscriptionData | null>(null);
  const [error, setError] = useState('');
  const isCEO = auth.user?.role === 'CEO' || auth.user?.role === 'Super Admin' || auth.user?.role === 'Admin';
  const fetchSubscription = useCallback(async () => {
    if (auth.status === 'loading') return;
    if (!auth.isAuthenticated) { router.push('/login'); return; }
    if (!isCEO) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const response = await apiFetch(`${API_BASE}/tenants/me/subscription`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (!response.ok) throw new Error(`Failed to fetch subscription data (${response.status}).`);
      setData(await response.json());
    } catch (err) { setError(err instanceof Error ? err.message : 'An error occurred'); }
    finally { setLoading(false); }
  }, [auth.isAuthenticated, auth.status, auth.token, isCEO, router]);
  useEffect(() => { void fetchSubscription(); }, [fetchSubscription]);
  if (auth.status === 'loading' || loading) return <LoadingState label="Loading workspace subscription" />;
  if (!isCEO) return <div className="p-4 md:p-6"><Breadcrumbs /><div role="alert" className="rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-800">You do not have permission to view subscription details.</div></div>;
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-6"><h1 className="text-2xl font-semibold tracking-tight text-secondary">Workspace Subscription</h1><p className="mt-1 text-sm text-muted">Manage your current plan, billing, and workspace details.</p></header>
    {error && <div className="mb-5"><ErrorState error={error} onRetry={() => void fetchSubscription()} /></div>}
    {data && <div className="grid gap-5 md:grid-cols-2">
      <TailAdminCard className="overflow-hidden"><header className="border-b border-line px-5 py-4"><h2 className="font-semibold text-secondary">Workspace Details</h2></header><dl className="space-y-4 p-5"><div><dt className="text-xs font-medium uppercase tracking-wide text-muted">Company Name</dt><dd className="mt-1 text-sm font-medium text-secondary">{data.tenant_name}</dd></div><div><dt className="text-xs font-medium uppercase tracking-wide text-muted">Domain</dt><dd className="mt-1 text-sm font-medium text-secondary">{data.domain}</dd></div></dl></TailAdminCard>
      <TailAdminCard className="overflow-hidden"><header className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-semibold text-secondary">Current Plan</h2><TailAdminBadge color={data.has_active_subscription ? 'success' : 'error'}>{data.has_active_subscription ? 'Active' : 'Inactive'}</TailAdminBadge></header>
        {data.has_active_subscription && data.subscription ? <dl className="grid gap-x-4 gap-y-5 p-5 sm:grid-cols-2">{[
          ['Plan Name', data.subscription.plan.name], ['Billing Cycle', data.subscription.plan.billing_cycle], ['Price', `₹${(data.subscription.price_paid_cents / 100).toFixed(2)}`], ['Max Employees', String(data.subscription.plan.max_employees)], ['Starts At', new Date(data.subscription.starts_at).toLocaleDateString()],
        ].map(([label, value]) => <div key={label}><dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt><dd className="mt-1 text-sm font-medium capitalize text-secondary">{value}</dd></div>)}</dl> : <div className="p-5"><p className="text-sm text-muted">No active subscription found.</p><TailAdminButton className="mt-4" variant="outline">View Plans</TailAdminButton></div>}
      </TailAdminCard>
    </div>}
  </div>;
}
