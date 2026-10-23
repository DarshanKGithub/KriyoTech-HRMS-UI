'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import type { Route } from 'next';
import {
  AppBar, Avatar, Badge, Box, Button, Collapse, Divider, Drawer, IconButton,
  List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem,
  Stack, Toolbar, Tooltip, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MenuRounded from '@mui/icons-material/MenuRounded';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined';
import BusinessCenterOutlined from '@mui/icons-material/BusinessCenterOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { navigation, canAccessRoute, routePolicy } from '@/lib/navigation';
import { apiRequest } from '@/lib/api';
import { getApiBaseUrl } from '@/lib/apiBase';
import { brand } from '@/lib/brand';
import { iconMap } from '@/components/shell/iconMapping';
import { ErrorState, LoadingState, PermissionDenied } from '@/components/common/States';

const expandedWidth = 272;
const compactWidth = 88;

export function ProtectedShell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const access = usePermissions();
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('lg'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const width = desktop && collapsed ? compactWidth : expandedWidth;
  const go = (href: string) => { router.push(href as Route); setMobileOpen(false); };
  const policy = routePolicy(pathname);
  const visibleRoutes = useMemo(() => auth.user ? navigation.filter(item => !item.hidden && canAccessRoute(item, auth.user!, access.permissionSet)) : [], [auth.user, access.permissionSet]);
  const sections = [...new Set(visibleRoutes.map(item => item.section))];
  const activeHref = policy?.href;
  const initials = auth.user?.full_name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('') ?? '';
  const avatar = auth.user?.avatar_url;
  const avatarUrl = avatar ? (avatar.startsWith('http') ? avatar : getApiBaseUrl() + avatar) : undefined;
  const unread = useQuery({
    queryKey: ['notifications-unread', auth.user?.id],
    queryFn: ({ signal }) => apiRequest<{ unread_count: number }>('/notifications/user/me/unread-count', auth.token, { signal }),
    enabled: auth.isAuthenticated && access.status === 'ready',
    refetchInterval: 60_000,
  });

  useEffect(() => {
    if (auth.status === 'ready' && !auth.isAuthenticated) router.replace('/login');
  }, [auth.status, auth.isAuthenticated, router]);
  useEffect(() => {
    try { setCollapsed(sessionStorage.getItem('kriyohr:sidebar-collapsed') === 'true'); } catch { /* Optional preference. */ }
  }, []);
  function toggleSidebar() {
    setCollapsed(value => { try { sessionStorage.setItem('kriyohr:sidebar-collapsed', String(!value)); } catch { /* Optional preference. */ } return !value; });
  }

  if (auth.status === 'loading' || !auth.user) return <Box sx={{ p: 4 }}><LoadingState label="Verifying your session" /></Box>;

  const sidebar = <Box component="nav" aria-label="Main navigation" sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: brand.colors.forest, color: '#e7eee4' }}>
    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minHeight: 84, px: collapsed && desktop ? 1.5 : 2.5 }}>
      <Box sx={{ bgcolor: '#f4f3ed', borderRadius: 3, p: .5, display: 'flex' }}><Image src="/kriyohr-mark.svg" alt="" width={34} height={34} priority /></Box>
      {(!collapsed || !desktop) && <Box><Typography sx={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.05em' }}>{brand.name}<span style={{ color: brand.colors.lime }}>.</span></Typography><Typography sx={{ fontSize: 10, color: '#b3c8b9' }}>by {brand.company}</Typography></Box>}
    </Stack>
    <Divider sx={{ borderColor: 'rgba(255,255,255,.1)', mx: 2 }} />
    {(!collapsed || !desktop) && <Box sx={{ mx: 2, my: 2, p: 1.5, bgcolor: 'rgba(255,255,255,.06)', borderRadius: 3, border: '1px solid rgba(255,255,255,.08)' }}><Typography sx={{ fontSize: 10, color: '#b3c8b9', letterSpacing: '.08em', textTransform: 'uppercase' }}>{auth.user.role === 'Super Admin' ? 'Platform workspace' : auth.user.tenant?.name || 'Organization workspace'}</Typography></Box>}
    <List sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1, scrollbarWidth: 'thin', scrollbarColor: '#456454 transparent' }} disablePadding>
      {sections.map(section => <Box key={section} sx={{ mb: 1.5 }}>
        {(!collapsed || !desktop) && <ListItemButton onClick={() => setClosedGroups(previous => ({ ...previous, [section]: !previous[section] }))} aria-expanded={!closedGroups[section]} sx={{ borderRadius: 1, minHeight: 36, px: 1.25 }}>
          <ListItemText primary={section} primaryTypographyProps={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.2, color: '#a1bca8', textTransform: 'uppercase' }} />
          {closedGroups[section] ? <ExpandMore fontSize="small" /> : <ExpandLess fontSize="small" />}
        </ListItemButton>}
        <Collapse in={collapsed && desktop || !closedGroups[section]} timeout="auto">
          {visibleRoutes.filter(item => item.section === section).map(item => {
            const Icon = iconMap[item.icon] ?? BusinessCenterOutlined;
            const selected = item.href === activeHref;
            return <Tooltip key={item.href} title={collapsed && desktop ? item.label : ''} placement="right">
              <ListItemButton selected={selected} onClick={() => go(item.href)} aria-label={item.label} aria-current={selected ? 'page' : undefined} sx={{ my: 0.25, minHeight: 43, borderRadius: 2.5, px: 1.5, color: selected ? '#20382f' : '#d1dfd2', '&:hover': { bgcolor: 'rgba(255,255,255,.08)' }, '&.Mui-selected': { bgcolor: brand.colors.lime, '&:hover': { bgcolor: '#e0f3b0' } }, '&.Mui-focusVisible': { outline: '2px solid #d4ed91', outlineOffset: -2 } }}>
                <ListItemIcon sx={{ minWidth: collapsed && desktop ? 0 : 34, color: 'inherit' }}><Icon sx={{ fontSize: 20 }} /></ListItemIcon>
                {(!collapsed || !desktop) && <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 13, fontWeight: selected ? 600 : 400 }} />}
              </ListItemButton>
            </Tooltip>;
          })}
        </Collapse>
      </Box>)}
    </List>
    <Divider sx={{ borderColor: 'rgba(255,255,255,.1)', mx: 2 }} />
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 56, px: 2 }}>
      {(!collapsed || !desktop) && <Typography sx={{ fontSize: 10, color: '#b3c8b9', letterSpacing: '.04em' }}>MADE FOR PEOPLE</Typography>}
      {desktop && <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><IconButton sx={{ color: '#d4ed91' }} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={toggleSidebar}>{collapsed ? <ChevronRight /> : <ChevronLeft />}</IconButton></Tooltip>}
    </Stack>
  </Box>;

  return <Box sx={{ position: 'relative', minHeight: '100vh', bgcolor: 'background.default' }}>
    <Box component="a" href="#main-content" sx={{ position: 'fixed', top: -100, left: 16, zIndex: 1500, p: 1.5, bgcolor: 'background.paper', '&:focus': { top: 8 } }}>Skip to main content</Box>
    <Drawer variant={desktop ? 'permanent' : 'temporary'} open={desktop || mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ width: desktop ? width : 0, '& .MuiDrawer-paper': { width: (desktop ? width : expandedWidth) - 24, m: '12px', height: 'calc(100% - 24px)', border: 0, borderRadius: '22px', bgcolor: brand.colors.forest, overflowX: 'hidden' } }}>{sidebar}</Drawer>
    <AppBar position="absolute" color="inherit" elevation={0} sx={{ top: 16, right: { xs: 16, lg: 24 }, ml: { lg: `${width + 24}px` }, width: { xs: 'calc(100% - 32px)', lg: `calc(100% - ${width + 48}px)` }, bgcolor: 'transparent' }}>
      <Toolbar sx={{ minHeight: '60px !important', gap: 1.5, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 4, boxShadow: '0 3px 16px -12px #20382f30' }}>
        {!desktop && <IconButton edge="start" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><MenuRounded /></IconButton>}
        <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="body2" fontWeight={600} noWrap>{policy?.label ?? 'Workspace'}</Typography><Typography variant="caption" color="text.secondary" noWrap>{auth.user.tenant?.name || (auth.user.role === 'Super Admin' ? 'Platform administration' : brand.tagline)}</Typography></Box>
        <Tooltip title={unread.isError ? 'Notifications unavailable' : 'Notifications'}><IconButton aria-label={`Notifications${unread.data?.unread_count ? ', unread notifications' : ''}`} onClick={() => go('/notifications')}><Badge badgeContent={unread.data?.unread_count ?? 0} color="error" max={99}><NotificationsOutlined /></Badge></IconButton></Tooltip>
        <Divider orientation="vertical" flexItem sx={{ my: 2 }} />
        <Button color="inherit" onClick={event => setProfileAnchor(event.currentTarget)} aria-haspopup="menu" aria-expanded={Boolean(profileAnchor)} aria-label="Open account menu" sx={{ gap: 1, px: 0.5, minWidth: 0 }}>
          <Avatar src={avatarUrl} sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 13 }}>{initials}</Avatar>
          <Box sx={{ textAlign: 'left', display: { xs: 'none', md: 'block' } }}><Typography variant="body2" fontWeight={600}>{auth.user.full_name}</Typography><Typography variant="caption" color="text.secondary">{auth.user.role}</Typography></Box>
        </Button>
        <Menu anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={() => setProfileAnchor(null)}>
          <MenuItem onClick={() => { setProfileAnchor(null); go('/settings'); }}>Account settings</MenuItem>
          <MenuItem onClick={() => { setProfileAnchor(null); auth.logout(); router.replace('/login'); }}><ListItemIcon><LogoutOutlined fontSize="small" /></ListItemIcon>Sign out</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
    <Box component="main" id="main-content" tabIndex={-1} sx={{ ml: { lg: `${width}px` }, pt: '96px', minWidth: 0, width: { lg: `calc(100% - ${width}px)` } }}>
      <Box className="workspace-content" sx={{ px: { xs: 2, sm: 3, xl: 4 }, pb: 3, maxWidth: 1560, mx: 'auto', minWidth: 0 }}>
        {access.status === 'loading' || access.status === 'idle' ? <LoadingState label="Loading workspace permissions" /> :
          access.status === 'error' ? <ErrorState error={access.error} onRetry={() => void access.refetch()} /> :
          policy && canAccessRoute(policy, auth.user, access.permissionSet) ? children :
          <PermissionDenied description={policy?.entitlement && !access.hasEntitlement(policy.entitlement) ? 'This module is not enabled for your organization. Contact your administrator to review the subscription.' : undefined} />}
        <Stack direction="row" justifyContent="space-between" sx={{ mt: 5, pt: 2, borderTop: '1px solid', borderColor: 'divider', color: 'text.secondary' }}><Typography variant="caption">KriyoHR · A better day at work</Typography><Typography variant="caption">KriyoTech Labs</Typography></Stack>
      </Box>
    </Box>
  </Box>;
}
