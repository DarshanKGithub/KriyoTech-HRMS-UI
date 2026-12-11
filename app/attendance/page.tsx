'use client';

import { businessDate } from '@/lib/businessDate';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { StatusChip } from '@/components/common/StatusChip';

import { getErrorMessage } from '@/lib/api';
import { apiFetch as fetch } from '@/lib/apiBase';

import { useEffect, useState } from 'react';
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
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminIcon,
  TailAdminAvatar,
  TailAdminTooltip,
  TailAdminAlert,
} from '@/components/tailadmin';

const API_BASE_URL = getApiBaseUrl();

type AttendanceRecord = {
  id: string;
  employee_id: string;
  attendance_date: string;
  check_in_time: string | null;
  check_in_latitude?: number | null;
  check_in_longitude?: number | null;
  check_out_time: string | null;
  check_out_latitude?: number | null;
  check_out_longitude?: number | null;
  status?: string;
  is_late: boolean;
  late_minutes: number;
  is_half_day: boolean;
  is_work_from_home: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  breaks?: {
    id: string;
    attendance_id: string;
    break_type: string;
    start_time: string;
    end_time: string | null;
  }[];
};

type PaginatedResponse = {
  items: AttendanceRecord[];
  total: number;
  page: number;
  size: number;
};

type AttendanceSummary = {
  employee_id: string;
  start_date: string;
  end_date: string;
  total_days: number;
  present_days: number;
  absent_days: number;
  half_days: number;
  work_from_home_days: number;
  late_days: number;
  records: Array<{
    date: string;
    status: string;
    check_in_time: string | null;
    check_out_time: string | null;
    is_late: boolean;
    is_half_day: boolean;
    is_work_from_home: boolean;
  }>;
};

const STATUS_OPTIONS = ['present', 'half-day', 'work-from-home', 'holiday', 'absent'] as const;

