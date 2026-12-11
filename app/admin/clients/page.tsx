'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminButton,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminTabs,
  TailAdminTabPanels,
  TailAdminTabPanel,
  TailAdminAlert,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

const BILLING_PERIOD_OPTIONS = [
  { value: 'trial', label: 'Trial (14 days)' },
  { value: 'monthly', label: 'Monthly (30 days)' },
  { value: '3-month', label: '3-Month (90 days)' },
  { value: '6-month', label: '6-Month (180 days)' },
  { value: '9-month', label: '9-Month (270 days)' },
  { value: 'yearly', label: 'Yearly (365 days)' },
] as const;

type FeaturePackage = {
  value: string;
  label: string;
  description: string;
  featureKeys: string[];
  price_cents: number;
};

const FEATURE_PACKAGES: FeaturePackage[] = [
  { value: 'attendance_module', label: 'Attendance Module', description: 'Enable attendance tracking, timesheets and regularization access.', featureKeys: ['attendance_module'], price_cents: 29900 },
  { value: 'payroll_module', label: 'Payroll Module', description: 'Enable payroll, payslips and salary reporting access.', featureKeys: ['payroll_module'], price_cents: 49900 },
  { value: 'employee_module', label: 'Employee Management', description: 'Enable employee directory, org chart and employee lifecycle access.', featureKeys: ['employee_module'], price_cents: 19900 },
  { value: 'document_module', label: 'Document Center', description: 'Enable document upload, approvals and file access.', featureKeys: ['document_module'], price_cents: 14900 },
  { value: 'helpdesk_module', label: 'Helpdesk Module', description: 'Enable support tickets, grievances and gate pass access.', featureKeys: ['helpdesk_module'], price_cents: 15900 },
  { value: 'full_hr_suite', label: 'Full HR Suite', description: 'Enable all feature modules for the tenant.', featureKeys: ['attendance_module', 'payroll_module', 'employee_module', 'document_module', 'helpdesk_module'], price_cents: 129900 },
];

const AVAILABLE_FEATURE_TYPES = [
  { value: 'attendance_module', label: 'Attendance Tracking' },
  { value: 'payroll_module', label: 'Payroll & Payslips' },
  { value: 'employee_module', label: 'Employee Management' },
  { value: 'document_module', label: 'Document Center' },
  { value: 'helpdesk_module', label: 'Helpdesk & Support' },
] as const;

const MODULE_PRICE_MAP: Record<string, number> = Object.fromEntries(
  FEATURE_PACKAGES.filter((pkg) => pkg.featureKeys.length === 1).map((pkg) => [pkg.value, pkg.price_cents]),
);

function formatMoney(cents: number | undefined) {
  if (cents == null) return '₹0.00';
  return `₹${(cents / 100).toFixed(2)}`;
}

type TenantPublic = {
  id: string;
  name: string;
  domain?: string | null;
  is_active: boolean;
  created_at: string;
};

type PlanPublic = {
  id: string;
  name: string;
  price_cents: number;
  billing_period: string;
  description?: string | null;
  features: string[];
  is_active: boolean;
  created_at: string;
};

type SubscriptionPublic = {
  id: string;
  tenant_id: string;
  plan_id: string;
  plan_name: string;
  billing_period: string;
  status: string;
  price_paid_cents: number;
  starts_at: string;
  ends_at?: string | null;
};

// ============================================
// Tab Content Components (defined first)
// ============================================

interface ClientDirectoryTabProps {
  tenants: TenantPublic[];
  subscriptions: SubscriptionPublic[];
  onCreateClient: () => void;
}

