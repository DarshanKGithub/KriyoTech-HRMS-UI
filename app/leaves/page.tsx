'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { StatusChip } from '@/components/common/StatusChip';
import dayjs from 'dayjs';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/components/auth/AuthContext';
import { useEmployeeId } from '@/components/auth/useEmployeeId';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter, useSearchParams } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { apiFetch, buildApiUrl, getApiBaseUrl, isNetworkFetchError } from '@/lib/apiBase';
import { useToast } from '@/components/providers/ToastProvider';
import { getErrorMessage } from '@/lib/api';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminTabs,
  TailAdminTabPanel,
  TailAdminAvatar,
  TailAdminTooltip,
  TailAdminIcon,
  TailAdminAlert,
  LinearProgress,
} from '@/components/tailadmin';

const leaveRequestSchema = z.object({
  leave_type_id: z.string().min(1, 'Please select a leave type.'),
  start_date: z.string().min(1, 'Please provide a valid start date.'),
  end_date: z.string().min(1, 'Please provide a valid end date.'),
  session_from: z.string(),
  session_to: z.string(),
  reason: z.string().optional(),
  contact_details: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.start_date && data.end_date) {
    const start = new Date(data.start_date);
    const end = new Date(data.end_date);
    if (end < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date cannot be before start date.',
        path: ['end_date']
      });
    } else if (data.start_date === data.end_date && data.session_from === 'Session 2' && data.session_to === 'Session 1') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'For same-day leave, session range is invalid.',
        path: ['session_to']
      });
    }
  }
});

type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>;

type LeaveBalance = {
  id: string;
  employee_id: string;
  employee_name?: string;
  leave_type_id: string;
  leave_type_name?: string;
  year: number;
  granted_days: number;
  balance_days: number;
  created_at: string;
  updated_at: string;
};

type CCOption = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type CCOptionsPublic = {
  manager: CCOption | null;
  hr: CCOption[];
  ceo: CCOption[];
};

type LeaveHistoryItem = {
  id: string;
  action: string;
  actor_name?: string;
  created_at: string;
};

type LeaveRequest = {
  id: string;
  employee_id: string;
  employee_name?: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  reason?: string;
  status: string;
};

type LeaveType = {
  id: string;
  name: string;
  description?: string;
  default_days_per_year: number;
};

const SESSION_OPTIONS = ['Session 1', 'Session 2'] as const;
const STATUS_OPTIONS = ['pending', 'pending_manager', 'pending_hr', 'approved', 'rejected'] as const;