export default function AttendancePage() {
  const auth = useAuth();
  const employeeId = useEmployeeId();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [recentRecords, setRecentRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary | null>(null);
  const [checking, setChecking] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [adjustmentInputs, setAdjustmentInputs] = useState({
    check_in_time: '',
    check_out_time: '',
    status: '',
    notes: '',
  });
  const canMarkAttendance = hasPermission('view_attendance_own') || hasPermission('manage_attendance_records');
  const canAdjustAttendance = hasPermission('manage_attendance_records');

  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) {
      router.push('/login');
    } else if (auth.status === 'ready' && auth.token) {
      fetchTodayAttendance();
      fetchRecentRecords();
      fetchAttendanceSummary();
    }
  }, [auth.status, auth.token, router]);

  async function fetchTodayAttendance() {
    if (!auth.token || !auth.user) return;

    try {
      const today = businessDate(auth.user?.tenant?.timezone);
      const empId = employeeId;
      const response = await fetch(
        `${API_BASE_URL}/attendance?employee_id=${empId}&start_date=${today}&end_date=${today}`,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );

      if (response.ok) {
        const data = (await response.json()) as PaginatedResponse;
        if (data.items.length > 0) {
          setTodayAttendance(data.items[0]);
          setAdjustmentInputs({
            check_in_time: toInputLocal(data.items[0].check_in_time),
            check_out_time: toInputLocal(data.items[0].check_out_time),
            status: data.items[0].status ?? 'present',
            notes: data.items[0].notes ?? '',
          });
        }
      }
      setLoading(false);
    } catch {
      setError('Failed to fetch today attendance');
      setLoading(false);
    }
  }

  async function fetchRecentRecords() {
    if (!auth.token || !auth.user) return;

    try {
      const empId = employeeId;
      const response = await fetch(
        `${API_BASE_URL}/attendance?employee_id=${empId}&page=1&size=31`,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );

      if (response.ok) {
        const data = (await response.json()) as PaginatedResponse;
        setRecentRecords(data.items);
      }
    } catch (err) {
      console.error('Failed to fetch recent records:', err);
    }
  }

  async function fetchAttendanceSummary() {
    if (!auth.token || !auth.user) return;

    setSummaryLoading(true);
    try {
      const endDate = businessDate(auth.user?.tenant?.timezone);
      const startDate = `${endDate.slice(0, 7)}-01`;
      const empId = employeeId;
      const response = await fetch(
        `${API_BASE_URL}/attendance/summary/${empId}?start_date=${startDate}&end_date=${endDate}`,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );

      if (response.ok) {
        const data = (await response.json()) as AttendanceSummary;
        setAttendanceSummary(data);
      }
    } catch (err) {
      console.error('Failed to fetch attendance summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!auth.token || !auth.user) return;

    setChecking(true);
    setError(null);
    setSuccess(null);

    try {
      const today = businessDate(auth.user?.tenant?.timezone);
      const now = new Date().toISOString();
      const empId = employeeId;

      // Wrap in a promise to handle geolocation cleanly
      let latitude = null;
      let longitude = null;
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (geoError) {
          console.warn('Geolocation failed or denied, proceeding without coordinates:', geoError);
        }
      }

      const response = await fetch(`${API_BASE_URL}/attendance/check-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          employee_id: empId,
          attendance_date: today,
          check_in_time: now,
          latitude: latitude,
          longitude: longitude,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTodayAttendance(data);
        setAdjustmentInputs({
          check_in_time: toInputLocal(data.check_in_time),
          check_out_time: toInputLocal(data.check_out_time),
          status: data.status,
          notes: data.notes ?? '',
        });
        setSuccess(data.is_late ? `Checked in at ${new Date(data.check_in_time).toLocaleTimeString()} (Late by ${data.late_minutes} minutes)` : 'Checked in successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to check in');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setChecking(false);
    }
  }

  async function handleGeoCheckIn() {
    if (!auth.token || !auth.user) return;

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setChecking(true);
    setError(null);
    setSuccess(null);

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const response = await fetch(`${API_BASE_URL}/advanced-attendance/geo-attendance/check-in?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${auth.token}`,
          }
        });

        if (response.ok) {
          const data = await response.json();
          fetchTodayAttendance(); // Refresh to get the full record
          setSuccess('Geo-Location Check in successful!');
          setTimeout(() => setSuccess(null), 3000);
        } else {
          const error = await response.json();
          setError(error.detail || 'Failed to check in');
        }
      } catch {
        setError('Failed to connect to server');
      } finally {
        setChecking(false);
      }
    }, (err) => {
      setError('Failed to get location: ' + getErrorMessage(err));
      setChecking(false);
    });
  }

  async function handleStartBreak() {
    if (!auth.token || !auth.user || !todayAttendance) return;

    setChecking(true);
    setError(null);
    setSuccess(null);

    try {
      const today = businessDate(auth.user?.tenant?.timezone);
      const now = new Date().toISOString();
      const empId = employeeId;

      const response = await fetch(`${API_BASE_URL}/attendance/start-break`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          employee_id: empId,
          attendance_date: today,
          break_type: 'lunch',
          start_time: now,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTodayAttendance(data);
        setSuccess('Break started successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to start break');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setChecking(false);
    }
  }

  async function handleEndBreak() {
    if (!auth.token || !auth.user || !todayAttendance) return;

    setChecking(true);
    setError(null);
    setSuccess(null);

    try {
      const today = businessDate(auth.user?.tenant?.timezone);
      const now = new Date().toISOString();
      const empId = employeeId;

      const response = await fetch(`${API_BASE_URL}/attendance/end-break`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          employee_id: empId,
          attendance_date: today,
          end_time: now,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTodayAttendance(data);
        setSuccess('Break ended successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to end break');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setChecking(false);
    }
  }

  async function handleCheckOut() {
    if (!auth.token || !auth.user || !todayAttendance) return;

    setChecking(true);
    setError(null);
    setSuccess(null);

    try {
      const today = businessDate(auth.user?.tenant?.timezone);
      const now = new Date().toISOString();
      const empId = employeeId;

      let latitude = null;
      let longitude = null;
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (geoError) {
          console.warn('Geolocation failed or denied, proceeding without coordinates:', geoError);
        }
      }

      const response = await fetch(`${API_BASE_URL}/attendance/check-out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          employee_id: empId,
          attendance_date: today,
          check_out_time: now,
          latitude: latitude,
          longitude: longitude,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTodayAttendance(data);
        setAdjustmentInputs({
          check_in_time: toInputLocal(data.check_in_time),
          check_out_time: toInputLocal(data.check_out_time),
          status: data.status,
          notes: data.notes ?? '',
        });
        setSuccess(data.is_half_day ? 'Checked out - Half day marked' : 'Checked out successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const error = await response.json();
        setError(error.detail || 'Failed to check out');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setChecking(false);
    }
  }

  const formatTime = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString + 'T00:00:00').toLocaleDateString();
  };

  const toInputLocal = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const tzOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
  };

  const deriveAttendanceStatus = (record: AttendanceRecord) => {
    const status = record.status?.toLowerCase();
    if (status && status !== 'present') return status;
    if (record.is_half_day) return 'half-day';
    if (record.is_work_from_home) return 'work-from-home';
    if (record.is_late) return 'late';
    if (status) return status;
    if (record.check_in_time || record.check_out_time) return 'present';
    return 'absent';
  };

  const formatAttendanceStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'present':
        return 'Present';
      case 'late':
        return 'Late';
      case 'half-day':
        return 'Half Day';
      case 'work-from-home':
        return 'Work From Home';
      case 'holiday':
        return 'Holiday';
      case 'absent':
        return 'Absent';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const formatAttendanceRemark = (record: AttendanceRecord) => {
    const parts: string[] = [];
    const status = record.status?.toLowerCase();

    if (status === 'holiday') {
      parts.push('Holiday');
    }
    if (status === 'absent') {
      parts.push('Absent');
    }
    if (record.is_half_day) {
      parts.push('Half Day');
    }
    if (record.is_work_from_home) {
      parts.push('Work From Home');
    }
    if (record.is_late) {
      parts.push(`Late joined${record.late_minutes ? ` by ${record.late_minutes} min` : ''}`);
    }
    if (record.notes) {
      parts.push(`Note: ${record.notes}`);
    }

    if (parts.length === 0) {
      return formatAttendanceStatusLabel(record.status ? record.status : deriveAttendanceStatus(record));
    }

    return parts.join(' • ');
  };

  const calculateDuration = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn || !checkOut) return null;
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    if (diff <= 0) return null;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const statusSummary = {
    present: attendanceSummary?.present_days ?? 0,
    absent: attendanceSummary?.absent_days ?? 0,
    halfDay: attendanceSummary?.half_days ?? 0,
    workFromHome: attendanceSummary?.work_from_home_days ?? 0,
    late: attendanceSummary?.late_days ?? 0,
    holiday: (attendanceSummary?.records ?? []).filter((r) => r.status.toLowerCase() === 'holiday').length,
  };

  async function handleUpdateAttendance() {
    if (!auth.token || !auth.user || !todayAttendance) return;

    setAdjusting(true);
    setError(null);
    setSuccess(null);

    try {
      const payload: { check_in_time?: string; check_out_time?: string; status?: string; notes?: string } = {};
      if (adjustmentInputs.check_in_time) {
        payload.check_in_time = new Date(adjustmentInputs.check_in_time).toISOString();
      }
      if (adjustmentInputs.check_out_time) {
        payload.check_out_time = new Date(adjustmentInputs.check_out_time).toISOString();
      }
      if (adjustmentInputs.status) {
        payload.status = adjustmentInputs.status;
      }
      if (adjustmentInputs.notes) {
        payload.notes = adjustmentInputs.notes;
      }

      const response = await fetch(`${API_BASE_URL}/attendance/${todayAttendance.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update attendance');
      }

      const data = await response.json();
      setTodayAttendance(data);
      setAdjustmentInputs({
        check_in_time: toInputLocal(data.check_in_time),
        check_out_time: toInputLocal(data.check_out_time),
        status: data.status,
        notes: data.notes ?? '',
      });
      setSuccess('Attendance updated successfully');
      await fetchAttendanceSummary();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      setError(getErrorMessage(err) || 'Failed to update attendance');
    } finally {
      setAdjusting(false);
    }
  }

  const getStatusColor = (status?: string) => {
    const normalized = status?.toLowerCase() || 'absent';
    switch (normalized) {
      case 'present':
        return { bg: 'bg-brand-50', text: 'text-brand-600', border: 'border-brand-100' };
      case 'late':
        return { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' };
      case 'absent':
        return { bg: 'bg-error/10', text: 'text-error', border: 'border-error/20' };
      case 'half-day':
        return { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' };
      case 'work-from-home':
        return { bg: 'bg-info/10', text: 'text-info', border: 'border-info/20' };
      case 'holiday':
        return { bg: 'bg-info/10', text: 'text-info', border: 'border-info/20' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' };
    }
  };

  const attendanceStats = [
    { label: 'Today status', value: formatAttendanceStatusLabel(todayAttendance?.status ?? 'pending'), accent: 'text-brand-600' },
    { label: 'Check-in', value: todayAttendance ? formatTime(todayAttendance.check_in_time) : '—', accent: 'text-brand-600' },
    { label: 'Check-out', value: todayAttendance ? formatTime(todayAttendance.check_out_time) : '—', accent: 'text-warning' },
    { label: 'Worked hours', value: todayAttendance ? calculateDuration(todayAttendance.check_in_time, todayAttendance.check_out_time) ?? 'Pending' : '—', accent: 'text-brand-600' },
  ];

  if (auth.status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <LoadingState label="Loading attendance dashboard" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <LoadingState key={item} label="Loading stat card" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <LoadingState label="Loading check-in card" />
            <LoadingState label="Loading check-out card" />
          </div>
          <LoadingState label="Loading attendance table" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader title="Time & attendance" description="Keep track of your workday, breaks and attendance records." />

        {/* Alerts */}
        {error && <TailAdminAlert variant="error" onClose={() => setError(null)}>{error}</TailAdminAlert>}
        {!canMarkAttendance && <TailAdminAlert variant="warning">You do not have permission to mark attendance.</TailAdminAlert>}
        {success && <TailAdminAlert variant="success" onClose={() => setSuccess(null)}>{success}</TailAdminAlert>}

        {/* Top KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {attendanceStats.map((stat) => (
            <TailAdminCard key={stat.label} className="p-5 hover:shadow-theme-lg transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-muted">{stat.label}</p>
                  <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{stat.value}</p>
                </div>
                <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 ${stat.accent}`}>
                  <TailAdminIcon name="attendance" className="size-5" />
                </span>
              </div>
            </TailAdminCard>
          ))}
        </div>

        {/* Monthly Summary Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 mb-6">
          {[
            { label: 'Present', value: statusSummary.present, color: 'success' },
            { label: 'Half Day', value: statusSummary.halfDay, color: 'warning' },
            { label: 'Late', value: statusSummary.late, color: 'error' },
            { label: 'Absent', value: statusSummary.absent, color: 'light' },
            { label: 'WFH', value: statusSummary.workFromHome, color: 'info' },
            { label: 'Holiday', value: statusSummary.holiday, color: 'primary' },
          ].map((stat) => (
            <TailAdminCard key={stat.label} className="p-5">
              <p className="text-sm font-medium text-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{stat.value}</p>
            </TailAdminCard>
          ))}
        </div>

        {/* Action Cards (Check-In / Check-Out) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
          {/* Check In Card */}
          <TailAdminCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary flex items-center gap-2">
                <TailAdminIcon name="fingerprint" className="size-5 text-brand-600" />
                Check In
              </h3>
            </div>

            {todayAttendance?.check_in_time ? (
              <div className="space-y-3 mb-4">
                <div className="text-3xl font-semibold text-brand-600">{formatTime(todayAttendance.check_in_time)}</div>
                {todayAttendance.is_late && (
                  <TailAdminBadge color="warning" variant="light">Late by {todayAttendance.late_minutes} min</TailAdminBadge>
                )}
                <p className="text-sm text-muted">{formatDate(todayAttendance.attendance_date)}</p>
              </div>
            ) : (
              <div className="mb-4">
                <p className="text-muted text-center py-4">Ready to start your day?</p>
              </div>
            )}

            <div className="space-y-2">
              <TailAdminButton
                onClick={handleCheckIn}
                disabled={checking || !!todayAttendance?.check_in_time || !canMarkAttendance}
                className="w-full"
              >
                {checking ? 'Processing...' : 'Mark Check In (Network)'}
              </TailAdminButton>
              <TailAdminButton
                variant="outline"
                startIcon={<TailAdminIcon name="map-pin" className="size-4" />}
                onClick={handleGeoCheckIn}
                disabled={checking || !!todayAttendance?.check_in_time || !canMarkAttendance}
                className="w-full"
              >
                Geo-Location Check In (GPS)
              </TailAdminButton>
            </div>
          </TailAdminCard>

          {/* Check Out Card */}
          <TailAdminCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary flex items-center gap-2">
                <TailAdminIcon name="logout" className="size-5 text-error" />
                Check Out
              </h3>
            </div>

            {todayAttendance?.check_out_time ? (
              <div className="space-y-3 mb-4">
                <div className="text-3xl font-semibold text-error">{formatTime(todayAttendance.check_out_time)}</div>
                {todayAttendance.is_half_day && (
                  <TailAdminBadge color="warning" variant="light">Half Day Marked</TailAdminBadge>
                )}
              </div>
            ) : (
              <div className="mb-4">
                <p className="text-muted text-center py-4">
                  {todayAttendance?.breaks?.find((b) => !b.end_time) ? 'You are currently on break.' : 'You are currently punched in.'}
                </p>
              </div>
            )}

            <div className="space-y-2">
              {todayAttendance?.check_in_time && !todayAttendance?.check_out_time && (
                <TailAdminButton
                  variant="outline"
                  onClick={todayAttendance?.breaks?.find((b) => !b.end_time) ? handleEndBreak : handleStartBreak}
                  disabled={checking || !canMarkAttendance}
                  className="w-full"
                  startIcon={
                    todayAttendance?.breaks?.find((b) => !b.end_time)
                      ? <TailAdminIcon name="stop" className="size-4" />
                      : <TailAdminIcon name="coffee" className="size-4" />
                  }
                >
                  {todayAttendance?.breaks?.find((b) => !b.end_time) ? 'End Break' : 'Start Break'}
                </TailAdminButton>
              )}

              <TailAdminButton
                variant="primary"
                onClick={handleCheckOut}
                disabled={checking || !todayAttendance?.check_in_time || !!todayAttendance?.check_out_time || !!todayAttendance?.breaks?.find((b) => !b.end_time) || !canMarkAttendance}
                className="w-full"
              >
                {checking ? 'Processing...' : 'Mark Check Out'}
              </TailAdminButton>
            </div>
          </TailAdminCard>
        </div>

        {/* Adjust Attendance Time (for managers) */}
        {canAdjustAttendance && todayAttendance && (
          <TailAdminCard className="p-5 mb-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Adjust Attendance Time</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <TailAdminInput
                label="Check-in time"
                type="datetime-local"
                value={adjustmentInputs.check_in_time}
                onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, check_in_time: e.target.value }))}
              />
              <TailAdminInput
                label="Check-out time"
                type="datetime-local"
                value={adjustmentInputs.check_out_time}
                onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, check_out_time: e.target.value }))}
              />
              <TailAdminSelect
                label="Status"
                value={adjustmentInputs.status}
                onChange={(value: string) => setAdjustmentInputs((prev) => ({ ...prev, status: value }))}
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: formatAttendanceStatusLabel(s) }))}
              />
              <TailAdminInput
                label="Notes"
                value={adjustmentInputs.notes}
                onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </div>
            <div className="mt-4">
              <TailAdminButton onClick={handleUpdateAttendance} disabled={adjusting || !todayAttendance}>
                {adjusting ? 'Saving changes...' : 'Update attendance record'}
              </TailAdminButton>
            </div>
          </TailAdminCard>
        )}

        {/* Recent Attendance Table */}
        <TailAdminCard className="overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h3 className="text-lg font-semibold text-secondary">Monthly Attendance Log</h3>
          </div>

          {recentRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <TailAdminTable aria-label="Monthly attendance log">
                <TailAdminTableHead>
                  <TailAdminTableRow>
                    <TailAdminTableCell isHeader>Date</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Check In</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Check Out</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Breaks</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                    <TailAdminTableCell isHeader>Remark</TailAdminTableCell>
                    <TailAdminTableCell isHeader className="text-right">Late</TailAdminTableCell>
                  </TailAdminTableRow>
                </TailAdminTableHead>
                <TailAdminTableBody>
                  {recentRecords.map((record) => {
                    const recordStatus = deriveAttendanceStatus(record);
                    const colors = getStatusColor(recordStatus);
                    return (
                      <TailAdminTableRow key={record.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <TailAdminTableCell className="font-medium text-secondary">{formatDate(record.attendance_date)}</TailAdminTableCell>
                        <TailAdminTableCell>
                          <div className="flex items-center gap-1.5">
                            <span>{formatTime(record.check_in_time)}</span>
                            {record.check_in_latitude && (
                              <TailAdminTooltip content={`Lat: ${record.check_in_latitude}, Lng: ${record.check_in_longitude}`}>
                                <TailAdminIcon name="map-pin" className="size-4 text-brand-600" />
                              </TailAdminTooltip>
                            )}
                          </div>
                        </TailAdminTableCell>
                        <TailAdminTableCell>
                          <div className="flex items-center gap-1.5">
                            <span>{formatTime(record.check_out_time)}</span>
                            {record.check_out_latitude && (
                              <TailAdminTooltip content={`Lat: ${record.check_out_latitude}, Lng: ${record.check_out_longitude}`}>
                                <TailAdminIcon name="map-pin" className="size-4 text-brand-600" />
                              </TailAdminTooltip>
                            )}
                          </div>
                        </TailAdminTableCell>
                        <TailAdminTableCell>
                          {record.breaks && record.breaks.length > 0 ? (
                            <TailAdminTooltip
                              content={
                                record.breaks.map((b) =>
                                  `${b.break_type}: ${formatTime(b.start_time)} - ${b.end_time ? formatTime(b.end_time) : 'Ongoing'}`
                                ).join('\n')
                              }
                            >
                              <TailAdminBadge variant="light" color="primary">{record.breaks.length} breaks</TailAdminBadge>
                            </TailAdminTooltip>
                          ) : (
                            '-'
                          )}
                        </TailAdminTableCell>
                        <TailAdminTableCell>
                          <TailAdminBadge
                            color={colors.text.replace('text-', '') as 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark'}
                            variant="light"
                          >
                            {formatAttendanceStatusLabel(record.status ? record.status : deriveAttendanceStatus(record))}
                          </TailAdminBadge>
                        </TailAdminTableCell>
                        <TailAdminTableCell className="max-w-xs">
                          {formatAttendanceRemark(record)}
                        </TailAdminTableCell>
                        <TailAdminTableCell className="text-right">
                          {record.is_late ? `${record.late_minutes} min` : '-'}
                        </TailAdminTableCell>
                      </TailAdminTableRow>
                    );
                  })}
                </TailAdminTableBody>
              </TailAdminTable>
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <TailAdminIcon name="attendance" className="mx-auto mb-3 size-12 text-gray-300 dark:text-gray-600" />
              <p className="font-semibold text-secondary mb-1">No attendance records found</p>
              <p className="text-muted">Check in to populate your timeline and attendance analytics.</p>
            </div>
          )}
        </TailAdminCard>
      </div>
    </div>
  );
}