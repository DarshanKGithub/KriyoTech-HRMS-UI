'use client';

import { useState, type KeyboardEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusChip } from '@/components/common/StatusChip';
import { ErrorState, LoadingState } from '@/components/common/States';
import { DocumentManager } from './DocumentManager';
import type { EmployeePublic } from '@/types/api.generated';
import { 
  TailAdminCard, 
  TailAdminButton, 
  TailAdminIcon,
  TailAdminTabs,
  TailAdminTabPanels,
  TailAdminTabPanel
} from '@/components/tailadmin';

function Details({ fields }: { fields: [string, string | null | undefined][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
      {fields.map(([name, value]) => (
        <div key={name} className="min-w-0">
          <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{name}</dt>
          <dd className="mt-1 break-words text-sm text-gray-900 dark:text-white">{value || 'Not provided'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmployeeProfile() {
  const id = useParams<{ id: string }>()?.id ?? '';
  const router = useRouter();
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const [tab, setTab] = useState(0);
  
  const query = useQuery({ 
    queryKey: ['employee-profile', user?.id, id], 
    queryFn: ({ signal }) => apiRequest<EmployeePublic>(`/employees/${id}`, token, { signal }), 
    enabled: Boolean(token && id) 
  });
  
  const departments = useQuery({ 
    queryKey: ['departments', user?.tenant_id], 
    queryFn: ({ signal }) => apiRequest<{ id: string; name: string }[]>('/org/departments', token, { signal }), 
    enabled: Boolean(token) 
  });
  
  const designations = useQuery({ 
    queryKey: ['designations', user?.tenant_id], 
    queryFn: ({ signal }) => apiRequest<{ id: string; name: string }[]>('/org/designations', token, { signal }), 
    enabled: Boolean(token) 
  });
  
  if (query.isPending) return <LoadingState label="Loading employee profile" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  
  const employee = query.data;
  const mask = (value: string | null) => value ? `•••• ${value.slice(-4)}` : null;
  
  const tabs = [
    { label: 'Employment', icon: 'worklife' },
    { label: 'Personal details', icon: 'profile' },
    { label: 'Emergency contact', icon: 'phone' },
    { label: 'Documents', icon: 'docs' },
    ...(hasPermission('view_payroll') ? [{ label: 'Compensation', icon: 'payroll' }] : []),
  ];

  return (
    <div>
      <PageHeader 
        title={employee.full_name} 
        description={employee.email} 
        action={
          <TailAdminButton variant="outline" startIcon={<TailAdminIcon name="people" className="size-4" />} onClick={() => router.push('/employees')}>
            Employee directory
          </TailAdminButton>
        } 
      />
      
      <TailAdminCard className="mb-5 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-50 text-base font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
            {employee.full_name.split(' ').map(part => part[0]).slice(0, 2).join('')}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {designations.data?.find(item => item.id === employee.designation_id)?.name ?? 'Designation unassigned'}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {departments.data?.find(item => item.id === employee.department_id)?.name ?? 'Department unassigned'}
            </p>
          </div>
          <StatusChip status={employee.is_active ? 'Active' : 'Inactive'} />
        </div>
      </TailAdminCard>

      <TailAdminTabs 
        tabs={tabs} 
        activeTab={tab} 
        onChange={setTab} 
        variant="line" 
      />

      <TailAdminTabPanels>
        <TailAdminTabPanel index={0} activeIndex={tab}>
          <TailAdminCard className="p-5 sm:p-6">
            <Details fields={[
              ["Work email", employee.email], 
              ["Phone", employee.phone], 
              ["Joining date", employee.joining_date], 
              ["Confirmation date", employee.date_of_confirmation], 
              ["Department", departments.data?.find(item => item.id === employee.department_id)?.name], 
              ["Designation", designations.data?.find(item => item.id === employee.designation_id)?.name]
            ]} />
          </TailAdminCard>
        </TailAdminTabPanel>

        <TailAdminTabPanel index={1} activeIndex={tab}>
          <TailAdminCard className="p-5 sm:p-6">
            <Details fields={[
              ["Date of birth", employee.date_of_birth], 
              ["Gender", employee.gender], 
              ["Personal email", employee.personal_email], 
              ["Address", employee.address], 
              ["City", employee.city], 
              ["State", employee.state], 
              ["Postal code", employee.zip_code], 
              ["Country", employee.country]
            ]} />
          </TailAdminCard>
        </TailAdminTabPanel>

        <TailAdminTabPanel index={2} activeIndex={tab}>
          <TailAdminCard className="p-5 sm:p-6">
            <Details fields={[
              ["Contact name", employee.emergency_contact_name], 
              ["Relationship", employee.emergency_contact_relationship], 
              ["Phone", employee.emergency_contact_phone]
            ]} />
          </TailAdminCard>
        </TailAdminTabPanel>

        <TailAdminTabPanel index={3} activeIndex={tab}>
          <TailAdminCard className="p-5 sm:p-6">
            <DocumentManager employeeId={employee.id} />
          </TailAdminCard>
        </TailAdminTabPanel>

        {hasPermission('view_payroll') && (
          <TailAdminTabPanel index={4} activeIndex={tab}>
            <TailAdminCard className="p-5 sm:p-6">
              <div className="space-y-4">
                <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                  Compensation calculations and payslips are managed in the authorized Payroll workspace. Sensitive identifiers are masked here.
                </p>
                <Details fields={[
                  ["Bank account", mask(employee.bank_account_number)], 
                  ["Bank IFSC", employee.bank_ifsc_code], 
                  ["PAN", mask(employee.pan_number)], 
                  ["Aadhaar", mask(employee.aadhar_number)]
                ]} />
                <TailAdminButton variant="outline" onClick={() => router.push('/payroll/financials')}>
                  Open payroll workspace
                </TailAdminButton>
              </div>
            </TailAdminCard>
          </TailAdminTabPanel>
        )}
      </TailAdminTabPanels>
    </div>
  );
}