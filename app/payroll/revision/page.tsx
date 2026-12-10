'use client';

import type { SalaryHistoryItem } from '@/types/api.generated';

import { apiFetch as fetch } from '@/lib/apiBase';

import React from 'react';
import { Box, Card, CardContent, Typography, Stack, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { getApiBaseUrl } from '@/lib/apiBase';

const API_BASE_URL = getApiBaseUrl();

const commonCardStyles = {
  borderRadius: '10px',
  boxShadow: '0 2px 12px rgba(23, 43, 39, 0.045)',
  bgcolor: '#ffffff',
  height: '100%',


};

export default function SalaryRevisionPage() {
  const { token, status } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['salaryHistory', 1, 10],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/payroll/salary-history?page=1&size=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to load salary history');
      return response.json();
    },
    enabled: status === 'ready' && !!token,
  });

  const salaryHistory = data?.items ?? [];

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Breadcrumbs />
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#262e89', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoGraphIcon sx={{ color: '#465fff' }} />
          Salary Revision History
        </Typography>
      </Stack>

      <Card sx={{ ...commonCardStyles, p: 1 }}>
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          {isLoading ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography sx={{ color: '#667085' }}>Loading salary revision history...</Typography>
            </Box>
          ) : error ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography sx={{ color: '#f04438' }}>Unable to load salary revision history.</Typography>
            </Box>
          ) : salaryHistory.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography sx={{ color: '#667085' }}>No salary revisions are available for your account.</Typography>
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f7f5' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#667085', borderBottom: 'none', borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }}>Effective Date</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#667085', borderBottom: 'none' }}>Base Salary</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#667085', borderBottom: 'none' }}>Grade</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#667085', borderBottom: 'none', borderTopRightRadius: 12, borderBottomRightRadius: 12 }}>Change Reason</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {salaryHistory.map((revision: SalaryHistoryItem) => (
                  <TableRow key={revision.id} sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f5f7f5' }, transition: 'background-color 0.2s' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#262e89', borderBottom: '1px solid #edf4ef' }}>{new Date(revision.effective_from).toLocaleDateString()}</TableCell>
                    <TableCell sx={{ color: '#667085', fontWeight: 500, borderBottom: '1px solid #edf4ef' }}>₹{revision.base_salary.toLocaleString()}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#262e89', borderBottom: '1px solid #edf4ef' }}>{revision.grade || 'N/A'}</TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #edf4ef' }}>{revision.reason_for_change || 'Salary update'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

        </CardContent>
      </Card>
    </Box>
  );
}