function ClientDirectoryTab({
  tenants,
  subscriptions,
  onCreateClient,
}: ClientDirectoryTabProps) {
  return (
    <div className="p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-secondary">All Clients</h2>
        <button
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors bg-brand-600 text-white hover:bg-brand-700"
          onClick={onCreateClient}
        >
          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Create Client
        </button>
      </div>

      {tenants.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted">No clients found.</p>
          <p className="text-sm text-muted mt-1">Create your first client to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tenants.map((tenant) => {
            const subscription = subscriptions.find((s) => s.tenant_id === tenant.id);
            return (
              <div key={tenant.id} className="p-5 border border-line rounded-xl bg-white dark:bg-gray-900">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-50 text-base font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                      {tenant.name.split(' ').map((p: string) => p[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary">{tenant.name}</h3>
                      <p className="text-sm text-muted">{tenant.domain || 'No domain'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize text-sm ${
                      tenant.is_active ? 'bg-success/10 text-success' : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-400'
                    }`}>
                      {tenant.is_active ? 'Active' : 'Inactive'}
                    </span>
                    {subscription && (
                      <>
                        <span className="inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize text-sm bg-info/10 text-info">
                          {subscription.plan_name}
                        </span>
                        <span className="inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize text-sm bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-400">
                          {subscription.billing_period}
                        </span>
                        <span className={`inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize text-sm ${
                          subscription.status === 'active' ? 'bg-success/10 text-success' : subscription.status === 'cancelled' ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning'
                        }`}>
                          {subscription.status}
                        </span>
                      </>
                    )}
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors border border-error text-error hover:bg-error/5 disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => {}}
                      disabled={false}
                    >
                      <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 003.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          )}
        </div>
      )}
    </div>
  );
}

// Subscription Plans Tab Component
function SubscriptionPlansTab({
  plans,
  onCreatePlan,
}: {
  plans: PlanPublic[];
  onCreatePlan: () => void;
}) {
  return (
    <div className="p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-secondary">Subscription Plans</h2>
        <button
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors bg-brand-600 text-white hover:bg-brand-700"
          onClick={onCreatePlan}
        >
          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Create Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted">No plans available. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="p-5 border border-line rounded-xl bg-white dark:bg-gray-900 h-full flex flex-col">
              <div className="mb-4">
                <h3 className="font-semibold text-secondary">{plan.name}</h3>
                <p className="text-sm text-muted">{plan.description || 'No description provided.'}</p>
              </div>
              <div className="mb-4">
                <p className="text-2xl font-bold text-brand-600">{plan.price_cents ? `₹${(plan.price_cents / 100).toFixed(2)}` : '₹0.00'}</p>
                <p className="text-sm text-muted">Per {plan.billing_period}</p>
              </div>
              <div className="mt-auto pt-4 border-t border-line">
                <p className="text-xs font-medium text-muted mb-2">Features</p>
                <ul className="space-y-1 text-sm text-muted">
                  {plan.features?.map((key: string) => (
                    <li key={key} className="flex items-center gap-2">
                      <svg className="size-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
                        <path d="M16 6l-8 8 4 4" />
                      </svg>
                      <span>{key}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Custom Packages Tab Component
function CustomPackagesTab({
  featurePackages,
  onCreatePackage,
}: {
  featurePackages: FeaturePackage[];
  onCreatePackage: () => void;
}) {
  return (
    <div className="p-5">
      <div className="mb-6 p-4 border border-info/30 bg-info/10 text-info rounded-xl">
        <h4 className="font-semibold mb-1">Why Build Custom Packages?</h4>
        <p className="text-sm">
          While &quot;Plans&quot; dictate a client&apos;s core subscription tier, &quot;Custom Packages&quot; act as modular add-ons.
          They allow you to bundle specific modules together (e.g., a &quot;Payroll + Timesheets Bundle&quot;) and upsell them to clients who may be on a basic plan but require extra features, without forcing them into a higher generalized tier.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-secondary">Standard & Custom Packages</h2>
        <button
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors bg-brand-600 text-white hover:bg-brand-700"
          onClick={onCreatePackage}
        >
          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Build Custom Package
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featurePackages.map((pkg) => (
          <div key={pkg.value} className="p-5 border border-line rounded-xl bg-white dark:bg-gray-900 h-full flex flex-col">
            <div className="mb-4">
              <h3 className="font-semibold text-secondary">{pkg.label}</h3>
              <p className="text-sm text-muted">{pkg.description}</p>
            </div>
            <div className="mb-4">
              <p className="text-2xl font-bold text-brand-600">{pkg.price_cents ? `₹${(pkg.price_cents / 100).toFixed(2)}` : '₹0.00'}</p>
              <p className="text-sm text-muted">Package Price</p>
            </div>
            <div className="mt-auto pt-4 border-t border-line">
              <p className="text-xs font-medium text-muted mb-2">Includes Features</p>
              <ul className="space-y-1 text-sm text-muted">
                {pkg.featureKeys.map((key: string) => (
                  <li key={key} className="flex items-center gap-2">
                    <svg className="size-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
                      <path d="M16 6l-8 8 4 4" />
                    </svg>
                    <span>{key}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// Main Admin Clients Page Component
// ============================================

export default function AdminClientsPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [tabIndex, setTabIndex] = useState(0);

  const [tenants, setTenants] = useState<TenantPublic[]>([]);
  const [plans, setPlans] = useState<PlanPublic[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionPublic[]>([]);
  const [customPackages, setCustomPackages] = useState<FeaturePackage[]>([]);

  // Dialogs
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [packageDialogOpen, setPackageDialogOpen] = useState(false);
  const [deleteTenantConfirmOpen, setDeleteTenantConfirmOpen] = useState(false);
  const [cancelSubConfirmOpen, setCancelSubConfirmOpen] = useState(false);

  // Client Form
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantDomain, setNewTenantDomain] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Plan Form
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('');
  const [newPlanBillingPeriod, setNewPlanBillingPeriod] = useState('monthly');
  const [newPlanDescription, setNewPlanDescription] = useState('');
  const [newPlanFeatures, setNewPlanFeatures] = useState<string[]>([]);

  // Package Form
  const [newCustomPackageName, setNewCustomPackageName] = useState('');
  const [newCustomPackagePrice, setNewCustomPackagePrice] = useState('');
  const [newCustomPackageFeatures, setNewCustomPackageFeatures] = useState<string[]>([]);

  // Assign Subscription State (future use - currently unused)
  // const [selectedTenantForSubscription, setSelectedTenantForSubscription] = useState<string | null>(null);
  // const [selectedPlanForSubscription, setSelectedPlanForSubscription] = useState<string>('');

  // Assign Package State (future use - currently unused)
  // const [selectedFeaturePackageByTenant, setSelectedFeaturePackageByTenant] = useState<Record<string, string[]>>({});

  const [tenantToDelete, setTenantToDelete] = useState<string | null>(null);
  const [subToCancel, setSubToCancel] = useState<string | null>(null);

  const featurePackages = useMemo(() => [...FEATURE_PACKAGES, ...customPackages], [customPackages]);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setStatusMessage(null);

    try {
      const [tenantsRes, plansRes, subsRes, packagesRes] = await Promise.all([
        fetch(`${API_BASE}/admin/tenants`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/plans`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/subscriptions`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/packages`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (!tenantsRes.ok || !plansRes.ok || !subsRes.ok || !packagesRes.ok) {
        throw new Error('Unable to load admin data');
      }

      const tenantsData = await tenantsRes.json();
      const plansData = await plansRes.json();
      const subsData = await subsRes.json();
      const packagesData = await packagesRes.json();

      setTenants(Array.isArray(tenantsData) ? tenantsData : []);
      setPlans(Array.isArray(plansData) ? plansData : []);
      setSubscriptions(Array.isArray(subsData) ? subsData : []);
      setCustomPackages(Array.isArray(packagesData) ? packagesData.map((pkg: { id: string; name: string; description?: string | null; feature_keys: string[]; price_cents: number }) => ({
        value: pkg.id,
        label: pkg.name,
        description: pkg.description || `Custom bundle with ${pkg.feature_keys.length} feature(s).`,
        featureKeys: pkg.feature_keys,
        price_cents: pkg.price_cents,
      })) : []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    loadData();
  }, [token, loadData]);

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 5000);
  }

  async function createTenant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/admin/tenants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newTenantName.trim(),
          domain: newTenantDomain.trim() || undefined,
          admin_name: adminName.trim(),
          admin_email: adminEmail.trim(),
          admin_password: adminPassword
        }),
      });
      if (!res.ok) throw new Error('Failed to create client');
      await loadData();

      setClientDialogOpen(false);
      setNewTenantName('');
      setNewTenantDomain('');
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      showSuccess('Client created successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  async function createPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);

    const priceCents = Math.round((Number(newPlanPrice) || 0) * 100);
    if (priceCents <= 0) {
      setError('Enter a valid plan price greater than 0.');
      return;
    }
    if (newPlanFeatures.length === 0) {
      setError('Select at least one feature for the plan.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newPlanName.trim(),
          price_cents: priceCents,
          billing_period: newPlanBillingPeriod,
          description: newPlanDescription.trim() || undefined,
          feature_keys: newPlanFeatures,
        }),
      });
      if (!res.ok) throw new Error('Failed to create plan');
      await loadData();

      setPlanDialogOpen(false);
      setNewPlanName('');
      setNewPlanPrice('');
      setNewPlanDescription('');
      setNewPlanFeatures([]);
      showSuccess('Plan created successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  const packageBuilderSuggestedPrice = newCustomPackageFeatures.reduce(
    (sum, featureKey) => sum + (MODULE_PRICE_MAP[featureKey] || 0),
    0,
  );

  const planSuggestedPrice = newPlanFeatures.reduce(
    (sum, featureKey) => sum + (MODULE_PRICE_MAP[featureKey] || 0),
    0,
  );

  async function createCustomPackage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);

    if (!newCustomPackageName.trim()) {
      setError('Provide a package name.');
      return;
    }
    if (newCustomPackageFeatures.length === 0) {
      setError('Select at least one feature for your custom package.');
      return;
    }
    const priceCents = Math.round((Number(newCustomPackagePrice) || 0) * 100);
    if (priceCents <= 0) {
      setError('Enter a valid custom package price greater than 0.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/packages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newCustomPackageName.trim(),
          description: `Custom bundle with ${newCustomPackageFeatures.length} feature(s).`,
          price_cents: priceCents,
          feature_keys: newCustomPackageFeatures,
        }),
      });
      if (!res.ok) throw new Error('Failed to create custom package');
      await loadData();

      setPackageDialogOpen(false);
      setNewCustomPackageName('');
      setNewCustomPackagePrice('');
      setNewCustomPackageFeatures([]);
      showSuccess('Custom package created successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  // Future: enable assign subscription/feature package functionality
  // async function assignSubscription(tenantId: string, planId: string) { ... }
  // async function assignFeaturePackage(tenantId: string) { ... }
  // const handleCancelSubscriptionClick = (subscriptionId: string) => { ... };

  const executeCancelSubscription = async () => {
    if (!token || !subToCancel) return;
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/admin/subscriptions/${subToCancel}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to cancel subscription');
      await loadData();
      setCancelSubConfirmOpen(false);
      setSubToCancel(null);
      showSuccess('Subscription cancelled successfully.');
    } catch (err) {
      setError(String(err));
    }
  };

  // Future: handle delete tenant click from directory tab
  // const handleDeleteTenantClick = (tenantId: string) => {
  //   setTenantToDelete(tenantId);
  //   setDeleteTenantConfirmOpen(true);
  // };

  const executeDeleteTenant = async () => {
    if (!token || !tenantToDelete) return;
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/admin/tenants/${tenantToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete client');
      await loadData();
      setDeleteTenantConfirmOpen(false);
      setTenantToDelete(null);
      showSuccess('Client deleted successfully.');
    } catch (err) {
      setError(String(err));
    }
  };

  if (loading && tenants.length === 0) {
    return (
      <div className="min-h-screen bg-canvas px-4 py-6">
        <Breadcrumbs />
        <div className="mx-auto max-w-7xl">
          <LoadingState label="Loading admin dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader title="Clients & subscriptions" description="A home for your client organizations, plans and feature packages." />

        {error && <TailAdminAlert variant="error" onClose={() => setError('')}>{error}</TailAdminAlert>}
        {statusMessage && <TailAdminAlert variant="success" onClose={() => setStatusMessage('')}>{statusMessage}</TailAdminAlert>}

        <TailAdminTabs
          tabs={[
            { label: 'Clients Directory', icon: 'directory' },
            { label: 'Subscription Plans', icon: 'payroll' },
            { label: 'Custom Packages', icon: 'package' },
          ]}
          activeTab={tabIndex}
          onChange={setTabIndex}
          variant="line"
        />

        <TailAdminTabPanels>
          <TailAdminTabPanel index={0} activeIndex={tabIndex}>
            <ClientDirectoryTab
              tenants={tenants}
              subscriptions={subscriptions}
              onCreateClient={() => setClientDialogOpen(true)}
            />
          </TailAdminTabPanel>

          <TailAdminTabPanel index={1} activeIndex={tabIndex}>
            <SubscriptionPlansTab
              plans={plans}
              onCreatePlan={() => setPlanDialogOpen(true)}
            />
          </TailAdminTabPanel>

          <TailAdminTabPanel index={2} activeIndex={tabIndex}>
            <CustomPackagesTab
              featurePackages={featurePackages}
              onCreatePackage={() => setPackageDialogOpen(true)}
            />
          </TailAdminTabPanel>
        </TailAdminTabPanels>

        {/* DIALOGS */}
        <TailAdminModal open={clientDialogOpen} onClose={() => setClientDialogOpen(false)} title="Create New Client" size="md" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setClientDialogOpen(false)}>Cancel</TailAdminButton>
            <TailAdminButton type="submit" form="create-client-form" disabled={!newTenantName.trim() || !adminName.trim() || !adminEmail.trim() || !adminPassword}>
              Create Client
            </TailAdminButton>
          </>
        }>
          <form id="create-client-form" onSubmit={createTenant} className="space-y-4">
            <TailAdminInput label="Client Company Name" required value={newTenantName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTenantName(e.target.value)} />
            <TailAdminInput label="Domain" value={newTenantDomain} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTenantDomain(e.target.value)} hint="e.g. acme.com (Optional)" />
            <div className="border-t border-line my-4 pt-4">
              <h4 className="font-medium text-secondary mb-3">Admin User Details</h4>
              <TailAdminInput label="Admin Name" required value={adminName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdminName(e.target.value)} />
              <TailAdminInput label="Admin Email" type="email" required value={adminEmail} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdminEmail(e.target.value)} />
              <TailAdminInput label="Admin Password" type="password" required value={adminPassword} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdminPassword(e.target.value)} />
            </div>
          </form>
        </TailAdminModal>

        <TailAdminModal open={planDialogOpen} onClose={() => setPlanDialogOpen(false)} title="Create New Plan" size="lg" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setPlanDialogOpen(false)}>Cancel</TailAdminButton>
            <TailAdminButton type="submit" form="create-plan-form" disabled={!newPlanName.trim() || !newPlanPrice || newPlanFeatures.length === 0}>
              Create Plan
            </TailAdminButton>
          </>
        }>
          <form id="create-plan-form" onSubmit={createPlan} className="space-y-4">
            <TailAdminInput label="Plan Name" required value={newPlanName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPlanName(e.target.value)} placeholder="e.g. Starter Monthly" />
            <TailAdminSelect
              label="Billing Period"
              required
              value={newPlanBillingPeriod}
              onChange={(value: string) => setNewPlanBillingPeriod(value)}
              options={BILLING_PERIOD_OPTIONS.map(opt => ({ value: opt.value, label: opt.label }))}
            />
            <div className="space-y-2">
              <label className="text-sm font-medium text-secondary">Base Plan Features</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {AVAILABLE_FEATURE_TYPES.map(feature => (
                  <label key={feature.value} className="flex cursor-pointer items-center gap-2 rounded border border-line p-2 text-sm">
                    <input
                      type="checkbox"
                      checked={newPlanFeatures.includes(feature.value)}
                      onChange={(e) => {
                        setNewPlanFeatures(prev => {
                          const next = e.target.checked ? [...prev, feature.value] : prev.filter(f => f !== feature.value);
                          const price = next.reduce((sum, key) => sum + (MODULE_PRICE_MAP[key] || 0), 0);
                          setNewPlanPrice((price / 100).toString());
                          return next;
                        });
                      }}
                    />
                    {feature.label}
                  </label>
                ))}
              </div>
            </div>
            <TailAdminInput
              label="Price (₹)"
              type="number"
              required
              value={newPlanPrice}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPlanPrice(e.target.value)}
              hint={`Suggested price based on features: ${formatMoney(planSuggestedPrice)}`}
            />
          </form>
        </TailAdminModal>

        <TailAdminModal open={packageDialogOpen} onClose={() => setPackageDialogOpen(false)} title="Build Custom Feature Package" size="lg" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setPackageDialogOpen(false)}>Cancel</TailAdminButton>
            <TailAdminButton type="submit" form="create-package-form" disabled={!newCustomPackageName.trim() || newCustomPackageFeatures.length === 0 || !newCustomPackagePrice}>
              Create Package
            </TailAdminButton>
          </>
        }>
          <form id="create-package-form" onSubmit={createCustomPackage} className="space-y-4">
            <TailAdminInput label="Package Name" required value={newCustomPackageName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCustomPackageName(e.target.value)} placeholder="e.g. HR Expansion Pack" />
            <div className="space-y-2">
              <label className="text-sm font-medium text-secondary">Select Included Features</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {AVAILABLE_FEATURE_TYPES.map(feature => (
                  <label key={feature.value} className="flex cursor-pointer items-center gap-2 rounded border border-line p-2 text-sm">
                    <input
                      type="checkbox"
                      checked={newCustomPackageFeatures.includes(feature.value)}
                      onChange={(e) => {
                        setNewCustomPackageFeatures(prev => {
                          const next = e.target.checked ? [...prev, feature.value] : prev.filter(f => f !== feature.value);
                          const price = next.reduce((sum, key) => sum + (MODULE_PRICE_MAP[key] || 0), 0);
                          setNewCustomPackagePrice((price / 100).toString());
                          return next;
                        });
                      }}
                    />
                    {feature.label}
                  </label>
                ))}
              </div>
            </div>
            <TailAdminInput
              label="Price (₹)"
              type="number"
              required
              value={newCustomPackagePrice}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewCustomPackagePrice(e.target.value)}
              hint={`Suggested price based on core modules: ${formatMoney(packageBuilderSuggestedPrice)}`}
            />
          </form>
        </TailAdminModal>

        <TailAdminModal open={deleteTenantConfirmOpen} onClose={() => setDeleteTenantConfirmOpen(false)} title="Delete Client" size="sm" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setDeleteTenantConfirmOpen(false)}>Cancel</TailAdminButton>
            <TailAdminButton color="error" variant="primary" onClick={executeDeleteTenant}>Delete Client</TailAdminButton>
          </>
        }>
          <p>Are you sure you want to delete this client? All associated data will be permanently removed. This action cannot be undone.</p>
        </TailAdminModal>

        <TailAdminModal open={cancelSubConfirmOpen} onClose={() => setCancelSubConfirmOpen(false)} title="Cancel Subscription" size="sm" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setCancelSubConfirmOpen(false)}>Back</TailAdminButton>
            <TailAdminButton color="error" variant="primary" onClick={executeCancelSubscription}>Confirm Cancel</TailAdminButton>
          </>
        }>
          <p>Are you sure you want to cancel this subscription? The client will lose access to all subscription features.</p>
        </TailAdminModal>
      </div>
    </div>
  );
}