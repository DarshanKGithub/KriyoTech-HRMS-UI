'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { iconMap } from '@/components/shell/iconMapping';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminIcon } from '@/components/tailadmin/Icon';

type ServiceItem = { key: string; label: string; icon: string };
const DEFAULT_SERVICES: ServiceItem[] = [
  { key: 'manage-accounts', label: 'Manage Accounts', icon: 'people' }, { key: 'onboarding', label: 'Onboarding', icon: 'engage' },
  { key: 'employee-info', label: 'Employee Information', icon: 'employees' }, { key: 'leave-tracker', label: 'Leave Tracker', icon: 'leave' },
  { key: 'attendance', label: 'Attendance', icon: 'attendance' }, { key: 'shifts', label: 'Shifts', icon: 'calendar' },
  { key: 'time-tracker', label: 'Time Tracker', icon: 'attendance' }, { key: 'performance', label: 'Performance', icon: 'performance' },
  { key: 'files', label: 'Files', icon: 'docs' }, { key: 'employee-engagement', label: 'Employee Engagement', icon: 'engagement' },
  { key: 'hr-letters', label: 'HR Letters', icon: 'docs' }, { key: 'travel', label: 'Travel', icon: 'worklife' },
  { key: 'tasks', label: 'Tasks', icon: 'todo' }, { key: 'compensation', label: 'Compensation', icon: 'payroll' },
  { key: 'general', label: 'General', icon: 'settings' }, { key: 'offboarding', label: 'Offboarding', icon: 'workflow' },
  { key: 'marketplace', label: 'Marketplace', icon: 'dashboard' }, { key: 'developer-space', label: 'Developer Space', icon: 'helpdesk' }, { key: 'zia', label: 'Zia', icon: 'worklife' },
];
function readServices(): ServiceItem[] {
  if (typeof window === 'undefined') return DEFAULT_SERVICES;
  try { const raw = window.localStorage.getItem('hrms_services'); if (!raw) return DEFAULT_SERVICES; const parsed = JSON.parse(raw) as ServiceItem[]; return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_SERVICES; }
  catch { return DEFAULT_SERVICES; }
}

export default function ServicesPage() {
  const router = useRouter();
  const { status, isAuthenticated, user } = useAuth();
  const { hasPermission } = usePermissions();
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const isAdmin = hasPermission('manage_settings');
  useEffect(() => { setServices(readServices()); }, []);
  const serviceCards = useMemo(() => services, [services]);
  useEffect(() => { if (status === 'ready' && !isAuthenticated) router.replace('/login'); }, [isAuthenticated, router, status]);
  if (status === 'loading' || !isAuthenticated || !user) return null;
  if (!isAdmin) return <div className="p-4 md:p-6"><div role="alert" className="rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-800">This section is available to admin users only.</div></div>;
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-6"><h1 className="text-2xl font-semibold tracking-tight text-secondary">Services</h1><p className="mt-1 text-sm text-muted">Manage service modules from one place. Click any tile to edit it or use Add Service to create a new one.</p></header>
    <div role="note" className="mb-6 rounded-xl border border-info-200 bg-info-50 p-4 text-sm text-info-800">These service labels are saved in this browser only. Client feature access is managed through feature packages and subscriptions.</div>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
      {serviceCards.map(service => {
        const Icon = iconMap[service.icon] || iconMap.services;
        return <button key={service.key} type="button" onClick={() => router.push(`/services/${service.key}`)} className="group min-h-36 rounded-xl border border-line bg-white p-4 text-center shadow-theme-xs transition hover:border-brand-200 hover:shadow-theme-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
          <span className="mx-auto grid size-[72px] place-items-center rounded-xl border border-line bg-canvas text-brand-600 transition group-hover:bg-brand-50"><Icon className="size-8" /></span>
          <span className="mt-3 block text-sm font-semibold text-secondary">{service.label}</span>
        </button>;
      })}
      <button type="button" onClick={() => router.push('/services/new')} className="group min-h-36 rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-4 text-center transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
        <span className="mx-auto grid size-[72px] place-items-center rounded-xl border border-brand-200 bg-white text-3xl font-semibold text-brand-600"><TailAdminIcon name="services" className="size-8" /></span>
        <span className="mt-3 block text-sm font-semibold text-brand-700">Add Service</span>
      </button>
    </div>
  </div>;
}
