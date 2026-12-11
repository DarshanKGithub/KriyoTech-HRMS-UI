'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
  TailAdminTabs,
  TailAdminTabPanel,
  TailAdminIcon,
  TailAdminModal,
  TailAdminInput,
  TailAdminAlert,
  LinearProgress,
  type TailAdminIconName,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

type Regularization = {
  id: string;
  date: string;
  reason: string;
  status: string;
  requested_check_in: string | null;
  requested_check_out: string | null;
  created_at: string;
};

const STATUS_OPTIONS = ['pending', 'approved', 'rejected'] as const;
const SUB_TABS = ['apply', 'pending', 'history'] as const;

export default function AttendanceInfoPage() {
  const auth = useAuth();
  const { user, token } = auth;
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [subTab, setSubTab] = useState<'apply' | 'pending' | 'history'>('apply');

  // Regularization State
  const [regularizations, setRegularizations] = useState<Regularization[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [openModal, setOpenModal] = useState(false);
  const [regDate, setRegDate] = useState('');
  const [regReason, setRegReason] = useState('');
  const [regCheckIn, setRegCheckIn] = useState('');
  const [regCheckOut, setRegCheckOut] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tab === 1 && token) {
      fetchRegularizations();
    }
  }, [tab, token, subTab]);

  async function fetchRegularizations() {
    setLoading(true);
    try {
      let statusFilter = '';
      if (subTab === 'pending') statusFilter = 'Pending';
      if (subTab === 'history') statusFilter = 'Approved';

      const res = await fetch(`${API_BASE}/advanced-attendance/regularizations?status_filter=${statusFilter}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRegularizations(data.items || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function submitRegularization() {
    if (!regDate || !regReason) {
      setError('Date and reason are required');
      return;
    }

    // Convert to proper ISO if checkin/checkout provided
    const checkInISO = regCheckIn ? new Date(`${regDate}T${regCheckIn}:00Z`).toISOString() : null;
    const checkOutISO = regCheckOut ? new Date(`${regDate}T${regCheckOut}:00Z`).toISOString() : null;

    try {
      const res = await fetch(`${API_BASE}/advanced-attendance/regularizations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          employee_id: user?.id,
          date: regDate,
          reason: regReason,
          requested_check_in: checkInISO,
          requested_check_out: checkOutISO
        })
      });

      if (res.ok) {
        setOpenModal(false);
        setRegDate('');
        setRegReason('');
        setRegCheckIn('');
        setRegCheckOut('');
        setSubTab('pending'); // switch to pending to see it
      } else {
        const err = await res.json();
        setError(err.detail || 'Failed to submit request');
      }
    } catch {
      setError('Network error');
    }
  }

  const getStatusColor = (status: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'light';
    }
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return '-';
    return new Date(timeString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const tabs = [
    { label: 'Attendance Info', key: 'info', icon: 'attendance' },
    { label: 'My Adjustments', key: 'adjustments', icon: 'calendar' },
  ] as const satisfies readonly { label: string; key: string; icon: TailAdminIconName }[];

  const subTabs = [
    { label: 'Apply', key: 'apply' },
    { label: 'Pending', key: 'pending' },
    { label: 'History', key: 'history' },
  ];

  if (auth.status === 'loading') {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <LoadingState label="Loading attendance info" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="Regularizations & Adjustments"
          description="View your attendance calendar and submit regularization requests."
          action={tab === 1 && (
            <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenModal(true)}>
              New Regularization
            </TailAdminButton>
          )}
        />

        <TailAdminTabs
          tabs={tabs.map(t => ({ label: t.label, icon: <TailAdminIcon name={t.icon} className="size-4" /> }))}
          activeTab={tab}
          onChange={setTab}
          variant="line"
          ariaLabel="Attendance tabs"
        />

        {/* Tab Panel: Attendance Info */}
        <TailAdminTabPanel value={tab} index={0}>
          <TailAdminCard className="mb-6">
            <div className="p-4 border-b border-line">
              <h3 className="text-lg font-semibold text-secondary">Attendance Calendar</h3>
              <p className="mt-1 text-sm text-muted">Calendar view coming soon. Use My Adjustments tab to submit regularizations.</p>
            </div>
          </TailAdminCard>

          <TailAdminCard className="mb-6 p-4 border border-line">
            <h3 className="text-lg font-semibold text-secondary mb-3">Quick Stats</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <TailAdminCard className="p-4">
                <p className="text-sm font-medium text-muted">Avg. Work Hrs</p>
                <p className="mt-1 text-2xl font-semibold text-brand-600">-</p>
              </TailAdminCard>
              <TailAdminCard className="p-4">
                <p className="text-sm font-medium text-muted">Avg. Actual Hrs</p>
                <p className="mt-1 text-2xl font-semibold text-brand-600">-</p>
              </TailAdminCard>
              <TailAdminCard className="p-4">
                <p className="text-sm font-medium text-muted">Penalty Days</p>
                <p className="mt-1 text-2xl font-semibold text-error">0</p>
              </TailAdminCard>
              <TailAdminCard className="p-4">
                <p className="text-sm font-medium text-muted">Exceptions</p>
                <p className="mt-1 text-2xl font-semibold text-warning">-</p>
              </TailAdminCard>
            </div>
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Tab Panel: My Adjustments */}
        <TailAdminTabPanel value={tab} index={1}>
          {/* Sub-tabs for Apply/Pending/History */}
          <TailAdminTabs
            tabs={subTabs.map(t => ({ label: t.label.charAt(0).toUpperCase() + t.label.slice(1), key: t.key }))}
            activeTab={SUB_TABS.indexOf(subTab)}
            onChange={(index) => setSubTab(SUB_TABS[index])}
            variant="enclosed"
            ariaLabel="Regularization sub-tabs"
          />

          {/* Apply Tab */}
          <TailAdminTabPanel value={SUB_TABS.indexOf(subTab)} index={0}>
            <TailAdminCard className="p-5">
              <div className="text-center py-8">
                <TailAdminIcon name="calendar" className="mx-auto mb-3 size-12 text-brand-600/20" />
                <h3 className="text-lg font-semibold text-secondary mb-1">Need to adjust an Absent mark?</h3>
                <p className="text-muted max-w-md mx-auto mb-4">Missed a punch, system glitch, or marked absent incorrectly? Submit a regularization request to correct your records.</p>
                <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenModal(true)}>
                  New Regularization
                </TailAdminButton>
              </div>
            </TailAdminCard>
          </TailAdminTabPanel>

          {/* Pending Tab */}
          <TailAdminTabPanel value={SUB_TABS.indexOf(subTab)} index={1}>
            <TailAdminCard className="p-5">
              {loading ? (
                <LoadingState label="Loading pending regularizations" />
              ) : regularizations.length === 0 ? (
                <EmptyState
                  title="No pending regularizations"
                  description="Your submitted requests will appear here while they are being reviewed."
                />
              ) : (
                <div className="overflow-x-auto">
                  <TailAdminTable aria-label="Pending regularizations">
                    <TailAdminTableHead>
                      <TailAdminTableRow>
                        <TailAdminTableCell isHeader>Date</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Reason</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Requested In/Out</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                      </TailAdminTableRow>
                    </TailAdminTableHead>
                    <TailAdminTableBody>
                      {regularizations.map((reg) => {
                        const colors = getStatusColor(reg.status);
                        return (
                          <TailAdminTableRow key={reg.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                            <TailAdminTableCell className="font-medium text-secondary">{reg.date}</TailAdminTableCell>
                            <TailAdminTableCell>{reg.reason}</TailAdminTableCell>
                            <TailAdminTableCell>
                              {formatTime(reg.requested_check_in)} / {formatTime(reg.requested_check_out)}
                            </TailAdminTableCell>
                            <TailAdminTableCell>
                              <TailAdminBadge color={colors} variant="light">{reg.status}</TailAdminBadge>
                            </TailAdminTableCell>
                          </TailAdminTableRow>
                        );
                      })}
                    </TailAdminTableBody>
                  </TailAdminTable>
                </div>
              )}
            </TailAdminCard>
          </TailAdminTabPanel>

          {/* History Tab */}
          <TailAdminTabPanel value={SUB_TABS.indexOf(subTab)} index={2}>
            <TailAdminCard className="p-5">
              {loading ? (
                <LoadingState label="Loading regularization history" />
              ) : regularizations.length === 0 ? (
                <EmptyState
                  title="No regularization history"
                  description="Your past regularization requests will appear here once processed."
                />
              ) : (
                <div className="overflow-x-auto">
                  <TailAdminTable aria-label="Regularization history">
                    <TailAdminTableHead>
                      <TailAdminTableRow>
                        <TailAdminTableCell isHeader>Date</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Reason</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Requested In/Out</TailAdminTableCell>
                        <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                      </TailAdminTableRow>
                    </TailAdminTableHead>
                    <TailAdminTableBody>
                      {regularizations.map((reg) => {
                        const colors = getStatusColor(reg.status);
                        return (
                          <TailAdminTableRow key={reg.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                            <TailAdminTableCell className="font-medium text-secondary">{reg.date}</TailAdminTableCell>
                            <TailAdminTableCell>{reg.reason}</TailAdminTableCell>
                            <TailAdminTableCell>
                              {formatTime(reg.requested_check_in)} / {formatTime(reg.requested_check_out)}
                            </TailAdminTableCell>
                            <TailAdminTableCell>
                              <TailAdminBadge color={colors} variant="light">{reg.status}</TailAdminBadge>
                            </TailAdminTableCell>
                          </TailAdminTableRow>
                        );
                      })}
                    </TailAdminTableBody>
                  </TailAdminTable>
                </div>
              )}
            </TailAdminCard>
          </TailAdminTabPanel>
        </TailAdminTabPanel>

        {/* Regularization Modal */}
        <TailAdminModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          title="Apply Regularization"
          description="Submit a request to correct your attendance record."
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={submitRegularization} disabled={!regDate || !regReason}>Submit Request</TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            {error && <TailAdminAlert variant="error">{error}</TailAdminAlert>}
            <TailAdminInput
              label="Date *"
              type="date"
              value={regDate}
              onChange={(e) => setRegDate(e.target.value)}
              required
            />
            <div className="w-full">
              <label htmlFor="reg-reason" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Reason for Adjustment *
                <span className="ml-1 text-error-600" aria-hidden="true">*</span>
              </label>
              <textarea
                id="reg-reason"
                placeholder="Explain why this adjustment is needed"
                value={regReason}
                onChange={(e) => setRegReason(e.target.value)}
                rows={3}
                required
                className="h-24 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput
                label="Requested Check-In (Optional)"
                type="time"
                value={regCheckIn}
                onChange={(e) => setRegCheckIn(e.target.value)}
              />
              <TailAdminInput
                label="Requested Check-Out (Optional)"
                type="time"
                value={regCheckOut}
                onChange={(e) => setRegCheckOut(e.target.value)}
              />
            </div>
          </div>
        </TailAdminModal>
      </div>
    </div>
  );
}