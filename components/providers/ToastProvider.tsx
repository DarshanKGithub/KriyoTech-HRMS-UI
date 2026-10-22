'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { ConfirmationRequest } from '@/lib/feedback';

type ToastContextType = {
  showToast: (message: string, severity?: AlertColor) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<AlertColor>('info');
  const [confirmation, setConfirmation] = useState<ConfirmationRequest | null>(null);
  const confirmationRef = useRef<ConfirmationRequest | null>(null);

  const showToast = useCallback((msg: string, sev: AlertColor = 'info') => {
    setMessage(msg);
    setSeverity(sev);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onToast = (event: Event) => { const detail = (event as CustomEvent<{ message: string; severity: AlertColor }>).detail; showToast(detail.message, detail.severity); };
    const onConfirm = (event: Event) => {
      const request = (event as CustomEvent<ConfirmationRequest>).detail;
      if (confirmationRef.current) { request.resolve(false); return; }
      confirmationRef.current = request;
      setConfirmation(request);
    };
    window.addEventListener('kriyohr:toast', onToast);
    window.addEventListener('kriyohr:confirm', onConfirm);
    return () => { window.removeEventListener('kriyohr:toast', onToast); window.removeEventListener('kriyohr:confirm', onConfirm); confirmationRef.current?.resolve(false); };
  }, [showToast]);
  const resolveConfirmation = (confirmed: boolean) => {
    confirmationRef.current?.resolve(confirmed);
    confirmationRef.current = null;
    setConfirmation(null);
  };

  const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ConfirmDialog open={Boolean(confirmation)} title="Confirm action" description={confirmation?.description ?? ''} destructive onCancel={() => resolveConfirmation(false)} onConfirm={() => resolveConfirmation(true)} />
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleClose} severity={severity} variant="filled" sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
