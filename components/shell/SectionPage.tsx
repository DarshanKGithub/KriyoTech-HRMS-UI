import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';

export type SectionPageProps = { label: string; title: string; description: string; bullets: string[] };

export function SectionPage({ label, title, description, bullets }: SectionPageProps) {
  return <div className="mx-auto max-w-5xl space-y-6">
    <header><TailAdminBadge color="primary">{label}</TailAdminBadge><h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p></header>
    <TailAdminCard className="p-5 sm:p-7"><ul className="space-y-4">{bullets.map((bullet) => <li key={bullet} className="flex items-start gap-3 text-sm leading-6 text-gray-700 dark:text-gray-300"><span className="mt-2 size-2 shrink-0 rounded-full bg-brand-500"/><span>{bullet}</span></li>)}</ul></TailAdminCard>
  </div>;
}
