import { TailAdminBadge, type TailAdminBadgeColor } from '@/components/tailadmin/Badge';

export function StatusChip({ status }: { status: string }) {
  const label = status.replace(/_/g, ' ');
  const normalized = status.toLowerCase();
  const color: TailAdminBadgeColor = ['active', 'approved', 'completed', 'paid', 'hired'].includes(normalized)
    ? 'success'
    : ['pending', 'draft', 'in_progress'].includes(normalized)
      ? 'warning'
      : ['inactive', 'rejected', 'cancelled'].includes(normalized)
        ? 'light'
        : 'info';
  return <TailAdminBadge color={color}>{label}</TailAdminBadge>;
}
