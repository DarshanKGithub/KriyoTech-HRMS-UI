'use client';

import type { ReimbursementPublic } from '@/types/api.generated';

import { notify } from '@/lib/feedback';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useState, useEffect, useMemo } from 'react';
import { Box, Card, CardContent, Typography, Stack, CircularProgress, Button, TextField, Grid, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableHead, TableRow, TableCell, TableBody, Chip } from '@mui/material';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AddIcon from '@mui/icons-material/Add';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useAuth } from '@/components/auth/AuthContext';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';

const API_BASE = getApiBaseUrl();

const commonCardStyles = {
  borderRadius: '10px',
  boxShadow: '0 2px 12px rgba(23, 43, 39, 0.045)',
  bgcolor: '#ffffff',
  height: '100%',


};

export default function ReimbursementPage() {
  const { token, user, status } = useAuth();
  const router = useRouter();
  const [reimbursements, setReimbursements] = useState<ReimbursementPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [openReimModal, setOpenReimModal] = useState(false);
  const [reimForm, setReimForm] = useState({ expense_type: 'Travel', amount: 0, description: '' });

  useEffect(() => {
    if (status === 'ready' && !user) {
      router.push('/login');
      return;
    }
    if (token && user) {
      fetchReimbursements();
    }
  }, [status, token, user, router]);

  async function fetchReimbursements() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/financials/reimbursements`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        setReimbursements(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function applyReimbursement() {
    try {
      const res = await fetch(`${API_BASE}/financials/reimbursements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(reimForm)
      });
      if (res.ok) {
        setOpenReimModal(false);
        setReimForm({ expense_type: 'Travel', amount: 0, description: '' });
        fetchReimbursements();
      } else {
        notify('Failed to submit reimbursement');
      }
    } catch  {
      notify('Network error');
    }
  }

  const kpiStats = useMemo(() => {
    const pendingCount = reimbursements.filter(r => r.status === 'Pending').length;
    const approvedAmount = reimbursements.filter(r => r.status === 'Approved').reduce((acc, r) => acc + (r.amount || 0), 0);
    const rejectedCount = reimbursements.filter(r => r.status === 'Rejected').length;
    return { pendingCount, approvedAmount, rejectedCount };
  }, [reimbursements]);

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Breadcrumbs />
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#172b27', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ReceiptIcon sx={{ color: '#17634f' }} />
          Reimbursements
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenReimModal(true)}
          sx={{ bgcolor: '#17634f', textTransform: 'none', fontWeight: 700, borderRadius: 2, boxShadow: 'none', '&:hover': { bgcolor: '#124d3e', boxShadow: 'none' } }}
        >
          Claim Reimbursement
        </Button>
      </Stack>

      {/* KPI Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ width: 56, height: 56, borderRadius: 3, bgcolor: 'rgba(147, 98, 0, 0.12)', color: '#936200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PendingActionsIcon fontSize="large" />
              </Box>
              <Box>
                <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>Pending Claims</Typography>
                <Typography sx={{ color: '#172b27', fontSize: '1.5rem', fontWeight: 700 }}>{kpiStats.pendingCount}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ width: 56, height: 56, borderRadius: 3, bgcolor: 'rgba(23, 99, 79, 0.12)', color: '#17634f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircleIcon fontSize="large" />
              </Box>
              <Box>
                <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>Approved Amount</Typography>
                <Typography sx={{ color: '#172b27', fontSize: '1.5rem', fontWeight: 700 }}>₹{kpiStats.approvedAmount.toLocaleString()}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={commonCardStyles}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ width: 56, height: 56, borderRadius: 3, bgcolor: 'rgba(180, 35, 56, 0.12)', color: '#b42338', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CancelIcon fontSize="large" />
              </Box>
              <Box>
                <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>Rejected Claims</Typography>
                <Typography sx={{ color: '#172b27', fontSize: '1.5rem', fontWeight: 700 }}>{kpiStats.rejectedCount}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ ...commonCardStyles, p: 1 }}>
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#17634f' }} />
            </Box>
          ) : reimbursements.length === 0 ? (
             <Box sx={{ textAlign: 'center', py: 10 }}>
              <ReceiptIcon sx={{ fontSize: 48, color: '#cbd8d0', mb: 2 }} />
              <Typography sx={{ color: '#52645e', fontWeight: 600 }}>No reimbursement claims found.</Typography>
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f7f5' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#52645e', borderBottom: 'none', borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>Expense Type</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#52645e', borderBottom: 'none' }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#52645e', borderBottom: 'none' }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#52645e', borderBottom: 'none' }}>Applied On</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#52645e', borderBottom: 'none', borderTopRightRadius: 12, borderBottomRightRadius: 12 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reimbursements.map(r => (
                  <TableRow key={r.id} sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f5f7f5' }, transition: 'background-color 0.2s' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#172b27', borderBottom: '1px solid #edf4ef' }}>{r.expense_type}</TableCell>
                    <TableCell sx={{ color: '#52645e', fontWeight: 500, borderBottom: '1px solid #edf4ef', maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.description || '-'}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#172b27', borderBottom: '1px solid #edf4ef' }}>₹{r.amount?.toLocaleString()}</TableCell>
                    <TableCell sx={{ color: '#52645e', fontWeight: 500, borderBottom: '1px solid #edf4ef' }}>{new Date(r.applied_on).toLocaleDateString()}</TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #edf4ef' }}>
                       <Chip
                        label={r.status}
                        size="small"
                        sx={{
                          bgcolor: r.status === 'Approved' ? 'rgba(23, 99, 79, 0.15)' : r.status === 'Pending' ? 'rgba(147, 98, 0, 0.15)' : 'rgba(180, 35, 56, 0.15)',
                          color: r.status === 'Approved' ? '#17634f' : r.status === 'Pending' ? '#d97706' : '#dc2626',
                          fontWeight: 700,
                          borderRadius: '8px'
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={openReimModal} onClose={() => setOpenReimModal(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, color: '#172b27' }}>Claim Reimbursement</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField label="Expense Type" fullWidth value={reimForm.expense_type} onChange={e => setReimForm({...reimForm, expense_type: e.target.value})} placeholder="e.g. Travel, Internet" />
            <TextField label="Amount (₹)" type="number" fullWidth value={reimForm.amount} onChange={e => setReimForm({...reimForm, amount: parseFloat(e.target.value) || 0})} />
            <TextField label="Description" fullWidth multiline rows={3} value={reimForm.description} onChange={e => setReimForm({...reimForm, description: e.target.value})} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, px: 3 }}>
          <Button onClick={() => setOpenReimModal(false)} sx={{ color: '#52645e', fontWeight: 600 }}>Cancel</Button>
          <Button variant="contained" onClick={applyReimbursement} sx={{ bgcolor: '#17634f', textTransform: 'none', fontWeight: 700, borderRadius: 2, boxShadow: 'none' }}>Submit Claim</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
