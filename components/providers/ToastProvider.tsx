'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { ConfirmationRequest } from '@/lib/feedback';
import { TailAdminButton } from '@/components/tailadmin/Button';

type AlertColor = 'success' | 'info' | 'warning' | 'error';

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
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, sev: AlertColor = 'info') => {
    setMessage(msg);
    setSeverity(sev);
    setOpen(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setOpen(false), 5000);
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
    return () => { window.removeEventListener('kriyohr:toast', onToast); window.removeEventListener('kriyohr:confirm', onConfirm); confirmationRef.current?.resolve(false); if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, [showToast]);
  const resolveConfirmation = (confirmed: boolean) => {
    confirmationRef.current?.resolve(confirmed);
    confirmationRef.current = null;
    setConfirmation(null);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ConfirmDialog open={Boolean(confirmation)} title="Confirm action" description={confirmation?.description ?? ''} destructive onCancel={() => resolveConfirmation(false)} onConfirm={() => resolveConfirmation(true)} />
      {open && <div className="fixed bottom-4 right-4 z-[120] w-[min(24rem,calc(100vw-2rem))]" role={severity === 'error' ? 'alert' : 'status'} aria-live={severity === 'error' ? 'assertive' : 'polite'}>
        <div className={`flex items-start justify-between gap-4 rounded-xl border p-4 shadow-theme-lg ${severity === 'error' ? 'border-error-200 bg-error-50 text-error-800' : severity === 'warning' ? 'border-warning-200 bg-warning-50 text-warning-800' : severity === 'success' ? 'border-success-200 bg-success-50 text-success-800' : 'border-blue-light-200 bg-blue-light-50 text-blue-light-800'}`}>
          <p className="text-sm font-medium">{message}</p><TailAdminButton size="sm" variant="outline" aria-label="Dismiss notification" onClick={() => setOpen(false)}>×</TailAdminButton>
        </div>
      </div>}
    </ToastContext.Provider>
  );
}
