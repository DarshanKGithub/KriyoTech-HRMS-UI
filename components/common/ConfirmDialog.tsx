'use client';
import { useId } from 'react';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', pending = false, destructive = false, onCancel, onConfirm }: { open: boolean; title: string; description: string; confirmLabel?: string; pending?: boolean; destructive?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const id = useId();
  return <Dialog open={open} onClose={pending ? undefined : onCancel} maxWidth="xs" fullWidth aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
    <DialogTitle id={`${id}-title`}>{title}</DialogTitle><DialogContent><DialogContentText id={`${id}-description`}>{description}</DialogContentText></DialogContent>
    <DialogActions><Button onClick={onCancel} disabled={pending}>Cancel</Button><Button variant="contained" color={destructive ? 'error' : 'primary'} disabled={pending} onClick={onConfirm} startIcon={pending ? <CircularProgress size={16} color="inherit" /> : undefined}>{pending ? 'Working…' : confirmLabel}</Button></DialogActions>
  </Dialog>;
}
