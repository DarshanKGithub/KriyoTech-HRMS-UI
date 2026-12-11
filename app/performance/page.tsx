'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { useEmployeeId } from '@/components/auth/useEmployeeId';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminTabs,
  TailAdminTabPanel,
  TailAdminModal,
  TailAdminIcon,
  TailAdminInput,
  TailAdminAlert,
  LinearProgress,
  type TailAdminIconName,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

// Type definitions matching the backend API
type GoalPublic = {
  id: string;
  title: string;
  description?: string;
  target_value: number;
  achieved_value: number;
  achievement_percentage: number;
  status: string;
  start_date: string;
  end_date: string;
};

type KPIPublic = {
  id: string;
  title: string;
  description?: string;
  target_value: number;
  achieved_value: number;
  weightage: number;
  status: string;
};

type PerformanceAppraisalPublic = {
  id: string;
  review_period: string;
  status: string;
  rating?: number;
  comments?: string;
};

type PerformanceScore = {
  score: number;
  kpi_count: number;
  total_goals: number;
  completed_goals: number;
  total_kpis: number;
  active_kpis: number;
};

export default function PerformancePage() {
  const { token, user, status } = useAuth();
  const employeeId = useEmployeeId();
  const { hasPermission } = usePermissions();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [performanceScore, setPerformanceScore] = useState<PerformanceScore | null>(null);
  const [goals, setGoals] = useState<GoalPublic[]>([]);
  const [kpis, setKpis] = useState<KPIPublic[]>([]);
  const [appraisals, setAppraisals] = useState<PerformanceAppraisalPublic[]>([]);
  const [openGoalDialog, setOpenGoalDialog] = useState(false);
  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    target_value: 0,
    start_date: '',
    end_date: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canManagePerformance = hasPermission('manage_performance');

  useEffect(() => {
    if (status === 'ready' && !user) {
      router.push('/login');
      return;
    }
    if (token && user) {
      fetchData();
    }
  }, [status, token, user, router]);

  async function fetchData() {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };

      const [scoreRes, goalsRes, kpisRes, appraisalsRes] = await Promise.all([
        fetch(`${API_BASE}/performance/performance-score/${employeeId}`, { headers }),
        fetch(`${API_BASE}/performance/goals/employee/${employeeId}`, { headers }),
        fetch(`${API_BASE}/performance/kpis/employee/${employeeId}`, { headers }),
        fetch(`${API_BASE}/performance/appraisals/employee/${employeeId}`, { headers }),
      ]);

      if (scoreRes.ok) setPerformanceScore(await scoreRes.json());
      if (goalsRes.ok) setGoals(await goalsRes.json());
      if (kpisRes.ok) setKpis(await kpisRes.json());
      if (appraisalsRes.ok) setAppraisals(await appraisalsRes.json());
    } catch (e: unknown) {
      setError('Failed to load performance data');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function createGoal() {
    if (!goalForm.title || !goalForm.target_value || !goalForm.start_date || !goalForm.end_date) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/performance/goals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...goalForm,
          employee_id: employeeId,
          target_value: Number(goalForm.target_value),
          status: 'Active',
        }),
      });

      if (res.ok) {
        setMessage('Goal created successfully');
        setOpenGoalDialog(false);
        setGoalForm({ title: '', description: '', target_value: 0, start_date: '', end_date: '' });
        fetchData();
      } else {
        setError('Failed to create goal');
      }
    } catch {
      setError('Network error');
    }
  }

  const activeGoals = goals.filter(g => g.status === 'Active');
  const activeKpis = kpis.filter(k => k.status === 'Active');
  const completedGoals = goals.filter(g => g.status === 'Completed');
  const recentAppraisals = appraisals.slice(0, 3);

  const tabs = [
    { label: 'Active Goals', icon: 'target' },
    { label: 'KPI Tracking', icon: 'trending-up' },
    { label: 'Appraisals', icon: 'assignment' },
  ] as const satisfies readonly { label: string; icon: TailAdminIconName }[];

  const getStatusColor = (status: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'approved':
        return 'success';
      case 'pending':
      case 'in_progress':
        return 'warning';
      case 'rejected':
      case 'cancelled':
        return 'error';
      default:
        return 'light';
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <LoadingState label="Loading performance dashboard" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <LoadingState key={i} label="Loading metric card" />
            ))}
          </div>
          <LoadingState label="Loading tabs content" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="Growth & performance"
          description="Turn goals into progress. Review performance and support your team's development."
          action={canManagePerformance && (
            <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenGoalDialog(true)}>
              Set goal
            </TailAdminButton>
          )}
        />

        {error && <TailAdminAlert variant="error" onClose={() => setError('')} className="mb-4">{error}</TailAdminAlert>}
        {message && <TailAdminAlert variant="success" onClose={() => setMessage('')} className="mb-4">{message}</TailAdminAlert>}

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <TailAdminCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">Performance Score</p>
                <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">
                  {performanceScore?.score?.toFixed(1) || '0'}%
                </p>
                <LinearProgress
                  value={performanceScore?.score || 0}
                  className="mt-3"
                  size="sm"
                  color="primary"
                />
                <p className="mt-2 text-xs text-muted">
                  Based on {performanceScore?.kpi_count || 0} KPIs
                </p>
              </div>
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <TailAdminIcon name="trending-up" className="size-5" />
              </span>
            </div>
          </TailAdminCard>

          <TailAdminCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">Active Goals</p>
                <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">
                  {activeGoals.length}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {completedGoals.length} completed this period
                </p>
              </div>
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
                <TailAdminIcon name="target" className="size-5" />
              </span>
            </div>
          </TailAdminCard>

          <TailAdminCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">Active KPIs</p>
                <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">
                  {activeKpis.length}
                </p>
                <p className="mt-2 text-xs text-muted">Being tracked</p>
              </div>
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                <TailAdminIcon name="trending-up" className="size-5" />
              </span>
            </div>
          </TailAdminCard>

          <TailAdminCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted">Appraisals</p>
                <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">
                  {appraisals.length}
                </p>
                <p className="mt-2 text-xs text-muted">Total appraisals on record</p>
              </div>
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info/10 text-info">
                <TailAdminIcon name="assignment" className="size-5" />
              </span>
            </div>
          </TailAdminCard>
        </div>

        {/* Tabs */}
        <TailAdminTabs
          tabs={tabs.map(t => ({ label: t.label, icon: <TailAdminIcon name={t.icon} className="size-4" /> }))}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="line"
          ariaLabel="Performance tabs"
        />

        {/* Goals Tab */}
        <TailAdminTabPanel value={activeTab} index={0}>
          <TailAdminCard className="p-5">
            {activeGoals.length === 0 ? (
              <EmptyState
                title="No active goals"
                description="Create a goal to start tracking your progress."
                action={canManagePerformance && (
                  <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenGoalDialog(true)}>
                    Set goal
                  </TailAdminButton>
                )}
              />
            ) : (
              <div className="space-y-4">
                {activeGoals.map((goal) => (
                  <TailAdminCard key={goal.id} className="p-5 border border-line">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-semibold text-secondary">{goal.title}</h3>
                        {goal.description && (
                          <p className="mt-1 text-sm text-muted">{goal.description}</p>
                        )}
                      </div>
                      <TailAdminBadge color={getStatusColor(goal.status)} variant="light">
                        {goal.status}
                      </TailAdminBadge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted">
                      <span><strong>Target:</strong> {goal.target_value}</span>
                      <span><strong>Achieved:</strong> {goal.achieved_value || 0}</span>
                      <span><strong>Progress:</strong> {goal.achievement_percentage?.toFixed(1)}%</span>
                    </div>
                    <LinearProgress
                      value={goal.achievement_percentage || 0}
                      size="md"
                      color={goal.achievement_percentage >= 100 ? 'success' : 'primary'}
                    />
                  </TailAdminCard>
                ))}
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* KPI Tracking Tab */}
        <TailAdminTabPanel value={activeTab} index={1}>
          <TailAdminCard className="p-5">
            {activeKpis.length === 0 ? (
              <EmptyState
                title="No active KPIs"
                description="KPIs will appear here once they are assigned."
              />
            ) : (
              <div className="space-y-4">
                {activeKpis.map((kpi) => {
                  const achievement = kpi.target_value > 0 ? ((kpi.achieved_value || 0) / kpi.target_value) * 100 : 0;
                  return (
                    <TailAdminCard key={kpi.id} className="p-5 border border-line">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg font-semibold text-secondary">{kpi.title}</h3>
                          {kpi.description && (
                            <p className="mt-1 text-sm text-muted">{kpi.description}</p>
                          )}
                        </div>
                        <TailAdminBadge variant="light" color="primary">
                          {kpi.weightage}% weight
                        </TailAdminBadge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted">
                        <span><strong>Target:</strong> {kpi.target_value}</span>
                        <span><strong>Achieved:</strong> {kpi.achieved_value || 0}</span>
                        <span><strong>Progress:</strong> {achievement.toFixed(1)}%</span>
                      </div>
                      <LinearProgress
                        value={Math.min(achievement, 100)}
                        size="md"
                        color={achievement >= 100 ? 'success' : 'primary'}
                      />
                    </TailAdminCard>
                  );
                })}
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Appraisals Tab */}
        <TailAdminTabPanel value={activeTab} index={2}>
          <TailAdminCard className="p-5">
            {recentAppraisals.length === 0 ? (
              <EmptyState
                title="No performance appraisals"
                description="Your performance appraisals will appear here once completed."
              />
            ) : (
              <div className="space-y-4">
                {recentAppraisals.map((appraisal) => (
                  <TailAdminCard key={appraisal.id} className="p-5 border border-line">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-secondary">{appraisal.review_period}</h3>
                        <TailAdminBadge color={getStatusColor(appraisal.status)} variant="light">
                          {appraisal.status}
                        </TailAdminBadge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted">
                        {appraisal.rating && (
                          <span><strong>Rating:</strong> {appraisal.rating}/5.0</span>
                        )}
                      </div>
                    </div>
                    {appraisal.comments && (
                      <div className="mt-3 pt-3 border-t border-line">
                        <p className="text-sm text-muted">{appraisal.comments}</p>
                      </div>
                    )}
                  </TailAdminCard>
                ))}
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Create Goal Dialog */}
        <TailAdminModal
          open={openGoalDialog}
          onClose={() => setOpenGoalDialog(false)}
          title="Set New Goal"
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenGoalDialog(false)}>
                Cancel
              </TailAdminButton>
              <TailAdminButton onClick={createGoal} disabled={!goalForm.title || !goalForm.target_value || !goalForm.start_date || !goalForm.end_date}>
                Create Goal
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <TailAdminInput
              label="Goal Title"
              placeholder="e.g., Increase sales by 20%"
              value={goalForm.title}
              onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
              required
            />
            <div className="w-full">
              <label htmlFor="goal-description" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>
              <div className="relative">
                <textarea
                  id="goal-description"
                  placeholder="Add details about this goal"
                  value={goalForm.description}
                  onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })}
                  rows={3}
                  className="h-24 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
            </div>
            <TailAdminInput
              label="Target Value"
              type="number"
              placeholder="e.g., 100"
              value={goalForm.target_value}
              onChange={(e) => setGoalForm({ ...goalForm, target_value: Number(e.target.value) })}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput
                label="Start Date"
                type="date"
                value={goalForm.start_date}
                onChange={(e) => setGoalForm({ ...goalForm, start_date: e.target.value })}
                required
              />
              <TailAdminInput
                label="End Date"
                type="date"
                value={goalForm.end_date}
                onChange={(e) => setGoalForm({ ...goalForm, end_date: e.target.value })}
                required
              />
            </div>
          </div>
        </TailAdminModal>
      </div>
    </div>
  );
}