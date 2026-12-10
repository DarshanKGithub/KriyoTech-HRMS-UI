'use client';

import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';

export default function WorkspaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div role="alert" className="p-4 sm:p-8">
    <TailAdminCard className="max-w-xl p-6 sm:p-8">
      <span aria-hidden="true" className="mb-4 grid size-11 place-items-center rounded-full bg-error-50 text-error-600"><svg viewBox="0 0 24 24" fill="none" className="size-6" stroke="currentColor" strokeWidth="1.7"><path d="M12 3 2.8 19a1.8 1.8 0 0 0 1.6 2.7h15.2a1.8 1.8 0 0 0 1.6-2.7L12 3Z"/><path d="M12 9v4m0 3h.01"/></svg></span>
      <h1 className="text-lg font-semibold text-gray-900 dark:text-white">This page could not be displayed</h1>
      <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">Your data has not been changed. Try loading the page again.</p>
      <TailAdminButton className="mt-5" onClick={reset}>Try again</TailAdminButton>
    </TailAdminCard>
  </div>;
}
