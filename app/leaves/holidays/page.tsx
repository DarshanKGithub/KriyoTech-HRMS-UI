import HolidayCalendar from '../../../components/leaves/HolidayCalendar';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';

export const metadata = { title: 'Holiday Calendar' };

export default function HolidaysPage() {
  return <div className="mx-auto max-w-6xl px-4 py-6">
    <Breadcrumbs />
    <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Holiday Calendar</span>
    <h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Holiday Calendar</h1>
    <p className="mb-6 mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">View company holidays and important dates.</p>
    <HolidayCalendar />
  </div>;
}
