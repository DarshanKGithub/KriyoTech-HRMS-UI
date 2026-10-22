'use client';
import { PageHeader } from '@/components/common/PageHeader';

import { getErrorMessage } from '@/lib/api';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';

import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';

import LogoutIcon from '@mui/icons-material/Logout';


import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import PinDropIcon from '@mui/icons-material/PinDrop';
import { useAuth } from '@/components/auth/AuthContext';
import { useEmployeeId } from '@/components/auth/useEmployeeId';
import { usePermissions } from '@/components/auth/usePermissions';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';

const API_BASE_URL = getApiBaseUrl();

const commonCardStyles = {
  borderRadius: '20px',
  boxShadow: '0 4px 24px -12px rgba(32, 56, 47, 0.12)',
  bgcolor: '#ffffff',
  height: '100%',


};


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
      const today = new Date().toISOString().split('T')[0];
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
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
      const endDate = today.toISOString().split('T')[0];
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
      const today = new Date().toISOString().split('T')[0];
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
      const today = new Date().toISOString().split('T')[0];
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
      const today = new Date().toISOString().split('T')[0];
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
      const today = new Date().toISOString().split('T')[0];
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
        return { bg: 'rgba(23, 99, 79, 0.1)', text: '#17634f' };
      case 'late':
        return { bg: 'rgba(251, 191, 36, 0.12)', text: '#ca8a04' };
      case 'absent':
        return { bg: 'rgba(180, 35, 56, 0.1)', text: '#b42338' };
      case 'half-day':
        return { bg: 'rgba(147, 98, 0, 0.1)', text: '#936200' };
      case 'work-from-home':
        return { bg: 'rgba(59, 130, 246, 0.1)', text: '#17634f' };
      case 'holiday':
        return { bg: 'rgba(14, 165, 233, 0.1)', text: '#0369a1' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.1)', text: '#52645e' };
    }
  };

  const attendanceStats = [
    { label: 'Today status', value: formatAttendanceStatusLabel(todayAttendance?.status ?? 'pending'), accent: '#17634f' },
    { label: 'Check-in', value: todayAttendance ? formatTime(todayAttendance.check_in_time) : '—', accent: '#17634f' },
    { label: 'Check-out', value: todayAttendance ? formatTime(todayAttendance.check_out_time) : '—', accent: '#936200' },
    { label: 'Worked hours', value: todayAttendance ? formatAttendanceStatusLabel(calculateDuration(todayAttendance.check_in_time, todayAttendance.check_out_time) ?? 'Pending') : '—', accent: '#17634f' },
  ];

  if (auth.status === 'loading' || loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7f5', p: { xs: 2, md: 4 } }}>
        <Box sx={{ mx: 'auto', maxWidth: 1120 }}>
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 4 }} />
            <Grid container spacing={3}>
              {[1, 2, 3].map((item) => (
                <Grid item xs={12} sm={4} key={item}>
                  <Skeleton variant="rounded" height={120} sx={{ borderRadius: 4 }} />
                </Grid>
              ))}
            </Grid>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={220} sx={{ borderRadius: 4 }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={220} sx={{ borderRadius: 4 }} />
              </Grid>
            </Grid>
            <Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} />
          </Stack>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Breadcrumbs />

      <PageHeader title="Time & attendance" description="Keep track of your workday, breaks and attendance records." />

      <Stack spacing={4}>
        {/* Soft UI Hero Banner */}
        {/* Top KPIs */}
        <Grid container spacing={3}>
          {attendanceStats.map((stat) => (
            <Grid item xs={12} sm={4} key={stat.label}>
              <Card sx={{ ...commonCardStyles, '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 32px rgba(0,0,0,0.04)' } }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</Typography>
                  <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: stat.accent }}>{stat.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Alerts */}
        {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}
        {!canMarkAttendance && <Alert severity="warning" sx={{ borderRadius: 2 }}>You do not have permission to mark attendance.</Alert>}
        {success && <Alert severity="success" sx={{ borderRadius: 2 }}>{success}</Alert>}

        <Grid container spacing={3} sx={{ mb: 0 }}>
          {[
            { label: 'Present', value: statusSummary.present, color: '#17634f' },
            { label: 'Half Day', value: statusSummary.halfDay, color: '#936200' },
            { label: 'Late', value: statusSummary.late, color: '#b42338' },
            { label: 'Absent', value: statusSummary.absent, color: '#52645e' },
            { label: 'WFH', value: statusSummary.workFromHome, color: '#17634f' },
            { label: 'Holiday', value: statusSummary.holiday, color: '#0f766e' },
          ].map((stat) => (
            <Grid item xs={12} sm={6} md={4} key={stat.label}>
              <Card sx={{ ...commonCardStyles, '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 32px rgba(0,0,0,0.04)' } }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</Typography>
                  <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: stat.color }}>{stat.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Action Cards (Check-In / Check-Out) */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={commonCardStyles}>
              <CardContent sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography sx={{ color: '#172b27', fontWeight: 700, fontSize: '1.1rem' }}>Check In</Typography>
                  <FingerprintIcon sx={{ color: '#17634f', opacity: 0.2, fontSize: 32 }} />
                </Box>

                {todayAttendance?.check_in_time ? (
                  <Stack spacing={1.5} sx={{ mb: 4, flex: 1 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: '#17634f', letterSpacing: '-0.02em' }}>
                      {formatTime(todayAttendance.check_in_time)}
                    </Typography>
                    {todayAttendance.is_late && (
                      <Chip
                        label={`Late by ${todayAttendance.late_minutes} min`}
                        sx={{ bgcolor: 'rgba(147, 98, 0, 0.1)', color: '#936200', width: 'fit-content', fontWeight: 700 }}
                      />
                    )}
                    <Typography sx={{ color: '#52645e', fontWeight: 600 }}>
                      {formatDate(todayAttendance.attendance_date)}
                    </Typography>
                  </Stack>
                ) : (
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', mb: 4 }}>
                    <Typography sx={{ color: '#82948c', fontSize: '1.1rem', fontWeight: 500 }}>Ready to start your day?</Typography>
                  </Box>
                )}

                <Stack spacing={2} sx={{ mt: 'auto' }}>
                  <Button
                    variant="contained"
                    onClick={handleCheckIn}
                    disabled={checking || !!todayAttendance?.check_in_time || !canMarkAttendance}
                    sx={{
                      py: 1.5,
                      borderRadius: 2,
                      bgcolor: '#17634f',
                      fontWeight: 700,
                      fontSize: '1rem',
                      boxShadow: '0 4px 12px rgba(23, 99, 79, 0.2)',
                      '&:hover': { bgcolor: '#17634f' }
                    }}
                    fullWidth
                  >
                    {checking ? 'Processing...' : 'Mark Check In (Network)'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PinDropIcon />}
                    onClick={handleGeoCheckIn}
                    disabled={checking || !!todayAttendance?.check_in_time || !canMarkAttendance}
                    sx={{
                      py: 1.2,
                      borderRadius: 2,
                      borderColor: '#dce5e0',
                      color: '#52645e',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#f5f7f5', borderColor: '#cbd8d0' }
                    }}
                    fullWidth
                  >
                    Geo-Location Check In (GPS)
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={commonCardStyles}>
              <CardContent sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography sx={{ color: '#172b27', fontWeight: 700, fontSize: '1.1rem' }}>Check Out</Typography>
                  <LogoutIcon sx={{ color: '#b42338', opacity: 0.2, fontSize: 32 }} />
                </Box>

                {todayAttendance?.check_out_time ? (
                  <Stack spacing={1.5} sx={{ mb: 4, flex: 1 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: '#b42338', letterSpacing: '-0.02em' }}>
                      {formatTime(todayAttendance.check_out_time)}
                    </Typography>
                    {todayAttendance.is_half_day && (
                      <Chip
                        label="Half Day Marked"
                        sx={{ bgcolor: 'rgba(147, 98, 0, 0.1)', color: '#936200', width: 'fit-content', fontWeight: 700 }}
                      />
                    )}
                  </Stack>
                ) : (
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', mb: 4 }}>
                    <Typography sx={{ color: '#82948c', fontSize: '1.1rem', fontWeight: 500 }}>
                      {todayAttendance?.breaks?.find((b) => !b.end_time) ? 'You are currently on break.' : 'You are currently punched in.'}
                    </Typography>
                  </Box>
                )}

                <Stack spacing={2} sx={{ mt: 'auto' }}>
                  {todayAttendance?.check_in_time && !todayAttendance?.check_out_time && (
                    <Button
                      variant="outlined"
                      onClick={todayAttendance?.breaks?.find((b) => !b.end_time) ? handleEndBreak : handleStartBreak}
                      disabled={checking || !canMarkAttendance}
                      sx={{
                        py: 1.2,
                        borderRadius: 2,
                        borderColor: todayAttendance?.breaks?.find((b) => !b.end_time) ? '#936200' : '#245f92',
                        color: todayAttendance?.breaks?.find((b) => !b.end_time) ? '#936200' : '#245f92',
                        fontWeight: 700,
                        '&:hover': { bgcolor: todayAttendance?.breaks?.find((b) => !b.end_time) ? 'rgba(147, 98, 0, 0.1)' : 'rgba(59, 130, 246, 0.1)' }
                      }}
                      fullWidth
                    >
                      {todayAttendance?.breaks?.find((b) => !b.end_time) ? 'End Break' : 'Start Break'}
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    onClick={handleCheckOut}
                    disabled={checking || !todayAttendance?.check_in_time || !!todayAttendance?.check_out_time || !!todayAttendance?.breaks?.find((b) => !b.end_time) || !canMarkAttendance}
                    sx={{
                      py: 1.5,
                      borderRadius: 2,
                      bgcolor: '#b42338',
                      fontWeight: 700,
                      fontSize: '1rem',
                      boxShadow: '0 4px 12px rgba(180, 35, 56, 0.2)',
                      '&:hover': { bgcolor: '#dc2626' }
                    }}
                    fullWidth
                  >
                    {checking ? 'Processing...' : 'Mark Check Out'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {canAdjustAttendance && todayAttendance && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card sx={commonCardStyles}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#172b27', mb: 2 }}>Adjust Attendance Time</Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Check-in time"
                        type="datetime-local"
                        value={adjustmentInputs.check_in_time}
                        onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, check_in_time: e.target.value }))}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Check-out time"
                        type="datetime-local"
                        value={adjustmentInputs.check_out_time}
                        onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, check_out_time: e.target.value }))}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        label="Status"
                        select
                        fullWidth
                        value={adjustmentInputs.status}
                        onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, status: e.target.value }))}
                        InputLabelProps={{ shrink: true }}
                      >
                        {['present', 'half-day', 'work-from-home', 'holiday', 'absent'].map((status) => (
                          <MenuItem key={status} value={status}>
                            {formatAttendanceStatusLabel(status)}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <TextField
                        label="Notes"
                        value={adjustmentInputs.notes}
                        onChange={(e) => setAdjustmentInputs((prev) => ({ ...prev, notes: e.target.value }))}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleUpdateAttendance}
                        disabled={adjusting || !todayAttendance}
                        sx={{ borderRadius: 2, py: 1.5, fontWeight: 700, fontSize: '1rem' }}
                      >
                        {adjusting ? 'Saving changes...' : 'Update attendance record'}
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Recent Attendance Table */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card sx={commonCardStyles}>
              <CardContent sx={{ p: 4, pb: '32px !important' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#172b27', mb: 2 }}>
                  Monthly Attendance Log
                </Typography>

                {recentRecords.length > 0 ? (
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 600 }}>
                      <TableHead>
                        <TableRow sx={{ '& th': { borderBottom: '1px solid #edf4ef', py: 2 } }}>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Date</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Check In</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Check Out</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Breaks</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase' }}>Remark</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#52645e', fontSize: '0.85rem', textTransform: 'uppercase', align: 'right' }}>Late</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentRecords.map((record) => {
                          const recordStatus = deriveAttendanceStatus(record);
                          const colors = getStatusColor(recordStatus);
                          return (
                            <TableRow key={record.id} sx={{ '& td': { borderBottom: '1px solid #f5f7f5', py: 2.5 } }}>
                              <TableCell sx={{ color: '#172b27', fontWeight: 600 }}>{formatDate(record.attendance_date)}</TableCell>
                              <TableCell sx={{ color: '#52645e', fontWeight: 500 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  {formatTime(record.check_in_time)}
                                  {record.check_in_latitude && (
                                    <Tooltip title={`Lat: ${record.check_in_latitude}, Lng: ${record.check_in_longitude}`}>
                                      <PinDropIcon sx={{ fontSize: '1rem', color: '#17634f' }} />
                                    </Tooltip>
                                  )}
                                </Box>
                              </TableCell>
                              <TableCell sx={{ color: '#52645e', fontWeight: 500 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  {formatTime(record.check_out_time)}
                                  {record.check_out_latitude && (
                                    <Tooltip title={`Lat: ${record.check_out_latitude}, Lng: ${record.check_out_longitude}`}>
                                      <PinDropIcon sx={{ fontSize: '1rem', color: '#17634f' }} />
                                    </Tooltip>
                                  )}
                                </Box>
                              </TableCell>
                              <TableCell sx={{ color: '#52645e', fontWeight: 500 }}>
                                {record.breaks && record.breaks.length > 0 ? (
                                  <Tooltip title={
                                    record.breaks.map(b =>
                                      `${b.break_type}: ${formatTime(b.start_time)} - ${b.end_time ? formatTime(b.end_time) : 'Ongoing'}`
                                    ).join('\n')
                                  } style={{ whiteSpace: 'pre-line' }}>
                                    <Chip label={`${record.breaks.length} breaks`} size="small" variant="outlined" />
                                  </Tooltip>
                                ) : '-'}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={formatAttendanceStatusLabel(record.status ? record.status : deriveAttendanceStatus(record))}
                                  size="small"
                                  sx={{
                                    bgcolor: colors.bg,
                                    color: colors.text,
                                    fontWeight: 700,
                                    px: 1
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ color: '#52645e', fontWeight: 500, maxWidth: 280, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                {formatAttendanceRemark(record)}
                              </TableCell>
                              <TableCell align="right" sx={{ color: '#52645e', fontWeight: 500 }}>
                                {record.is_late ? `${record.late_minutes} min` : '-'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </Box>
                ) : (
                  <Box sx={{ py: 6, textAlign: 'center' }}>
                    <InsightsRoundedIcon sx={{ fontSize: 48, color: '#cbd8d0', mb: 2 }} />
                    <Typography sx={{ color: '#172b27', fontWeight: 700, mb: 1, fontSize: '1.1rem' }}>No attendance records found</Typography>
                    <Typography sx={{ color: '#52645e' }}>Check in to populate your timeline and attendance analytics.</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
}