export default function LeavesPage() {
  const auth = useAuth();
  const employeeId = useEmployeeId();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [balancesWithDetails, setBalancesWithDetails] = useState<LeaveBalance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [ccEmails, setCcEmails] = useState<string[]>([]);
  const [ccInput, setCcInput] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [pendingSearch, setPendingSearch] = useState('');
  const [pendingTypeFilter, setPendingTypeFilter] = useState<string>('all');
  const [selectedPendingRequestIds, setSelectedPendingRequestIds] = useState<string[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [apiUnreachable, setApiUnreachable] = useState<string | null>(null);
  const [ccOptions, setCcOptions] = useState<CCOptionsPublic | null>(null);
  const [historyDialogRequest, setHistoryDialogRequest] = useState<LeaveRequest | null>(null);
  const [historyItems, setHistoryItems] = useState<LeaveHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const { control, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    mode: 'onChange',
    defaultValues: {
      leave_type_id: '',
      start_date: '',
      end_date: '',
      session_from: 'Session 1',
      session_to: 'Session 2',
      reason: '',
      contact_details: '',
    }
  });

  const formLeaveTypeId = watch('leave_type_id');
  const formStartDate = watch('start_date');
  const formEndDate = watch('end_date');
  const selectAllRef = useRef<HTMLInputElement>(null);

  const canRequestLeave = hasPermission('request_leave');
  const canApproveLeave = hasPermission('approve_leave');
  const leaveTypeNameById = useMemo(
    () => new Map(leaveTypes.map((type) => [type.id, type.name])),
    [leaveTypes]
  );
  const leaveTypeIdByName = useMemo(
    () => new Map(leaveTypes.map((type) => [type.name.toLowerCase(), type.id])),
    [leaveTypes]
  );

  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) {
      router.push('/login');
    } else if (auth.status === 'ready' && auth.token) {
      fetchLeaveTypes();
      fetchBalances();
      fetchBalancesWithDetails();
      fetchRequests();
      fetchCcOptions();
    }
  }, [auth.status, auth.token, router, canApproveLeave]);

  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab === 'apply') {
      setTabValue(0);
    } else if (tab === 'pending') {
      setTabValue(1);
    } else if (tab === 'history') {
      setTabValue(2);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!balancesWithDetails.length) {
      return;
    }

    const availableYears = [...new Set(balancesWithDetails.map((balance) => balance.year))].sort((a, b) => b - a);
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [balancesWithDetails, selectedYear]);

  async function fetchLeaveTypes() {
    if (!auth.token) return;
    try {
      const res = await apiFetch(buildApiUrl('/leave/types'), {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setApiUnreachable(null);
      if (res.ok) {
        const data = await res.json();
        setLeaveTypes(data || []);
      } else if (res.status !== 401) {
        console.error('Error fetching leave types:', res.status, res.statusText);
      }
    } catch (err) {
      console.error('Error fetching leave types:', err);
      if (isNetworkFetchError(err)) {
        setApiUnreachable(err instanceof Error ? err.message : `Cannot reach API at ${getApiBaseUrl()}`);
      }
    }
  }

  async function fetchCcOptions() {
    if (!auth.token) return;
    try {
      const res = await apiFetch(buildApiUrl('/leave/cc-options'), {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCcOptions(data);
      }
    } catch (err) {
      console.error('Error fetching cc options:', err);
    }
  }

  async function openHistory(request: LeaveRequest) {
    setHistoryDialogRequest(request);
    setHistoryLoading(true);
    try {
      const res = await apiFetch(buildApiUrl(`/leave/requests/${request.id}/history`), {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHistoryItems(data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function fetchBalances() {
    if (!auth.token) {
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch(buildApiUrl('/leave/balances'), {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setApiUnreachable(null);
      if (res.ok) {
        const data = await res.json();
        setBalances(data || []);
      } else if (res.status !== 401) {
        console.error('Error fetching balances:', res.status, res.statusText);
      }
    } catch (err) {
      console.error('Error fetching balances:', err);
      if (isNetworkFetchError(err)) {
        setApiUnreachable(err instanceof Error ? err.message : `Cannot reach API at ${getApiBaseUrl()}`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchBalancesWithDetails() {
    if (!auth.token) return;
    try {
      const res = await apiFetch(buildApiUrl('/leave/balances/with-details'), {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setApiUnreachable(null);
      if (res.ok) {
        const data = await res.json();
        setBalancesWithDetails(data || []);
      } else if (res.status !== 401) {
        console.error('Error fetching balances with details:', res.status, res.statusText);
      }
    } catch (err) {
      console.error('Error fetching balances with details:', err);
      if (isNetworkFetchError(err)) {
        setApiUnreachable(err instanceof Error ? err.message : `Cannot reach API at ${getApiBaseUrl()}`);
      }
    }
  }

  async function fetchRequests() {
    if (!auth.token) return;
    try {
      const res = await apiFetch(
        buildApiUrl('/leave/requests', {
          employee_id: !hasPermission('view_leave') && employeeId ? employeeId : undefined,
        }),
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );

      let allRequests: LeaveRequest[] = [];
      if (res.ok) {
        const payload = await res.json();
        allRequests = payload.items || [];
      }

      if (auth.user?.role === 'Manager') {
        const teamRes = await apiFetch(
          buildApiUrl('/leave/requests/team'),
          { headers: { Authorization: `Bearer ${auth.token}` } }
        );
        if (teamRes.ok) {
          const teamPayload = await teamRes.json();
          const teamRequests = teamPayload.items || [];
          const existingIds = new Set(allRequests.map(r => r.id));
          for (const req of teamRequests) {
            if (!existingIds.has(req.id)) {
              allRequests.push(req);
              existingIds.add(req.id);
            }
          }
        }
      }

      setRequests(allRequests);
      setApiUnreachable(null);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setRequests([]);
      if (isNetworkFetchError(err)) {
        setApiUnreachable(err instanceof Error ? err.message : `Cannot reach API at ${getApiBaseUrl()}`);
        setError(err instanceof Error ? err.message : 'Unable to connect to the KriyoHR API.');
      }
    }
  }

  const submitRequest = async (data: LeaveRequestFormValues) => {
    if (!auth.token) return;
    if (!canRequestLeave) {
      setError('You do not have permission to submit leave requests.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Step 1: Create the leave request
      const res = await apiFetch(buildApiUrl('/leave/requests'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          leave_type_id: data.leave_type_id,
          start_date: data.start_date,
          end_date: data.end_date,
          session_from: data.session_from,
          session_to: data.session_to,
          reason: data.reason,
          contact_details: data.contact_details,
          cc_to: ccEmails,
          attachment_paths: [],
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.detail || 'Unable to create leave request');
        return;
      }

      const leaveRequest = await res.json();

      // Step 2: Upload files if any
      if (attachments.length > 0) {
        for (const file of attachments) {
          const formData = new FormData();
          formData.append('file', file);

          try {
            const uploadRes = await apiFetch(buildApiUrl(`/leave/requests/${leaveRequest.id}/upload`), {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${auth.token}`,
              },
              body: formData,
            });

            if (!uploadRes.ok) {
              console.warn(`Failed to upload file ${file.name}`);
            }
          } catch (uploadErr) {
            console.warn(`Error uploading file ${file.name}:`, uploadErr);
          }
        }
      }

      await fetchRequests();
      reset();
      setCcEmails([]);
      setCcInput('');
      setAttachments([]);
      setSuccess('Leave request created successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  }

  async function approve(requestId: string, approve: boolean) {
    if (!auth.token) return;
    if (!canApproveLeave) {
      setError('You do not have permission to approve leave requests.');
      return;
    }
    try {
      const res = await apiFetch(buildApiUrl(`/leave/requests/${requestId}/approve`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
        body: JSON.stringify({ approve }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.detail || 'Unable to update');
        return;
      }
      setSuccess(approve ? 'Leave approved!' : 'Leave rejected!');
      setTimeout(() => setSuccess(null), 2000);
      await fetchRequests();
    } catch (err) {
      console.error(err);
      setError('Error updating request');
    }
  }

  async function bulkApprove(approve: boolean) {
    if (!auth.token || !canApproveLeave) {
      return;
    }
    if (selectedPendingRequestIds.length === 0) {
      setError('Select at least one pending request first.');
      return;
    }

    setBulkActionLoading(true);
    setError(null);
    try {
      const res = await apiFetch(buildApiUrl('/leave/requests/bulk-approve'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ request_ids: selectedPendingRequestIds, approve }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.detail || 'Unable to process bulk action');
        return;
      }

      const payload = await res.json();
      setSuccess(
        approve
          ? `Bulk approve completed: ${payload.approved} approved, ${payload.failed} failed.`
          : `Bulk reject completed: ${payload.rejected} rejected, ${payload.failed} failed.`
      );
      setSelectedPendingRequestIds([]);
      await fetchRequests();
    } catch (err) {
      console.error(err);
      setError('Network error while processing bulk action');
    } finally {
      setBulkActionLoading(false);
    }
  }

  const normalizeStatus = (status: string) => status.toLowerCase();

  const getStatusColor = (status: string): 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark' => {
    switch (normalizeStatus(status)) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
      case 'pending_manager':
      case 'pending_hr':
        return 'warning';
      default:
        return 'light';
    }
  };

  const formatStatusLabel = (status: string) => {
    const s = normalizeStatus(status);
    if (s === 'pending_manager') return 'Pending (Manager)';
    if (s === 'pending_hr') return 'Pending (HR)';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const resolveLeaveTypeLabel = (leaveTypeId: string) => leaveTypeNameById.get(leaveTypeId) ?? leaveTypeId;

  const handleCategoryClick = (category: string) => {
    const leaveTypeId = leaveTypeIdByName.get(category.toLowerCase());
    if (!leaveTypeId) {
      setError(`Leave type "${category}" is not available right now.`);
      return;
    }

    setError(null);
    setSelectedCategory(category);
    setTabValue(0);
    setValue('leave_type_id', leaveTypeId, { shouldValidate: true });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  useEffect(() => {
    if (!formLeaveTypeId) {
      setSelectedCategory(null);
      return;
    }
    setSelectedCategory(resolveLeaveTypeLabel(formLeaveTypeId));
  }, [formLeaveTypeId, leaveTypeNameById]);

  const yearOptions = [...new Set([new Date().getFullYear(), ...balancesWithDetails.map((balance) => balance.year)])].sort((a, b) => b - a);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    const tab = newValue === 0 ? 'apply' : newValue === 1 ? 'pending' : 'history';
    router.replace(`/leaves?tab=${tab}`);
  };

  const currentYearBalances = balancesWithDetails.filter((b) => b.year === selectedYear);
  async function cancelLeave(id: string) {
    if (!auth.token) return;
    try {
      const response = await fetch(buildApiUrl(`/leave/requests/${id}/cancel`), {method:'POST',headers:{Authorization:`Bearer ${auth.token}`}});
      if (!response.ok) {const body=await response.json();throw new Error(body.detail || 'Unable to cancel leave');}
      await fetchRequests();
    } catch(error) {setError(error instanceof Error?error.message:'Unable to cancel leave');}
  }
  const pendingRequests = requests.filter((r) => normalizeStatus(r.status).startsWith('pending'));
  const historyRequests = requests.filter((r) => !normalizeStatus(r.status).startsWith('pending'));
  const filteredPendingRequests = pendingRequests.filter((request) => {
    const leaveTypeName = resolveLeaveTypeLabel(request.leave_type_id).toLowerCase();
    const statusText = request.status.toLowerCase();
    const searchTarget = `${leaveTypeName} ${statusText} ${request.start_date} ${request.end_date}`;
    const matchesSearch = pendingSearch.trim() === '' || searchTarget.includes(pendingSearch.trim().toLowerCase());
    const matchesType = pendingTypeFilter === 'all' || request.leave_type_id === pendingTypeFilter;
    return matchesSearch && matchesType;
  });

  const leaveAnalytics = useMemo(() => {
    const totalDaysRequested = requests.reduce((acc, request) => acc + (request.days_requested || 0), 0);
    return {
      totalRequests: requests.length,
      pending: pendingRequests.length,
      approved: requests.filter((request) => normalizeStatus(request.status) === 'approved').length,
      rejected: requests.filter((request) => normalizeStatus(request.status) === 'rejected').length,
      totalDaysRequested,
    };
  }, [requests]);

  const allVisiblePendingSelected =
    filteredPendingRequests.length > 0 &&
    filteredPendingRequests.every((request) => selectedPendingRequestIds.includes(request.id));

  // Handle indeterminate state for select all checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = !allVisiblePendingSelected && selectedPendingRequestIds.length > 0;
    }
  }, [allVisiblePendingSelected, selectedPendingRequestIds]);

  const selectedCount = selectedPendingRequestIds.length;

  const tabs = [
    { label: 'Apply', key: 'apply' },
    { label: 'Pending', key: 'pending' },
    { label: 'History', key: 'history' },
  ];

  if (auth.status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <LoadingState label="Loading leave dashboard" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <LoadingState key={i} label="Loading metric card" />
            ))}
          </div>
          <LoadingState label="Loading leave form" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="A little time for you"
          eyebrow="Leave & approvals"
          description="Plan time away, submit requests and keep approvals moving."
        />

        {/* Alerts */}
        {apiUnreachable && (
          <TailAdminAlert variant="warning" onClose={() => setApiUnreachable(null)} className="mb-4">
            {apiUnreachable}
          </TailAdminAlert>
        )}
        {success && <TailAdminAlert variant="success" onClose={() => setSuccess(null)} className="mb-4">{success}</TailAdminAlert>}
        {error && <TailAdminAlert variant="error" onClose={() => setError(null)} className="mb-4">{error}</TailAdminAlert>}

        <TailAdminCard className="border border-line overflow-hidden">
          {/* Analytics Header */}
          <div className="p-4 border-b border-line bg-gray-25 dark:bg-gray-900/50">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {[
                { label: 'Total Requests', value: leaveAnalytics.totalRequests, color: 'text-primary' },
                { label: 'Pending', value: leaveAnalytics.pending, color: '#d97706' },
                { label: 'Approved', value: leaveAnalytics.approved, color: '#465fff' },
                { label: 'Rejected', value: leaveAnalytics.rejected, color: '#dc2626' },
                { label: 'Requested Days', value: leaveAnalytics.totalDaysRequested, color: '#3641f5' },
              ].map((metric) => (
                <TailAdminCard key={metric.label} className="p-4 border border-line">
                  <p className="text-xs font-semibold text-muted uppercase tracking-wide">{metric.label}</p>
                  <p className="mt-1 text-xl font-bold text-secondary tabular-nums" style={{ color: metric.color }}>{metric.value}</p>
                </TailAdminCard>
              ))}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-line bg-gray-25 dark:bg-gray-900/50">
            <TailAdminTabs
              tabs={tabs.map(t => ({ label: t.label }))}
              activeTab={tabValue}
              onChange={(index) => setTabValue(index)}
              variant="line"
              ariaLabel="Leave management tabs"
            />
          </div>

          {/* Tab Panel: Apply */}
          <TailAdminTabPanel value={tabValue} index={0}>
            <div className="p-5">
              <h3 className="text-lg font-semibold text-secondary mb-5">Applying for Leave</h3>
              {!canRequestLeave && (
                <TailAdminAlert variant="warning" className="mb-4">
                  You do not have permission to submit leave requests.
                </TailAdminAlert>
              )}
              <form onSubmit={handleSubmit(submitRequest)} className="space-y-5">
                {/* Leave Type */}
                <Controller
                  name="leave_type_id"
                  control={control}
                  render={({ field }) => (
                    <TailAdminSelect
                      label="Leave type *"
                      placeholder="Select type"
                      options={leaveTypes.map((type) => ({ value: type.id, label: type.name }))}
                      value={field.value}
                      onChange={(value: string) => field.onChange(value)}
                      error={errors.leave_type_id?.message}
                      required
                    />
                  )}
                />

                {/* Date Range Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Controller
                    name="start_date"
                    control={control}
                    render={({ field }) => (
                      <TailAdminInput
                        label="From date *"
                        type="date"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        required
                        error={errors.start_date?.message}
                      />
                    )}
                  />
                  <Controller
                    name="end_date"
                    control={control}
                    render={({ field }) => (
                      <TailAdminInput
                        label="To date *"
                        type="date"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        required
                        error={errors.end_date?.message}
                      />
                    )}
                  />
                </div>

                {/* Session Selection */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Controller
                    name="session_from"
                    control={control}
                    render={({ field }) => (
                      <TailAdminSelect
                        label="From session"
                        value={field.value}
                        onChange={(value: string) => field.onChange(value)}
                        options={SESSION_OPTIONS.map(s => ({ value: s, label: s }))}
                      />
                    )}
                  />
                  <Controller
                    name="session_to"
                    control={control}
                    render={({ field }) => (
                      <TailAdminSelect
                        label="To session"
                        value={field.value}
                        onChange={(value: string) => field.onChange(value)}
                        options={SESSION_OPTIONS.map(s => ({ value: s, label: s }))}
                      />
                    )}
                  />
                </div>

                {/* Applying To */}
                <div className="p-4 bg-gray-25 dark:bg-gray-900/50 rounded-lg border border-line flex items-center gap-3">
                  <TailAdminAvatar
                    name={auth.user?.full_name}
                    size="md"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted">Applying to</p>
                    <p className="font-semibold text-secondary">{auth.user?.full_name}</p>
                  </div>
                </div>

                {/* CC To */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-muted">CC to</label>
                  {ccEmails.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {ccEmails.map((email, idx) => (
                        <TailAdminButton
                          key={idx}
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() => setCcEmails(ccEmails.filter((_, i) => i !== idx))}
                        >
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                            {email}
                          </span>
                          <TailAdminIcon name="x" className="size-3" />
                        </TailAdminButton>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-1.5">
                    <TailAdminInput
                      value={ccInput}
                      onChange={(e) => setCcInput(e.target.value)}
                      placeholder="Enter email"
                      className="flex-1"
                    />
                    <TailAdminButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const sanitizedEmail = ccInput.trim().toLowerCase();
                        if (
                          sanitizedEmail &&
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitizedEmail) &&
                          !ccEmails.includes(sanitizedEmail)
                        ) {
                          setCcEmails([...ccEmails, sanitizedEmail]);
                          setCcInput('');
                        }
                      }}
                      startIcon={<TailAdminIcon name="plus" className="size-4" />}
                    >
                      Add
                    </TailAdminButton>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ccOptions?.manager && !ccEmails.includes(ccOptions.manager.email.toLowerCase()) && (
                      <TailAdminButton
                        variant="outline"
                        size="sm"
                        className="gap-1.5 cursor-pointer"
                        onClick={() => setCcEmails([...ccEmails, ccOptions.manager!.email.toLowerCase()])}
                      >
                        <TailAdminBadge variant="light" color="info">+ Manager: {ccOptions.manager.name}</TailAdminBadge>
                      </TailAdminButton>
                    )}
                    {auth.user?.role === 'Employee' && ccOptions?.hr?.map((hr) =>
                      !ccEmails.includes(hr.email.toLowerCase()) && (
                        <TailAdminButton
                          key={hr.id}
                          variant="outline"
                          size="sm"
                          className="gap-1.5 cursor-pointer"
                          onClick={() => setCcEmails([...ccEmails, hr.email.toLowerCase()])}
                        >
                          <TailAdminBadge variant="light" color="primary">+ HR: {hr.name}</TailAdminBadge>
                        </TailAdminButton>
                      )
                    )}
                    {auth.user?.role === 'Employee' && ccOptions?.ceo?.map((ceo) =>
                      !ccEmails.includes(ceo.email.toLowerCase()) && (
                        <TailAdminButton
                          key={ceo.id}
                          variant="outline"
                          size="sm"
                          className="gap-1.5 cursor-pointer"
                          onClick={() => setCcEmails([...ccEmails, ceo.email.toLowerCase()])}
                        >
                          <TailAdminBadge variant="light" color="warning">+ CEO: {ceo.name}</TailAdminBadge>
                        </TailAdminButton>
                      )
                    )}
                  </div>
                </div>

                {/* Contact Details */}
                <Controller
                  name="contact_details"
                  control={control}
                  render={({ field }) => (
                    <div className="w-full">
                      <label htmlFor="contact_details" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Contact details
                      </label>
                      <div className="relative">
                        <textarea
                          id="contact_details"
                          {...field}
                          placeholder="Enter your contact details"
                          rows={2}
                          className="h-20 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                        />
                      </div>
                      {errors.contact_details && (
                        <p className="mt-1.5 text-xs text-error-600 dark:text-error-400">{errors.contact_details.message}</p>
                      )}
                    </div>
                  )}
                />

                {/* Reason */}
                <Controller
                  name="reason"
                  control={control}
                  render={({ field }) => (
                    <div className="w-full">
                      <label htmlFor="reason" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Reason
                      </label>
                      <div className="relative">
                        <textarea
                          id="reason"
                          {...field}
                          placeholder="Enter a reason"
                          rows={3}
                          className="h-24 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                        />
                      </div>
                      {errors.reason && (
                        <p className="mt-1.5 text-xs text-error-600 dark:text-error-400">{errors.reason.message}</p>
                      )}
                    </div>
                  )}
                />

                {/* File Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-muted">Attach File (PDF only, max 5MB)</label>
                  <TailAdminButton
                    variant="outline"
                    startIcon={<TailAdminIcon name="upload" className="size-4" />}
                    className="w-full sm:w-auto"
                  >
                    Upload
                    <input
                      hidden
                      type="file"
                      accept=".pdf"
                      multiple
                      onChange={(e) => {
                        if (e.target.files) {
                          const validFiles = Array.from(e.target.files).filter(file => {
                            if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
                              showToast(`File ${file.name} is not a PDF.`, 'error');
                              return false;
                            }
                            if (file.size > 5 * 1024 * 1024) {
                              showToast(`File ${file.name} exceeds the 5MB limit.`, 'error');
                              return false;
                            }
                            return true;
                          });
                          setAttachments([...attachments, ...validFiles]);
                        }
                        e.target.value = '';
                      }}
                    />
                  </TailAdminButton>
                  {attachments.length > 0 && (
                    <div className="space-y-1.5">
                      {attachments.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-gray-25 dark:bg-gray-900/50 rounded-lg text-sm text-secondary"
                        >
                          <span>{file.name}</span>
                          <TailAdminButton
                            variant="outline"
                            size="sm"
                            onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                          >
                            <TailAdminIcon name="x" className="size-4" />
                          </TailAdminButton>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-line">
                  <TailAdminButton
                    type="submit"
                    disabled={submitting || !formLeaveTypeId || !formStartDate || !formEndDate || !canRequestLeave}
                  >
                    {submitting && <LinearProgress size="sm" className="mr-2" value={50} />}
                    Submit
                  </TailAdminButton>
                  <TailAdminButton
                    variant="outline"
                    onClick={() => {
                      reset();
                      setCcEmails([]);
                      setCcInput('');
                      setAttachments([]);
                    }}
                  >
                    Cancel
                  </TailAdminButton>
                </div>
              </form>
            </div>
          </TailAdminTabPanel>

          {/* Tab Panel: Pending */}
          <TailAdminTabPanel value={tabValue} index={1}>
            <div className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                <TailAdminSelect
                  placeholder="Type"
                  value={pendingTypeFilter}
                  onChange={(value: string) => setPendingTypeFilter(value)}
                  options={[
                    { value: 'all', label: 'All types' },
                    ...leaveTypes.map((type) => ({ value: type.id, label: type.name })),
                  ]}
                  className="max-w-xs"
                />
                {canApproveLeave && (
                  <div className="flex gap-2">
                    <TailAdminButton
                      variant="primary"
                      
                      disabled={bulkActionLoading || selectedCount === 0}
                      onClick={() => void bulkApprove(true)}
                    >
                      Bulk Approve ({selectedCount})
                    </TailAdminButton>
                    <TailAdminButton
                      variant="outline"
                      
                      disabled={bulkActionLoading || selectedCount === 0}
                      onClick={() => void bulkApprove(false)}
                    >
                      Bulk Reject ({selectedCount})
                    </TailAdminButton>
                  </div>
                )}
              </div>

              {filteredPendingRequests.length > 0 ? (
                <div className="overflow-x-auto">
                  <TailAdminTable aria-label="Pending leave requests">
                    <TailAdminTableHead>
                      <TailAdminTableRow>
                        {canApproveLeave && (
                          <TailAdminTableCell className="w-12 text-center">
                            <input
                              ref={selectAllRef}
                              type="checkbox"
                              checked={allVisiblePendingSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedPendingRequestIds(filteredPendingRequests.map((request) => request.id));
                                } else {
                                  setSelectedPendingRequestIds([]);
                                }
                              }}
                              aria-label="Select all pending requests"
                              className="rounded border-line text-brand-600 focus:ring-brand-500"
                            />
                          </TailAdminTableCell>
                        )}
                        {canApproveLeave && <TailAdminTableCell isHeader>Employee</TailAdminTableCell>}
                        <TailAdminTableCell isHeader>Leave Type</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Date Range</TailAdminTableCell>
                        <TailAdminTableCell isHeader className="text-center">Days</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                        {canApproveLeave && <TailAdminTableCell isHeader>Actions</TailAdminTableCell>}
                      </TailAdminTableRow>
                    </TailAdminTableHead>
                    <TailAdminTableBody>
                      {filteredPendingRequests.map((r) => (
                        <TailAdminTableRow key={r.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                          {canApproveLeave && (
                            <TailAdminTableCell className="w-12 text-center">
                              <input
                                type="checkbox"
                                checked={selectedPendingRequestIds.includes(r.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedPendingRequestIds((current) => [...current, r.id]);
                                  } else {
                                    setSelectedPendingRequestIds((current) => current.filter((id) => id !== r.id));
                                  }
                                }}
                                aria-label={`Select ${r.employee_name || 'Unknown'}`}
                                className="rounded border-line text-brand-600 focus:ring-brand-500"
                              />
                            </TailAdminTableCell>
                          )}
                          {canApproveLeave && <TailAdminTableCell>{r.employee_name || 'Unknown'}</TailAdminTableCell>}
                          <TailAdminTableCell className="font-medium text-secondary">{resolveLeaveTypeLabel(r.leave_type_id)}</TailAdminTableCell>
                          <TailAdminTableCell>{r.start_date} to {r.end_date}</TailAdminTableCell>
                          <TailAdminTableCell className="text-center font-semibold tabular-nums">{r.days_requested}</TailAdminTableCell>
                          <TailAdminTableCell>
                            <TailAdminBadge
                              color={getStatusColor(r.status)}
                              variant="light"
                            >
                              {formatStatusLabel(r.status)}
                            </TailAdminBadge>
                          </TailAdminTableCell>
                          {canApproveLeave && (
                            <TailAdminTableCell>
                              <div className="flex gap-1.5 justify-center">
                                <TailAdminButton
                                  size="sm"
                                  variant="primary"
                                  
                                  onClick={() => approve(r.id, true)}
                                  disabled={bulkActionLoading}
                                >
                                  Approve
                                </TailAdminButton>
                                <TailAdminButton
                                  size="sm"
                                  variant="outline"
                                  
                                  onClick={() => approve(r.id, false)}
                                  disabled={bulkActionLoading}
                                >
                                  Reject
                                </TailAdminButton>
                              </div>
                            </TailAdminTableCell>
                          )}
                        </TailAdminTableRow>
                      ))}
                    </TailAdminTableBody>
                  </TailAdminTable>
                </div>
              ) : (
                <EmptyState
                  title="No pending leave requests"
                  description="When team members submit requests, they'll appear here for your review."
                />
              )}
            </div>
          </TailAdminTabPanel>

          {/* Tab Panel: History */}
          <TailAdminTabPanel value={tabValue} index={2}>
            <div className="p-5">
              {historyRequests.length > 0 ? (
                <div className="overflow-x-auto">
                  <TailAdminTable aria-label="Leave request history">
                    <TailAdminTableHead>
                      <TailAdminTableRow>
                        <TailAdminTableCell isHeader>Employee</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Leave Type</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Date Range</TailAdminTableCell>
                        <TailAdminTableCell isHeader className="text-center">Days</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Actions</TailAdminTableCell>
                      </TailAdminTableRow>
                    </TailAdminTableHead>
                    <TailAdminTableBody>
                      {historyRequests.map((r) => (
                        <TailAdminTableRow key={r.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                          <TailAdminTableCell>{r.employee_name || 'Unknown'}</TailAdminTableCell>
                          <TailAdminTableCell className="font-medium text-secondary">{resolveLeaveTypeLabel(r.leave_type_id)}</TailAdminTableCell>
                          <TailAdminTableCell>{r.start_date} to {r.end_date}</TailAdminTableCell>
                          <TailAdminTableCell className="text-center font-semibold tabular-nums">{r.days_requested}</TailAdminTableCell>
                          <TailAdminTableCell>
                            <TailAdminBadge
                              color={getStatusColor(r.status)}
                              variant="light"
                            >
                              {formatStatusLabel(r.status)}
                            </TailAdminBadge>
                          </TailAdminTableCell>
                          <TailAdminTableCell>
                            <TailAdminButton
                              variant="outline"
                              size="sm"
                              onClick={() => openHistory(r)}
                            >
                              <TailAdminIcon name="clock" className="size-4" />
                            </TailAdminButton>
                          </TailAdminTableCell>
                        </TailAdminTableRow>
                      ))}
                    </TailAdminTableBody>
                  </TailAdminTable>
                </div>
              ) : (
                <EmptyState
                  title="No leave history"
                  description="Your past leave requests will appear here once submitted."
                />
              )}
            </div>
          </TailAdminTabPanel>
        </TailAdminCard>

        {/* History Modal */}
        <TailAdminModal
          open={!!historyDialogRequest}
          onClose={() => setHistoryDialogRequest(null)}
          title="Leave Request History"
          size="md"
        >
          {historyDialogRequest && (
            <div className="space-y-3">
              <p className="font-medium text-secondary">{resolveLeaveTypeLabel(historyDialogRequest.leave_type_id)}</p>
              <p className="text-sm text-muted">{historyDialogRequest.start_date} to {historyDialogRequest.end_date} ({historyDialogRequest.days_requested} days)</p>
              <TailAdminBadge
                color={getStatusColor(historyDialogRequest.status)}
                variant="light"
              >
                {formatStatusLabel(historyDialogRequest.status)}
              </TailAdminBadge>
              <hr className="border-line" />
              <h4 className="font-semibold text-secondary">History</h4>
              {historyLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <LoadingState key={i} label="Loading history item" />
                  ))}
                </div>
              ) : historyItems.length > 0 ? (
                <ul className="divide-y divide-line">
                  {historyItems.map((item) => (
                    <li key={item.id} className="py-3">
                      <p className="font-medium text-secondary">{item.action}</p>
                      <p className="text-sm text-muted">{item.actor_name ?? 'System'} · {new Date(item.created_at).toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-muted py-6">No history available for this request.</p>
              )}
            </div>
          )}
        </TailAdminModal>
      </div>
    </div>
  );
}