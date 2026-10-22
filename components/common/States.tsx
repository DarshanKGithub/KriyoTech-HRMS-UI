'use client';
import type { ReactNode } from 'react';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import InboxOutlined from '@mui/icons-material/InboxOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { getErrorMessage } from '@/lib/api';

export function EmptyState({ title = 'Nothing here yet', description, action }: { title?: string; description?: string; action?: ReactNode }) {
  return <Stack alignItems="center" textAlign="center" spacing={1.5} sx={{ py: 6, px: 2 }}>
    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'action.hover', color: 'text.secondary' }}><InboxOutlined /></Box>
    <Typography variant="h6" component="h2">{title}</Typography>
    {description && <Typography color="text.secondary" sx={{ maxWidth: 420 }}>{description}</Typography>}
    {action}
  </Stack>;
}
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return <Alert severity="error" role="alert" action={onRetry && <Button color="inherit" onClick={onRetry}>Retry</Button>} sx={{ my: 2 }}>{getErrorMessage(error)}</Alert>;
}
export function LoadingState({ label = 'Loading workspace' }: { label?: string }) {
  return <Stack spacing={2} role="status" aria-label={label} sx={{ py: 3 }}><Typography color="text.secondary">{label}…</Typography><Skeleton width="45%" height={42} /><Skeleton variant="rounded" height={140} /><Skeleton variant="rounded" height={220} /></Stack>;
}
export function PermissionDenied({ description = 'Your role does not have access to this page. Contact your organization administrator if you need access.' }: { description?: string }) {
  return <Alert severity="warning" icon={<LockOutlined />} sx={{ my: 3 }}><Typography fontWeight={600}>Access restricted</Typography>{description}</Alert>;
}
