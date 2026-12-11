'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface TailAdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  preventClose?: boolean;
}

export function TailAdminModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'lg',
  preventClose = false,
}: TailAdminModalProps) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !preventClose) closeRef.current();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'));
        if (!focusable.length) { event.preventDefault(); return; }
        const first = focusable[0]; const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); previousFocus?.focus(); };
  }, [open, preventClose]);
  if (!open) return null;
  const width = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' }[size];
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4" onMouseDown={event => { if (event.target === event.currentTarget && !preventClose) onClose(); }}>
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={`my-auto w-full ${width} rounded-2xl border border-gray-200 bg-white shadow-theme-lg outline-none dark:border-gray-800 dark:bg-gray-900`}
      >
        <header className="border-b border-gray-200 px-5 py-4 dark:border-gray-800 sm:px-6">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
          {description && <p id={descId} className="mt-1 text-sm leading-5 text-gray-500 dark:text-gray-400">{description}</p>}
        </header>
        <div className="max-h-[min(70dvh,40rem)] overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-800 sm:px-6">{footer}</footer>}
      </section>
    </div>
  );
}