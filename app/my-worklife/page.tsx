'use client';

import type { Route } from 'next';

import type { LeaveRequestPublic } from '@/types/api.generated';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';

import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';


import HourglassTopIcon from '@mui/icons-material/HourglassTop';

const commonCardStyles = {
  borderRadius: '10px',
  boxShadow: '0 2px 12px rgba(23, 43, 39, 0.045)',
  bgcolor: '#ffffff',
  height: '100%',


};


export default function MyWorklifePage() {
  const auth = useAuth();
  const user = auth.user;

  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequestPublic[]>([]);

  useEffect(() => {
    async function fetchPendingLeaves() {
      if (!user || !auth.token) return;
      let endpoint = '';
      if (user.role === 'Manager') {
         endpoint = '/leave/requests/team?status=pending_all';
      } else if (['HR', 'Admin', 'CEO'].includes(user.role)) {
         endpoint = '/leave/requests?status=pending_all';
      } else {
         return; // employee does not approve leaves
      }

      try {
        const res = await apiFetch(buildApiUrl(endpoint), {
          headers: { Authorization: `Bearer ${auth.token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPendingLeaves(data.items || []);
        }
      } catch (e) {
        console.error(e);
      }
    }
    if (auth.status === 'ready' && auth.token) {
       fetchPendingLeaves();
    }
  }, [auth.status, auth.token, user]);

  const quickLinks = [
    { label: 'Attendance', href: '/attendance', description: 'Clock in, clock out, and review time.', icon: <AccessTimeIcon />, color: '#465fff', bg: '#dcfce7' },
    { label: 'Leaves', href: '/leaves', description: 'Apply for leave and track balances.', icon: <FlightTakeoffIcon />, color: '#f79009', bg: '#fef3c7' },
    { label: 'Engage', href: '/engage', description: 'Catch up on announcements and tickets.', icon: <CampaignOutlinedIcon />, color: '#465fff', bg: '#dde9ff' },
    { label: 'To Do', href: '/todo', description: 'Track personal priorities.', icon: <AssignmentOutlinedIcon />, color: '#f04438', bg: '#fee2e2' },
    { label: 'Helpdesk', href: '/helpdesk', description: 'Open support requests when needed.', icon: <SupportAgentIcon />, color: '#06b6d4', bg: '#cffafe' },
  ];

  return (
    <Box sx={{ bgcolor: '#f5f7f5', minHeight: '100vh', px: { xs: 2, md: 4 }, py: 3, overflowX: 'hidden' }}>
      <Breadcrumbs />

      <Stack spacing={4} sx={{ mt: 2 }}>
        <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
          <Chip label="My Worklife" sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 700, mb: 1.5, borderRadius: 2 }} />
          <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.04em', color: '#262e89' }}>
            Personal workspace
          </Typography>
          <Typography sx={{ color: '#667085', maxWidth: 760, mt: 0.5, mx: { xs: 'auto', md: 0 } }}>
            One place for the things you use every day: personal details, attendance, leave, tasks, and support.
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 2, md: 3 }}>
          {[
            { label: 'Focus areas', value: quickLinks.length.toString(), helper: 'Shortcuts and essentials', icon: <TrackChangesOutlinedIcon />, color: '#465fff', bg: '#dde9ff' },
            { label: 'Today', value: new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), helper: 'Daily view', icon: <TodayOutlinedIcon />, color: '#465fff', bg: '#dcfce7' },
            { label: 'Status', value: user?.role || 'Employee', helper: 'Current workspace role', icon: <PersonOutlineIcon />, color: '#f79009', bg: '#fef3c7' },
          ].map((stat) => (
            <Grid item xs={12} md={4} key={stat.label}>
              <Card sx={{ ...commonCardStyles, width:'90%', p: 2, display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', md: 'flex-start' }, textAlign: { xs: 'center', md: 'left' } }}>
                <Box sx={{ width: 30, height: 30, borderRadius: 2.5, bgcolor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color, mb: 2 }}>
                  {stat.icon}
                </Box>
                <Typography variant="h5" sx={{fontWeight: 700, color: '#262e89', mb: 1, letterSpacing: '-0.02em', wordBreak: 'break-word' }}>{stat.value}</Typography>
                <Typography sx={{ color: '#667085', fontSize: '0.85rem', fontWeight: 600 }}>{stat.label}</Typography>
                <Typography sx={{ mt: 0.2, color: '#98a2b3', fontSize: '0.75rem' }}>{stat.helper}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={{ xs: 2, md: 3 }}>

          <Grid item xs={12} md={12}>
            <Card sx={{ ...commonCardStyles, p: 4}}>
              <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'center', md: 'flex-start' }} justifyContent="space-between" sx={{ mb: 3 }}>
                <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#262e89', mb: 1 }}>Quick actions</Typography>
                  <Typography sx={{ color: '#98a2b3', fontSize: '0.85rem' }}>Shortcuts to the areas employees visit most.</Typography>
                </Box>
              </Stack>
              <Grid container spacing={2}>
                {quickLinks.map((item) => (
                  <Grid item xs={12} sm={6} key={item.href}>
                    <Link href={item.href as Route} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
                      <Card sx={{ borderRadius: 3, border: '1px solid #edf4ef', height: '100%', transition: 'all 0.2s', '&:hover': { bgcolor: '#f5f7f5', borderColor: '#dce5e0', transform: 'translateY(-2px)' }, boxShadow: 'none' }}>
                        <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', md: 'flex-start' }, textAlign: { xs: 'center', md: 'left' } }}>
                          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, mb: { xs: 1, md: 0 } }}>
                              {item.icon}
                            </Box>
                            <Typography sx={{ fontWeight: 700, color: '#262e89', fontSize: '0.95rem' }}>{item.label}</Typography>
                          </Stack>
                          <Typography sx={{ color: '#667085', lineHeight: 1.6, fontSize: '0.8rem' }}>{item.description}</Typography>
                        </CardContent>
                      </Card>
                    </Link>
                  </Grid>
                ))}
              </Grid>
            </Card>
          </Grid>

          {pendingLeaves.length > 0 && (
            <Grid item xs={12} md={12}>
              <Card sx={{ ...commonCardStyles, p: 4 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'center', md: 'flex-start' }} justifyContent="space-between" sx={{ mb: 3 }}>
                  <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#262e89', mb: 1 }}>Pending Leave Requests</Typography>
                    <Typography sx={{ color: '#98a2b3', fontSize: '0.85rem' }}>Leave requests requiring your approval.</Typography>
                  </Box>
                  <Button component={Link} href="/leaves?tab=pending" variant="contained" sx={{ bgcolor: '#f79009', '&:hover': { bgcolor: '#d97706' }, textTransform: 'none', borderRadius: 2, mt: { xs: 2, md: 0 } }}>
                    Go to Approvals
                  </Button>
                </Stack>
                <Stack spacing={2}>
                  {pendingLeaves.slice(0, 3).map((leave) => (
                    <Box key={leave.id} sx={{ p: 2, border: '1px solid #dce5e0', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography sx={{ fontWeight: 700, color: '#262e89' }}>{leave.employee_name || 'Unknown'}</Typography>
                        <Typography sx={{ color: '#667085', fontSize: '0.85rem' }}>
                          {new Date(leave.start_date).toLocaleDateString()} to {new Date(leave.end_date).toLocaleDateString()} ({leave.days_requested} days)
                        </Typography>
                      </Box>
                      <Chip icon={<HourglassTopIcon sx={{ fontSize: 16 }} />} label="Pending" size="small" sx={{ bgcolor: '#fef3c7', color: '#d97706', fontWeight: 600 }} />
                    </Box>
                  ))}
                  {pendingLeaves.length > 3 && (
                    <Typography sx={{ color: '#667085', fontSize: '0.85rem', textAlign: 'center', mt: 1 }}>
                      And {pendingLeaves.length - 3} more...
                    </Typography>
                  )}
                </Stack>
              </Card>
            </Grid>
          )}

        </Grid>

      </Stack>
    </Box>
  );
}
