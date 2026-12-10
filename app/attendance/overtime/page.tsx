'use client';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import MoreTimeIcon from '@mui/icons-material/MoreTime';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';

const API_BASE = getApiBaseUrl();

const commonCardStyles = {
  borderRadius: '10px',
  boxShadow: '0 2px 12px rgba(23, 43, 39, 0.045)',
  bgcolor: '#ffffff',
  height: '100%',


};

interface OvertimeRequest {
  id: string;
  employee_id: string;
  attendance_id?: string;
  date: string;
  hours: number;
  reason?: string;
  status: string;
  approver_id?: string;
  created_at: string;
  updated_at: string;
}

interface PaginatedResponse {
  items: OvertimeRequest[];
  total: number;
  page: number;
  size: number;
}

export default function OvertimePage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<OvertimeRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    date: '',
    hours: '',
    reason: '',
  });

  useEffect(() => {
    if (token) {
      fetchOvertimeRequests();
    }
  }, [token, page]);

  async function fetchOvertimeRequests() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/advanced-attendance/overtime-requests?page=${page}&size=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data: PaginatedResponse = await res.json();
        setRequests(data.items);
        setTotal(data.total);
      }
    } catch  {
      setError('Failed to load overtime requests');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.date || !formData.hours) {
      setError('Please fill required fields');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/advanced-attendance/overtime-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          employee_id: user?.id,
          date: formData.date,
          hours: parseFloat(formData.hours),
          reason: formData.reason || null,
        }),
      });

      if (res.ok) {
        setSuccess('Overtime request created');
        setOpenModal(false);
        setFormData({ date: '', hours: '', reason: '' });
        await fetchOvertimeRequests();
      } else {
        const err = await res.json();
        setError(err.detail || 'Failed to create request');
      }
    } catch  {
      setError('Network error');
    }
  }

  async function handleApprove(id: string) {
    setApproving(id);
    try {
      const res = await fetch(`${API_BASE}/advanced-attendance/overtime-requests/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSuccess('Overtime approved');
        await fetchOvertimeRequests();
      }
    } finally {
      setApproving(null);
    }
  }

  async function handleReject(id: string) {
    setApproving(id);
    try {
      const res = await fetch(`${API_BASE}/advanced-attendance/overtime-requests/${id}/reject`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSuccess('Overtime rejected');
        await fetchOvertimeRequests();
      }
    } finally {
      setApproving(null);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return { bg: 'rgba(247, 144, 9, 0.1)', text: '#f79009' };
      case 'approved':
        return { bg: 'rgba(70, 95, 255, 0.1)', text: '#465fff' };
      case 'rejected':
        return { bg: 'rgba(240, 68, 56, 0.1)', text: '#f04438' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.1)', text: '#667085' };
    }
  };

  const totalOvertimeHours = requests.reduce((acc, curr) => acc + curr.hours, 0);
  const pendingRequests = requests.filter(req => req.status.toLowerCase() === 'pending').length;

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Breadcrumbs />
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#262e89', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1 }}>
          <MoreTimeIcon sx={{ color: '#465fff' }} />
          Overtime Requests
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenModal(true)}
          sx={{
            bgcolor: '#465fff',
            textTransform: 'none',
            fontWeight: 700,
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(70, 95, 255, 0.2)',
            '&:hover': { bgcolor: '#3641f5' }
          }}
        >
          Request Overtime
        </Button>
      </Stack>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ color: '#667085', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Requests</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: '#465fff' }}>{total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ color: '#667085', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Overtime Hours</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: '#465fff' }}>{totalOvertimeHours.toFixed(1)}h</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ color: '#667085', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending Approvals</Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: '#f79009' }}>{pendingRequests}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}

      <Card sx={commonCardStyles}>
        <CardContent sx={{ p: 0 }}>
          {loading && requests.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#465fff' }} />
            </Box>
          ) : requests.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <MoreTimeIcon sx={{ fontSize: 48, color: '#cbd8d0', mb: 2 }} />
              <Typography sx={{ color: '#262e89', fontWeight: 700, mb: 1, fontSize: '1.1rem' }}>No overtime requests found</Typography>
              <Typography sx={{ color: '#667085' }}>Click &apos;Request Overtime&apos; to log extra hours.</Typography>
            </Box>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead sx={{ bgcolor: '#f5f7f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: '#667085', textTransform: 'uppercase', fontSize: '0.8rem' }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#667085', textTransform: 'uppercase', fontSize: '0.8rem' }}>Hours</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#667085', textTransform: 'uppercase', fontSize: '0.8rem' }}>Reason</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#667085', textTransform: 'uppercase', fontSize: '0.8rem' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#667085', textTransform: 'uppercase', fontSize: '0.8rem', align: 'right' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {requests.map((req) => {
                    const colors = getStatusColor(req.status);
                    return (
                      <TableRow key={req.id} sx={{ '& td': { borderBottom: '1px solid #edf4ef', py: 2.5 } }}>
                        <TableCell sx={{ fontWeight: 600, color: '#262e89' }}>{new Date(req.date).toLocaleDateString()}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#262e89' }}>{req.hours}h</TableCell>
                        <TableCell sx={{ color: '#667085', fontWeight: 500 }}>{req.reason || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={req.status}
                            size="small"
                            sx={{
                              bgcolor: colors.bg,
                              color: colors.text,
                              fontWeight: 700,
                              px: 1
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          {req.status === 'Pending' ? (
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button
                                size="small"
                                variant="contained"
                                startIcon={<ThumbUpIcon sx={{ fontSize: '1.1rem !important' }} />}
                                onClick={() => handleApprove(req.id)}
                                disabled={approving === req.id}
                                sx={{ bgcolor: '#465fff', boxShadow: 'none', px: 1.5, py: 0.5, borderRadius: 1.5, minWidth: 0, textTransform: 'none', fontWeight: 600 }}
                              >
                                Approve
                              </Button>
                              <Button
                                size="small"
                                variant="contained"
                                startIcon={<ThumbDownIcon sx={{ fontSize: '1.1rem !important' }} />}
                                onClick={() => handleReject(req.id)}
                                disabled={approving === req.id}
                                sx={{ bgcolor: '#f04438', boxShadow: 'none', px: 1.5, py: 0.5, borderRadius: 1.5, minWidth: 0, textTransform: 'none', fontWeight: 600 }}
                              >
                                Reject
                              </Button>
                            </Stack>
                          ) : (
                            <Typography sx={{ color: '#98a2b3', fontSize: '0.85rem', fontWeight: 500 }}>Processed</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#262e89', fontSize: '1.25rem' }}>Request Overtime</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: '#f8faf9'
                }
              }}
            />
            <TextField
              label="Hours"
              type="number"
              inputProps={{ step: 0.5, min: 0.5 }}
              fullWidth
              value={formData.hours}
              onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: '#f8faf9'
                }
              }}
            />
            <TextField
              label="Reason (Optional)"
              fullWidth
              multiline
              rows={3}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: '#f8faf9'
                }
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenModal(false)} sx={{ textTransform: 'none', fontWeight: 600, color: '#667085' }}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: '#465fff', textTransform: 'none', fontWeight: 700, borderRadius: 2, px: 3, '&:hover': { bgcolor: '#3641f5' } }}
          >
            Submit Request
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
