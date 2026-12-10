'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import type { Route } from 'next';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { navigation, canAccessRoute, routePolicy } from '@/lib/navigation';
import { apiRequest } from '@/lib/api';
import { getApiBaseUrl } from '@/lib/apiBase';
import { brand } from '@/lib/brand';
import { iconMap } from '@/components/shell/iconMapping';
import { TailAdminSidebarItem } from '@/components/tailadmin/SidebarItem';
import { TailAdminAppHeader } from '@/components/tailadmin/AppHeader';

const expandedWidth = 272;
const compactWidth = 88;

export function ProtectedShell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const access = usePermissions();
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const [desktop, setDesktop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const [profileOpen, setProfileOpen] = useState(false);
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
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (auth.status === 'ready' && !auth.isAuthenticated) router.replace('/login');
  }, [auth.status, auth.isAuthenticated, router]);
  useEffect(() => {
    try { setCollapsed(sessionStorage.getItem('kriyohr:sidebar-collapsed') === 'true'); } catch { /* Optional preference. */ }
  }, []);
  function toggleSidebar() {
    setCollapsed(value => { try { sessionStorage.setItem('kriyohr:sidebar-collapsed', String(!value)); } catch { /* Optional preference. */ } return !value; });
  }

  if (auth.status === 'loading' || !auth.user) {
    return <main className="mx-auto max-w-7xl space-y-4 p-6" aria-label="Verifying your session">
      <div className="h-12 w-48 animate-pulse rounded-lg bg-canvas" /><div className="h-40 animate-pulse rounded-2xl border border-line bg-white" />
    </main>;
  }

  return (
    <div className="min-h-screen bg-canvas text-secondary">
      {!desktop && mobileOpen && <button type="button" aria-label="Close navigation" className="fixed inset-0 z-40 cursor-default bg-gray-900/30" onClick={() => setMobileOpen(false)} />}
      <aside
        aria-label="Main navigation"
        className="fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-200 bg-white text-gray-700 shadow-theme-xs transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
        style={{ width: desktop ? width : expandedWidth, transform: desktop || mobileOpen ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        <div className={`flex min-h-[76px] items-center gap-3 px-5 ${collapsed && desktop ? 'justify-center px-3' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas p-1.5">
            <Image src="/kriyohr-mark.svg" alt="KriyoHR" width={32} height={32} priority />
          </div>
          {(!collapsed || !desktop) && <div className="min-w-0">
            <p className="truncate text-lg font-semibold tracking-tight text-gray-900 dark:text-white">{brand.name}<span className="text-brand-500">.</span></p>
            <p className="truncate text-[10px] text-gray-500 dark:text-gray-400">by {brand.company}</p>
          </div>}
        </div>
        {(!collapsed || !desktop) && <div className="mx-4 mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-800 dark:bg-gray-800">
          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">{auth.user.role === 'Super Admin' ? 'Platform workspace' : auth.user.tenant?.name || 'Organization workspace'}</p>
        </div>}
        <nav aria-label="Main navigation links" className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-3">
          {sections.map(section => (
            <section key={section} className="mb-3">
              {(!collapsed || !desktop) && <button
                type="button"
                onClick={() => setClosedGroups(previous => ({ ...previous, [section]: !previous[section] }))}
                aria-expanded={!closedGroups[section]}
                className="flex min-h-9 w-full items-center justify-between rounded-lg px-3 text-left text-[10px] font-semibold uppercase tracking-[.12em] text-gray-400 hover:bg-gray-50 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-500 dark:hover:bg-white/5 dark:hover:text-gray-200"
              >
                {section}<span aria-hidden="true">{closedGroups[section] ? '+' : '−'}</span>
              </button>}
              {(collapsed && desktop || !closedGroups[section]) && <div className="space-y-1">
                {visibleRoutes.filter(item => item.section === section).map(item => {
                  const Icon = iconMap[item.icon];
                  const selected = item.href === activeHref;
                  return (
                    <TailAdminSidebarItem
                      key={item.href}
                      href={item.href as Route}
                      label={item.label}
                      icon={Icon ? <Icon /> : <span aria-hidden="true">•</span>}
                      selected={selected}
                      collapsed={collapsed && desktop}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  );
                })}
              </div>}
            </section>
          ))}
        </nav>
        <div className="flex min-h-14 items-center border-t border-gray-200 px-4 dark:border-gray-800">
          {(!collapsed || !desktop) && <span className="text-[10px] font-medium tracking-wide text-gray-400">MADE FOR PEOPLE</span>}
        </div>
      </aside>

      <div className="min-h-screen transition-[margin] duration-200" style={{ marginLeft: desktop ? width : 0 }}>
        <TailAdminAppHeader
          title={policy?.label ?? 'Workspace'}
          subtitle={auth.user.tenant?.name || (auth.user.role === 'Super Admin' ? 'Platform administration' : brand.tagline)}
          userName={auth.user.full_name}
          userRole={auth.user.role}
          avatarUrl={avatarUrl}
          initials={initials}
          unreadCount={unread.data?.unread_count}
          notificationsUnavailable={unread.isError}
          profileOpen={profileOpen}
          onOpenNavigation={() => setMobileOpen(true)}
          onCollapseSidebar={toggleSidebar}
          onOpenNotifications={() => go('/notifications')}
          onToggleProfile={() => setProfileOpen(value => !value)}
          profileMenu={<>
            <button role="menuitem" onClick={() => { setProfileOpen(false); go('/settings'); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">Account settings</button>
            <button role="menuitem" onClick={() => { setProfileOpen(false); auth.logout(); router.replace('/login'); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">Sign out</button>
          </>}
        />

        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1560px] px-4 pb-8 pt-6 sm:px-6">
          {access.status === 'loading' || access.status === 'idle' ? (
            <div role="status" className="rounded-xl border border-line bg-white p-5 text-sm text-muted">Loading workspace permissions…</div>
          ) : access.status === 'error' ? (
            <div role="alert" className="rounded-xl border border-error/20 bg-error/5 p-4 text-sm text-error">
              Could not load workspace permissions.
              <button type="button" onClick={() => void access.refetch()} className="ml-3 font-semibold underline">Retry</button>
            </div>
          ) : policy && canAccessRoute(policy, auth.user, access.permissionSet) ? children : (
            <div role="alert" className="rounded-xl border border-warning/30 bg-warning/5 p-5">
              <p className="font-semibold text-secondary">Access restricted</p>
              <p className="mt-1 text-sm leading-6 text-muted">{policy?.entitlement && !access.hasEntitlement(policy.entitlement)
                ? 'This module is not enabled for your organization. Contact your administrator to review the subscription.'
                : 'Your role does not have access to this page. Contact your organization administrator if you need access.'}</p>
            </div>
          )}
          <footer className="mt-10 flex justify-between gap-3 border-t border-line pt-4 text-xs text-muted"><span>KriyoHR · A better day at work</span><span>KriyoTech Labs</span></footer>
        </main>
      </div>
    </div>
  );
}

