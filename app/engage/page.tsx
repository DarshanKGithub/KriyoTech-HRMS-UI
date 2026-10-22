'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';

import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';

import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';

import Avatar from '@mui/material/Avatar';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { API_BASE_URL, apiFetch } from '@/lib/apiBase';

import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const commonCardStyles = {
  borderRadius: '20px',
  boxShadow: '0 4px 24px -12px rgba(32, 56, 47, 0.12)',
  bgcolor: '#ffffff',
  height: '100%',


};

type Announcement = {
  id: string;
  title: string;
  content: string;
  priority: string;
  created_at: string;
};

type Ticket = {
  id: string;
  subject: string;
  category: string;
  status: string;
  created_at: string;
};

export default function EngagePage() {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [announcementsRes, ticketsRes] = await Promise.allSettled([
          apiFetch(`${API_BASE_URL}/engagement/announcements?page=1&size=5`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          }),
          apiFetch(`${API_BASE_URL}/engagement/tickets?page=1&size=5`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          }),
        ]);

        let nextError: string | null = null;

        if (announcementsRes.status === 'fulfilled') {
          const announcementsData = announcementsRes.value.ok ? await announcementsRes.value.json() : { items: [] };
          setAnnouncements(announcementsData.items || []);
        } else {
          setAnnouncements([]);
          nextError = announcementsRes.reason instanceof Error ? announcementsRes.reason.message : 'Unable to load announcements.';
        }

        if (ticketsRes.status === 'fulfilled') {
          const ticketsData = ticketsRes.value.ok ? await ticketsRes.value.json() : { items: [] };
          setTickets(ticketsData.items || []);
        } else {
          setTickets([]);
          nextError = nextError || (ticketsRes.reason instanceof Error ? ticketsRes.reason.message : 'Unable to load tickets.') ;
        }

        setError(nextError);
      } catch {
        setError('Unable to load engagement data right now.');
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [token]);

  const stats = useMemo(
    () => [
      { label: 'Announcements', value: announcements.length, icon: <CampaignOutlinedIcon />, color: '#17634f', bg: '#e4f1eb' },
      { label: 'Tickets', value: tickets.length, icon: <ConfirmationNumberOutlinedIcon />, color: '#17634f', bg: '#dcfce7' },
      { label: 'Open focus', value: tickets.filter((ticket) => !['Resolved', 'Closed'].includes(ticket.status)).length, icon: <TrackChangesOutlinedIcon />, color: '#936200', bg: '#fef3c7' },
    ],
    [announcements, tickets]
  );

  return (
    <Box sx={{ bgcolor: '#f5f7f5', minHeight: '100vh', px: { xs: 2, md: 4 }, py: 3, overflowX: 'hidden' }}>
      <Breadcrumbs />

      <Stack spacing={4} sx={{ mt: 2 }}>
        <Box>
          <Chip label="Engage" sx={{ bgcolor: '#e4f1eb', color: '#124d3e', fontWeight: 700, mb: 1.5, borderRadius: 2 }} />
          <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.04em', color: '#172b27' }}>
            Engagement hub
          </Typography>
          <Typography sx={{ color: '#52645e', maxWidth: 820, mt: 0.5 }}>
            Keep up with announcements, support tickets, and the latest workplace updates from a single place.
          </Typography>
        </Box>

        {error && <Alert severity="warning" sx={{ borderRadius: 3 }}>{error}</Alert>}

        <Grid container spacing={{ xs: 2, md: 3 }}>
          {stats.map((item) => (
            <Grid item xs={12} md={4} key={item.label}>
              <Card sx={{ ...commonCardStyles, p: 2.5, width: '100%', display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', md: 'flex-start' } }}>
                <Stack direction={{ xs: 'column', md: 'row' }} alignItems="center" spacing={1} sx={{ mb: { xs: 0, md: 2 } }}>
                  <Box sx={{ width: 44, height: 44, borderRadius: 2.5, bgcolor: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, mb: { xs: 1, md: 0 } }}>
                    {item.icon}
                  </Box>
                  <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                    <Typography sx={{ color: '#52645e', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#172b27', letterSpacing: '-0.02em' }}>{item.value}</Typography>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={{ xs: 2, md: 3 }}>
          <Grid item xs={12} lg={7}>
            <Card sx={{ ...commonCardStyles, p: 3 , height: '95%'}}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 2, sm: 0 }} sx={{ mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#172b27' }}>Announcements</Typography>
                  <Typography sx={{ color: '#82948c', fontSize: '0.85rem' }}>Latest messages from leadership and HR.</Typography>
                </Box>
                <Button component={Link} href="/announcements" variant="outlined" sx={{ borderRadius: 2, textTransform: 'none', color: '#17634f', borderColor: '#e4f1eb', fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}>
                  Open full feed
                </Button>
              </Stack>

              {loading ? (
                <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 220 }}><CircularProgress /></Box>
              ) : announcements.length === 0 ? (
                <Typography sx={{ color: '#82948c', textAlign: 'center', py: 15 }}>No announcements available yet.</Typography>
              ) : (
                <Stack spacing={2}>
                  {announcements.map((announcement) => {
                    const priorityColor = announcement.priority.toLowerCase() === 'high' ? '#b42338' : announcement.priority.toLowerCase() === 'low' ? '#17634f' : '#936200';
                    const priorityBg = announcement.priority.toLowerCase() === 'high' ? '#fee2e2' : announcement.priority.toLowerCase() === 'low' ? '#dcfce7' : '#fef3c7';

                    return (
                      <Box key={announcement.id} sx={{ p: 2.5, borderRadius: 3, bgcolor: '#f5f7f5', transition: 'all 0.2s', '&:hover': { bgcolor: '#edf4ef' } }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 1.5, sm: 0 }} sx={{ mb: 1.5 }}>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar sx={{ width: 36, height: 36, bgcolor: '#dce5e0', color: '#52645e', fontSize: '0.9rem', fontWeight: 700 }}>A</Avatar>
                            <Box>
                              <Typography sx={{ fontWeight: 700, color: '#172b27', fontSize: '0.95rem' }}>{announcement.title}</Typography>
                              <Typography sx={{ color: '#82948c', fontSize: '0.75rem', fontWeight: 600 }}>
                                {new Date(announcement.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </Typography>
                            </Box>
                          </Stack>
                          <Chip label={announcement.priority} size="small" sx={{ bgcolor: priorityBg, color: priorityColor, fontWeight: 700, borderRadius: 1.5, fontSize: '0.7rem' }} />
                        </Stack>
                        <Typography sx={{ color: '#52645e', fontSize: '0.85rem', lineHeight: 1.6, pl: { xs: 0, sm: 6 }, mt: { xs: 1, sm: 0 } }}>{announcement.content}</Typography>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </Card>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Stack spacing={3}>
              <Card sx={{ ...commonCardStyles, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#172b27', mb: 1 }}>My tickets</Typography>
                <Typography sx={{ color: '#82948c', fontSize: '0.85rem', mb: 3 }}>Track support requests and work items.</Typography>
                {loading ? (
                  <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 180 }}><CircularProgress size={24} /></Box>
                ) : tickets.length === 0 ? (
                  <Typography sx={{ color: '#82948c', textAlign: 'center', py: 2 }}>No tickets submitted yet.</Typography>
                ) : (
                  <Stack spacing={2}>
                    {tickets.map((ticket) => {
                       const statusColor = ticket.status === 'Resolved' ? '#17634f' : ticket.status === 'Open' ? '#17634f' : '#52645e';
                       const statusBg = ticket.status === 'Resolved' ? '#dcfce7' : ticket.status === 'Open' ? '#dbeafe' : '#edf4ef';
                       return (
                        <Box key={ticket.id} sx={{ pb: 2, borderBottom: '1px solid #edf4ef', '&:last-child': { borderBottom: 'none', pb: 0 } }}>
                          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 1, sm: 0 }}>
                            <Box>
                              <Typography sx={{ fontWeight: 700, color: '#172b27', fontSize: '0.9rem', mb: 0.5 }}>{ticket.subject}</Typography>
                              <Typography sx={{ color: '#82948c', fontSize: '0.75rem', fontWeight: 600 }}>{ticket.category} • {new Date(ticket.created_at).toLocaleDateString()}</Typography>
                            </Box>
                            <Chip label={ticket.status} size="small" sx={{ bgcolor: statusBg, color: statusColor, fontWeight: 700, borderRadius: 1.5, fontSize: '0.7rem', mt: { xs: 0.5, sm: 0 } }} />
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Card>

              <Card sx={{ ...commonCardStyles, p: 3, background: 'linear-gradient(135deg, #124d3e 0%, #17634f 100%)', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                <Box sx={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, position: 'relative', zIndex: 1 }}>Quick actions</Typography>
                <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', mb: 3, position: 'relative', zIndex: 1 }}>Jump into the spaces employees use most.</Typography>
                <Stack spacing={2} sx={{ position: 'relative', zIndex: 1 }}>
                  <Button component={Link} href="/announcements" endIcon={<ChevronRightIcon />} sx={{ justifyContent: 'space-between', bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', textTransform: 'none', fontWeight: 700, p: 1.5, borderRadius: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}>
                    Read announcements
                  </Button>
                  <Button component={Link} href="/helpdesk" endIcon={<ChevronRightIcon />} sx={{ justifyContent: 'space-between', bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', textTransform: 'none', fontWeight: 700, p: 1.5, borderRadius: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}>
                    Open helpdesk
                  </Button>
                  <Button component={Link} href="/todo" endIcon={<ChevronRightIcon />} sx={{ justifyContent: 'space-between', bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', textTransform: 'none', fontWeight: 700, p: 1.5, borderRadius: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}>
                    Manage my tasks
                  </Button>
                </Stack>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
}
