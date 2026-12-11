'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminTabs,
  TailAdminTabPanels,
  TailAdminTabPanel,
  TailAdminAlert,
  TailAdminIcon,
  TailAdminBadge,
} from '@/components/tailadmin';

import type { PlanPublic, PlanPricingPublic } from '@/types/api.generated';

interface FeatureOption {
  key: string;
  name: string;
  description?: string;
  price_cents: number;
}

const API_BASE = getApiBaseUrl();

function formatMoney(cents: number | undefined) {
  if (cents == null) return '₹0.00';
  return `₹${(cents / 100).toFixed(2)}`;
}

const BILLING_PERIODS = [
  { value: 'monthly', label: 'Monthly', months: 1 },
  { value: '3-month', label: '3 Months', months: 3 },
  { value: '6-month', label: '6 Months', months: 6 },
  { value: 'yearly', label: 'Yearly', months: 12 },
];

const PLAN_TIERS = [
  { value: 'trail', label: 'Trail', color: 'gray' },
  { value: 'standard', label: 'Standard', color: 'blue' },
  { value: 'growth', label: 'Growth', color: 'green' },
  { value: 'enterprise', label: 'Enterprise', color: 'purple' },
];

const FEATURE_OPTIONS: FeatureOption[] = [
  { key: 'employee_module', name: 'Employee Management', description: 'Employee directory, org chart, and lifecycle actions', price_cents: 19900 },
  { key: 'document_module', name: 'Document Center', description: 'Document uploads, approvals, and secure storage', price_cents: 14900 },
  { key: 'attendance_module', name: 'Attendance Module', description: 'Timesheets, regularization, and attendance reports', price_cents: 29900 },
  { key: 'leave_module', name: 'Leave Management', description: 'Leave requests, balances, and holiday calendar', price_cents: 14900 },
  { key: 'payroll_module', name: 'Payroll Module', description: 'Payroll processing, salary slips, and financial reports', price_cents: 49900 },
  { key: 'performance_module', name: 'Performance & Training', description: 'Appraisals, goals, KPIs, and training management', price_cents: 29900 },
  { key: 'recruitment_module', name: 'Recruitment', description: 'Job postings, applications, and candidate tracking', price_cents: 24900 },
  { key: 'helpdesk_module', name: 'Helpdesk & Gate Pass', description: 'Support tickets, grievances, and gate pass management', price_cents: 15900 },
  { key: 'engagement_module', name: 'Employee Engagement', description: 'Surveys, feedback, announcements, and recognition', price_cents: 19900 },
  { key: 'lifecycle_module', name: 'Lifecycle Management', description: 'Onboarding, offboarding, and asset management', price_cents: 14900 },
  { key: 'analytics_module', name: 'Advanced Analytics', description: 'Custom reports, dashboards, and data exports', price_cents: 24900 },
  { key: 'api_access', name: 'API Access', description: 'REST API for integrations and custom development', price_cents: 29900 },
];

export default function AdminPlanPricingManagerPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [tabIndex, setTabIndex] = useState(0);

  const [plans, setPlans] = useState<PlanPublic[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPlanFeatures, setSelectedPlanFeatures] = useState<string[]>([]);

  // Plan Dialog States
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  const [planName, setPlanName] = useState('');
  const [planTier, setPlanTier] = useState('standard');
  const [planDescription, setPlanDescription] = useState('');
  const [planMaxEmployees, setPlanMaxEmployees] = useState('10');
  const [planBasePrice, setPlanBasePrice] = useState('');
  const [planFeatures, setPlanFeatures] = useState<string[]>([]);
  const [planPricing, setPlanPricing] = useState<Record<string, { price_cents: number; discount_percent: number; offer_label: string; is_active: boolean }>>({});

  // Pricing Dialog States
  const [pricingDialogOpen, setPricingDialogOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<{ planId: string; billingPeriod: string } | null>(null);
  const [pricingBillingPeriod, setPricingBillingPeriod] = useState('monthly');
  const [pricingPrice, setPricingPrice] = useState('');
  const [pricingDiscount, setPricingDiscount] = useState('0');
  const [pricingOfferLabel, setPricingOfferLabel] = useState('');
  const [pricingIsActive, setPricingIsActive] = useState(true);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setStatusMessage(null);

    try {
      const plansRes = await fetch(`${API_BASE}/admin/plans`, { headers: { Authorization: `Bearer ${token}` } });
      if (!plansRes.ok) throw new Error('Unable to load plans');
      const plansData = await plansRes.json();
      setPlans(Array.isArray(plansData) ? plansData : []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadPlanDetails = useCallback(async (planId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/admin/plans/${planId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Unable to load plan details');
      const plan = await res.json();
      setSelectedPlanFeatures(plan.features || []);
      // Initialize pricing form with existing data
      const pricingMap: Record<string, { price_cents: number; discount_percent: number; offer_label: string; is_active: boolean }> = {};
      plan.pricing?.forEach((p: PlanPricingPublic) => {
        pricingMap[p.billing_period] = {
          price_cents: p.price_cents,
          discount_percent: p.discount_percent,
          offer_label: p.offer_label || '',
          is_active: p.is_active,
        };
      });
      setPlanPricing(pricingMap);
    } catch (err) {
      setError(String(err));
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    loadData();
  }, [token, loadData]);

  useEffect(() => {
    if (!selectedPlanId) {
      setSelectedPlanFeatures([]);
      setPlanPricing({});
      return;
    }
    loadPlanDetails(selectedPlanId);
  }, [selectedPlanId, loadPlanDetails]);

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 5000);
  }

  function resetPlanForm() {
    setEditingPlanId(null);
    setPlanName('');
    setPlanTier('standard');
    setPlanDescription('');
    setPlanMaxEmployees('10');
    setPlanBasePrice('');
    setPlanFeatures([]);
    setPlanPricing({});
  }

  function openCreatePlanDialog() {
    resetPlanForm();
    setPlanDialogOpen(true);
  }

  function startEditPlan(plan: PlanPublic) {
    setEditingPlanId(plan.id);
    setPlanName(plan.name);
    setPlanTier(plan.plan_tier);
    setPlanDescription(plan.description || '');
    setPlanMaxEmployees(plan.max_employees.toString());
    setPlanBasePrice((plan.price_cents / 100).toFixed(2));
    setPlanFeatures(plan.features || []);
    const pricingMap: Record<string, { price_cents: number; discount_percent: number; offer_label: string; is_active: boolean }> = {};
    plan.pricing?.forEach((p: PlanPricingPublic) => {
      pricingMap[p.billing_period] = {
        price_cents: p.price_cents,
        discount_percent: p.discount_percent,
        offer_label: p.offer_label || '',
        is_active: p.is_active,
      };
    });
    setPlanPricing(pricingMap);
    setPlanDialogOpen(true);
  }

  async function submitPlan(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    if (!planName.trim()) {
      setError('Plan name is required.');
      return;
    }
    if (planFeatures.length === 0) {
      setError('Select at least one feature.');
      return;
    }
    setError(null);

    try {
      // Build pricing array
      const pricingArray = BILLING_PERIODS.map(period => ({
        billing_period: period.value,
        price_cents: planPricing[period.value]?.price_cents || Math.round((Number(planBasePrice) || 0) * 100),
        discount_percent: planPricing[period.value]?.discount_percent || 0,
        offer_label: planPricing[period.value]?.offer_label || '',
        is_active: planPricing[period.value]?.is_active ?? true,
      }));

      const payload = {
        name: planName.trim(),
        plan_tier: planTier,
        description: planDescription.trim() || undefined,
        max_employees: parseInt(planMaxEmployees || '10', 10),
        price_cents: Math.round((Number(planBasePrice) || 0) * 100),
        billing_period: 'monthly',
        feature_keys: planFeatures,
        pricing: pricingArray,
      };

      const url = editingPlanId ? `${API_BASE}/admin/plans/${editingPlanId}` : `${API_BASE}/admin/plans`;
      const method = editingPlanId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Failed to ${editingPlanId ? 'update' : 'create'} plan`);

      await loadData();
      setPlanDialogOpen(false);
      resetPlanForm();
      showSuccess(`Plan ${editingPlanId ? 'updated' : 'created'} successfully.`);
    } catch (err) {
      setError(String(err));
    }
  }

  async function savePlanFeatureBundle() {
    if (!token || !selectedPlanId) return;
    if (selectedPlanFeatures.length === 0) {
      setError('Select at least one feature for the plan bundle.');
      return;
    }
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/admin/plans/${selectedPlanId}/features/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ feature_keys: selectedPlanFeatures }),
      });
      if (!res.ok) throw new Error('Failed to save plan feature bundle');
      await loadPlanDetails(selectedPlanId);
      showSuccess('Plan feature bundle saved successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  async function deletePlan(planId: string) {
    if (!token) return;
    if (!confirm('Delete this plan? This cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE}/admin/plans/${planId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete plan');
      await loadData();
      showSuccess('Plan deleted successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  // Pricing dialog functions
  function openPricingDialog(planId: string, billingPeriod: string) {
    const plan = plans.find(p => p.id === planId);
    const pricing = plan?.pricing?.find(p => p.billing_period === billingPeriod);
    setEditingPricing({ planId, billingPeriod });
    setPricingBillingPeriod(billingPeriod);
    setPricingPrice(pricing ? (pricing.price_cents / 100).toFixed(2) : '');
    setPricingDiscount(pricing ? pricing.discount_percent.toString() : '0');
    setPricingOfferLabel(pricing?.offer_label || '');
    setPricingIsActive(pricing?.is_active ?? true);
    setPricingDialogOpen(true);
  }

  function closePricingDialog() {
    setPricingDialogOpen(false);
    setEditingPricing(null);
  }

  async function submitPricing(event: React.FormEvent) {
    event.preventDefault();
    if (!token || !editingPricing) return;
    setError(null);

    try {
      const payload = {
        billing_period: pricingBillingPeriod,
        price_cents: Math.round((Number(pricingPrice) || 0) * 100),
        discount_percent: parseFloat(pricingDiscount || '0'),
        offer_label: pricingOfferLabel || undefined,
        is_active: pricingIsActive,
      };

      const res = await fetch(`${API_BASE}/admin/plans/${editingPricing.planId}/pricing/${editingPricing.billingPeriod}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update pricing');

      await loadData();
      if (editingPricing.planId === selectedPlanId) {
        await loadPlanDetails(selectedPlanId);
      }
      closePricingDialog();
      showSuccess('Pricing updated successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  async function createPricingForPeriod(planId: string, billingPeriod: string) {
    if (!token) return;
    try {
      const basePrice = Math.round((Number(planBasePrice) || 0) * 100);
      const period = BILLING_PERIODS.find(p => p.value === billingPeriod);
      const discount = period?.months === 1 ? 0 : period?.months === 3 ? 10 : period?.months === 6 ? 15 : 20;
      const priceCents = Math.round(basePrice * period!.months * (100 - discount) / 100);
      
      const res = await fetch(`${API_BASE}/admin/plans/${planId}/pricing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          billing_period: billingPeriod,
          price_cents: priceCents,
          discount_percent: discount,
          offer_label: discount > 0 ? `Save ${discount}%` : '',
          is_active: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to create pricing');
      await loadData();
      if (planId === selectedPlanId) {
        await loadPlanDetails(selectedPlanId);
      }
      showSuccess('Pricing created successfully.');
    } catch (err) {
      setError(String(err));
    }
  }

  const getTierColor = (tier: string) => {
    const t = PLAN_TIERS.find(t => t.value === tier);
    return t?.color || 'gray';
  };

  const getTierBadge = (tier: string) => {
    const colors: Record<string, string> = {
      trail: 'gray',
      standard: 'blue',
      growth: 'green',
      enterprise: 'purple',
    };
    return colors[tier] || 'gray';
  };

  if (loading && plans.length === 0) {
    return (
      <div className="min-h-screen bg-canvas px-4 py-6">
        <Breadcrumbs />
        <div className="mx-auto max-w-7xl">
          <LoadingState label="Loading plan & pricing manager..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader 
          title="Plan & Pricing Manager" 
          description="Manage subscription plan tiers, features, and pricing with multi-period discounts." 
        />

        {error && <TailAdminAlert variant="error" onClose={() => setError('')}>{error}</TailAdminAlert>}
        {statusMessage && <TailAdminAlert variant="success" onClose={() => setStatusMessage('')}>{statusMessage}</TailAdminAlert>}

        <TailAdminTabs
          tabs={[
            { label: 'Plan Tiers', icon: 'package' },
            { label: 'Plan Features', icon: 'check-circle' },
            { label: 'Pricing Matrix', icon: 'currency-rupee' },
          ]}
          activeTab={tabIndex}
          onChange={setTabIndex}
          variant="line"
        />

        <TailAdminTabPanels>
          {/* TAB 0: PLAN TIERS */}
          <TailAdminTabPanel index={0} activeIndex={tabIndex}>
            <TailAdminCard className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-lg font-semibold text-secondary">Subscription Plan Tiers</h2>
                <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={openCreatePlanDialog}>
                  Create Plan Tier
                </TailAdminButton>
              </div>

              {plans.length === 0 ? (
                <EmptyState title="No plan tiers found" description="Create your first plan tier to get started." />
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {plans.map((plan) => (
                    <TailAdminCard key={plan.id} className="p-5 h-full flex flex-col border-l-4" style={{ borderColor: `var(--color-${getTierBadge(plan.plan_tier)}-500)` }}>
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-secondary">{plan.name}</h3>
                          <TailAdminBadge color={getTierBadge(plan.plan_tier) as any} className="mt-1">{PLAN_TIERS.find(t => t.value === plan.plan_tier)?.label || plan.plan_tier}</TailAdminBadge>
                        </div>
                        <div className="flex gap-1">
                          <TailAdminButton variant="ghost" size="sm" onClick={() => startEditPlan(plan)}><TailAdminIcon name="check" className="size-4" /></TailAdminButton>
                          <TailAdminButton variant="ghost" size="sm" color="error" onClick={() => deletePlan(plan.id)}><TailAdminIcon name="x" className="size-4" /></TailAdminButton>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted mb-3 line-clamp-2">{plan.description || 'No description'}</p>
                      
                      <div className="mb-3">
                        <p className="text-2xl font-bold text-brand-600">{formatMoney(plan.price_cents)}</p>
                        <p className="text-sm text-muted">Base Monthly Price</p>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-xs font-medium text-muted">Max Employees: <span className="text-secondary">{plan.max_employees}</span></p>
                      </div>
                      
                      <div className="mt-auto pt-3 border-t border-line">
                        <p className="text-xs font-medium text-muted mb-2">Included Features ({plan.features?.length || 0})</p>
                        <div className="flex flex-wrap gap-1">
                          {plan.features?.slice(0, 5).map((key) => (
                            <TailAdminBadge key={key} variant="light" size="sm" color="primary">{key}</TailAdminBadge>
                          ))}
                          {(plan.features?.length || 0) > 5 && (
                            <TailAdminBadge variant="light" size="sm" color="primary">+{plan.features!.length - 5} more</TailAdminBadge>
                          )}
                        </div>
                      </div>
                    </TailAdminCard>
                  ))}
                </div>
              )}
            </TailAdminCard>
          </TailAdminTabPanel>

          {/* TAB 1: PLAN FEATURES */}
          <TailAdminTabPanel index={1} activeIndex={tabIndex}>
            <TailAdminCard className="p-5">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-secondary">Plan Feature Bundles</h2>
                <p className="text-sm text-muted mt-1">Select a plan tier and configure which feature modules are included.</p>
              </div>

              <TailAdminSelect
                label="Select Plan Tier"
                value={selectedPlanId}
                onChange={(value: string) => setSelectedPlanId(value)}
                options={plans.map((plan) => ({ value: plan.id, label: `${plan.name} (${plan.plan_tier}) — ${formatMoney(plan.price_cents)}/mo` }))}
                placeholder="Choose a plan tier..."
              />

              {selectedPlanId ? (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-line">
                  <h3 className="text-sm font-medium text-secondary mb-3">Included Features</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURE_OPTIONS.map((feature) => (
                      <label key={feature.key} className="flex cursor-pointer items-start gap-3 rounded border border-line p-3 text-sm hover:border-brand-300 transition-colors">
                        <input
                          type="checkbox"
                          checked={selectedPlanFeatures.includes(feature.key)}
                          onChange={(e) => {
                            setSelectedPlanFeatures(prev => {
                              return e.target.checked
                                ? [...prev, feature.key]
                                : prev.filter(key => key !== feature.key);
                            });
                          }}
                          className="size-4 mt-0.5"
                        />
                        <div>
                          <p className="font-medium text-secondary">{feature.name}</p>
                          <p className="text-xs text-muted mt-0.5">{feature.description}</p>
                          <p className="text-xs text-brand-600 mt-1">{formatMoney(feature.price_cents)} standalone value</p>
                        </div>
                      </label>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <TailAdminButton color="success" onClick={savePlanFeatureBundle}>
                      Save Feature Bundle
                    </TailAdminButton>
                  </div>
                </div>
              ) : (
                <TailAdminAlert variant="info">Select a plan tier from the dropdown above to manage its included features.</TailAdminAlert>
              )}
            </TailAdminCard>
          </TailAdminTabPanel>

          {/* TAB 2: PRICING MATRIX */}
          <TailAdminTabPanel index={2} activeIndex={tabIndex}>
            <TailAdminCard className="p-5">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-secondary">Pricing Matrix</h2>
                <p className="text-sm text-muted mt-1">Configure pricing for each plan tier across different billing periods with automatic discount calculation.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs font-medium text-muted uppercase tracking-wider border-b border-line">
                      <th className="pb-3 px-4">Plan Tier</th>
                      {BILLING_PERIODS.map((period) => (
                        <th key={period.value} className="pb-3 px-4 text-center">
                          {period.label}
                          {period.months > 1 && <span className="block text-green-600 font-normal">({period.months === 3 ? '10%' : period.months === 6 ? '15%' : '20%'} off)</span>}
                        </th>
                      ))}
                      <th className="pb-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {plans.map((plan) => (
                      <tr key={plan.id} className="hover:bg-gray-50">
                        <td className="py-4 px-4 font-medium text-secondary whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <TailAdminBadge color={getTierBadge(plan.plan_tier) as any}>{plan.name}</TailAdminBadge>
                            <span className="text-xs text-muted">{formatMoney(plan.price_cents)}/mo base</span>
                          </div>
                        </td>
                        {BILLING_PERIODS.map((period) => {
                          const pricing = plan.pricing?.find(p => p.billing_period === period.value);
                          const hasPricing = !!pricing;
                          const effectivePrice = pricing?.price_cents || (plan.price_cents * period.months);
                          const discount = pricing?.discount_percent || (period.months > 1 ? (period.months === 3 ? 10 : period.months === 6 ? 15 : 20) : 0);
                          
                          return (
                            <td key={period.value} className="py-4 px-4 text-center">
                              {hasPricing ? (
                                <div>
                                  <p className="font-semibold text-secondary">{formatMoney(effectivePrice)}</p>
                                  {discount > 0 && (
                                    <p className="text-xs text-green-600">{discount}% off</p>
                                  )}
                                  {pricing?.offer_label && (
                                    <TailAdminBadge variant="light" size="sm" color="primary" className="mt-1">{pricing.offer_label}</TailAdminBadge>
                                  )}
                                  {!pricing?.is_active && (
                                    <TailAdminBadge variant="light" size="sm" color="light" className="mt-1">Inactive</TailAdminBadge>
                                  )}
                                </div>
                              ) : (
                                <TailAdminButton 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full"
                                  onClick={() => createPricingForPeriod(plan.id, period.value)}
                                >
                                  Add Pricing
                                </TailAdminButton>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-4 px-4">
                          <div className="flex gap-1 justify-center">
                            {BILLING_PERIODS.map((period) => {
                              const pricing = plan.pricing?.find(p => p.billing_period === period.value);
                              if (!pricing) return null;
                              return (
                                <TailAdminButton 
                                  key={period.value}
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => openPricingDialog(plan.id, period.value)}
                                  title={`Edit ${period.label} pricing`}
                                >
                                  <TailAdminIcon name="check" className="size-3" />
                                </TailAdminButton>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {plans.length === 0 && (
                <EmptyState title="No plan tiers found" description="Create plan tiers first to configure their pricing matrix." />
              )}
            </TailAdminCard>
          </TailAdminTabPanel>
        </TailAdminTabPanels>

        {/* PLAN DIALOG */}
        <TailAdminModal open={planDialogOpen} onClose={() => setPlanDialogOpen(false)} title={editingPlanId ? 'Edit Plan Tier' : 'Create Plan Tier'} size="lg" footer={
          <>
            <TailAdminButton variant="outline" onClick={() => setPlanDialogOpen(false)}>Cancel</TailAdminButton>
            <TailAdminButton type="submit" form="plan-form" disabled={!planName.trim() || planFeatures.length === 0}>
              {editingPlanId ? 'Save Changes' : 'Create Plan Tier'}
            </TailAdminButton>
          </>
        }>
          <form id="plan-form" onSubmit={submitPlan} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput label="Plan Name" required value={planName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlanName(e.target.value)} placeholder="e.g. Standard" />
              <TailAdminSelect
                label="Plan Tier"
                value={planTier}
                onChange={(value: string) => setPlanTier(value)}
                options={PLAN_TIERS.map(t => ({ value: t.value, label: t.label }))}
                placeholder="Select tier..."
              />
            </div>

            <TailAdminInput label="Description" value={planDescription} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlanDescription(e.target.value)} placeholder="Brief description of this plan tier" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput
                label="Max Employees"
                type="number"
                required
                value={planMaxEmployees}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlanMaxEmployees(e.target.value)}
              />
              <TailAdminInput
                label="Base Monthly Price (₹)"
                type="number"
                step="0.01"
                required
                value={planBasePrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlanBasePrice(e.target.value)}
                hint="Used as base for calculating multi-period pricing"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-secondary">Included Features</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURE_OPTIONS.map(feature => (
                  <label key={feature.key} className="flex cursor-pointer items-start gap-2 rounded border border-line p-3 text-sm hover:border-brand-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={planFeatures.includes(feature.key)}
                      onChange={(e) => {
                        setPlanFeatures(prev => {
                          return e.target.checked
                            ? [...prev, feature.key]
                            : prev.filter(f => f !== feature.key);
                        });
                      }}
                      className="size-4 mt-0.5"
                    />
                    <div>
                      <p className="font-medium text-secondary">{feature.name}</p>
                      <p className="text-xs text-muted mt-0.5">{feature.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-line">
              <label className="text-sm font-medium text-secondary">Multi-Period Pricing (Auto-calculated from base price)</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                {BILLING_PERIODS.map((period) => {
                  const basePrice = Number(planBasePrice) || 0;
                  const discount = period.months === 1 ? 0 : period.months === 3 ? 10 : period.months === 6 ? 15 : 20;
                  const periodPrice = Math.round(basePrice * period.months * (100 - discount) / 100);
                  const savings = basePrice * period.months - periodPrice;
                  return (
                    <div key={period.value} className="p-3 bg-gray-50 rounded-lg border border-line">
                      <p className="font-medium text-secondary">{period.label}</p>
                      <p className="text-lg font-bold text-brand-600">{formatMoney(periodPrice * 100)}</p>
                      <p className="text-xs text-muted">({discount}% off monthly)</p>
                      {savings > 0 && <p className="text-xs text-green-600">Save {formatMoney(savings * 100)}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </form>
        </TailAdminModal>

        {/* PRICING DIALOG */}
        <TailAdminModal open={pricingDialogOpen} onClose={closePricingDialog} title="Edit Period Pricing" size="md" footer={
          <>
            <TailAdminButton variant="outline" onClick={closePricingDialog}>Cancel</TailAdminButton>
            <TailAdminButton type="submit" form="pricing-form" disabled={!pricingPrice}>
              Save Pricing
            </TailAdminButton>
          </>
        }>
          <form id="pricing-form" onSubmit={submitPricing} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminSelect
                label="Billing Period"
                value={pricingBillingPeriod}
                onChange={(value: string) => setPricingBillingPeriod(value)}
                options={BILLING_PERIODS.map(p => ({ value: p.value, label: p.label }))}
                disabled
              />
              <TailAdminInput
                label="Price (₹)"
                type="number"
                step="0.01"
                required
                value={pricingPrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPricingPrice(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput
                label="Discount (%)"
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={pricingDiscount}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPricingDiscount(e.target.value)}
              />
              <TailAdminInput
                label="Offer Label"
                value={pricingOfferLabel}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPricingOfferLabel(e.target.value)}
                placeholder="e.g. Best Value, Save 20%"
              />
            </div>

            <TailAdminSelect
              label="Status"
              value={pricingIsActive ? 'true' : 'false'}
              onChange={(value: string) => setPricingIsActive(value === 'true')}
              options={[{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]}
            />
          </form>
        </TailAdminModal>
    </div>
  </div>
  );
}