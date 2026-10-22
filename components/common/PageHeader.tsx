import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { brand } from '@/lib/brand';

export function PageHeader({ title, description, action, eyebrow }: { title: string; description?: string; action?: ReactNode; eyebrow?: string }) {
  return <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} spacing={3} sx={{ mb: 3.5, pt: 1 }}>
    <Box sx={{ minWidth: 0 }}>
      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1.25 }}><Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'primary.main' }} /><Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: '.13em', textTransform: 'uppercase', color: 'text.secondary' }}>{eyebrow || 'Your KriyoHR workspace'}</Typography></Stack>
      <Typography component="h1" variant="h4" sx={{ fontFamily: brand.headingFontFamily, fontSize: { xs: 28, md: 32 }, fontWeight: 600, letterSpacing: '-.025em' }}>{title}</Typography>
      {description && <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 700, fontSize: 13 }}>{description}</Typography>}
    </Box>
    {action && <Stack direction="row" sx={{ flexShrink: 0, flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>{action}</Stack>}
  </Stack>;
}
