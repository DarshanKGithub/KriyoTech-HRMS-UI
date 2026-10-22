import type { ReactNode } from 'react';
import { Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import { brand } from '@/lib/brand';

export function MetricCard({ title, value, description, icon, loading }: { title: string; value: string | number | null | undefined; description?: string; icon?: ReactNode; loading?: boolean }) {
  return <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden', boxShadow: 'none' }}><CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}><Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>{title}</Typography>{icon || <Box aria-hidden="true" sx={{ width: 9, height: 9, bgcolor: brand.colors.lime, border: '1px solid #b1c97e', borderRadius: '50%' }} />}</Stack>
    {loading ? <Skeleton width="55%" height={64} /> : <Typography component="p" sx={{ my: 2, fontSize: typeof value === 'string' ? 26 : 44, lineHeight: 1.15, fontWeight: 500, letterSpacing: '-.055em', fontVariantNumeric: 'tabular-nums' }}>{value ?? 'Unavailable'}</Typography>}
    {description && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>{description}</Typography>}
  </CardContent></Card>;
}
