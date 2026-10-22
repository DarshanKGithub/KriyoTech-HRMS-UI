import { Chip } from '@mui/material';

export function StatusChip({ status }: { status: string }) {
  const label = status.replace(/_/g, ' ');
  const normalized = status.toLowerCase();
  const color = ['active', 'approved', 'completed', 'paid', 'hired'].includes(normalized) ? 'success' : ['pending', 'draft', 'in_progress'].includes(normalized) ? 'warning' : ['inactive', 'rejected', 'cancelled'].includes(normalized) ? 'default' : 'info';
  return <Chip size="small" label={label} color={color} variant="outlined" sx={{ textTransform: 'capitalize' }} />;
}
