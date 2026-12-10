import Link from 'next/link';
import { PageHeader } from '@/components/common/PageHeader';
import { TailAdminCard } from '@/components/tailadmin/Card';

export function UnavailableFeature({ title, description }: { title: string; description: string }) {
  return <div><PageHeader title={title} description={description} /><TailAdminCard className="p-5 sm:p-6">
    <div role="status" className="inline-flex rounded-full bg-info-50 px-3 py-1 text-xs font-medium text-info-700">This workflow is not connected to a backend service in this deployment.</div>
    <p className="mt-4 text-sm leading-6 text-gray-500 dark:text-gray-400">No documents or declarations can be submitted here yet. Contact your HR team for the process currently used by your organization.</p>
    <Link href="/payroll/payslips" className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5">View available payslips</Link>
  </TailAdminCard></div>;
}
