'use client';

import { useState, useEffect } from 'react';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { TailAdminIcon } from './Icon';
import { TailAdminButton } from './Button';

export interface TailAdminAlertProps {
  variant: 'default' | 'success' | 'warning' | 'error' | 'info';
  title?: string;
  description?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
  icon?: ReactNode;
  showIcon?: boolean;
  onClose?: () => void; // Backward compatibility
}

const variantStyles = {
  default: 'border-brand-200 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-200',
  success: 'border-success/30 bg-success/10 text-success dark:border-success/30 dark:bg-success/10 dark:text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning dark:border-warning/30 dark:bg-warning/10 dark:text-warning',
  error: 'border-error/30 bg-error/10 text-error dark:border-error/30 dark:bg-error/10 dark:text-error',
  info: 'border-info/30 bg-info/10 text-info dark:border-info/30 dark:bg-info/10 dark:text-info',
};

const iconMap: Record<TailAdminAlertProps['variant'], 'check-circle' | 'alert-triangle' | 'alert-circle' | 'info'> = {
  default: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  error: 'alert-circle',
  info: 'info',
};

export function TailAdminAlert({
  variant = 'default',
  title,
  description,
  children,
  action,
  dismissible = false,
  onDismiss,
  className,
  icon,
  showIcon = true,
  onClose, // Backward compatibility
}: TailAdminAlertProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
    onClose?.(); // Backward compatibility
  };

  if (!isVisible) return null;

  return (
    <div
      className={clsx(
        'relative rounded-xl border p-4',
        'animate-slide-in',
        variantStyles[variant],
        className
      )}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
    >
      <div className="flex gap-3">
        {showIcon && (
          <div className="flex-shrink-0 mt-0.5" aria-hidden="true">
            {icon || <TailAdminIcon name={iconMap[variant]} className="size-5" />}
          </div>
        )}
        <div className="flex-1 min-w-0">
          {title && <h4 className="font-medium">{title}</h4>}
          {description && <p className="mt-1 text-sm">{description}</p>}
          {children && <div className="mt-2">{children}</div>}
          {action && <div className="mt-3">{action}</div>}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            className={clsx(
              'flex-shrink-0 p-1 rounded hover:bg-black/5 dark:hover:bg-white/5',
              'transition-colors',
              'text-current opacity-50 hover:opacity-100'
            )}
            aria-label="Dismiss"
          >
            <TailAdminIcon name="x" className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

interface TailAdminInlineAlertProps {
  variant: 'success' | 'warning' | 'error' | 'info';
  message: string;
  onDismiss?: () => void;
  className?: string;
  action?: ReactNode;
  onClose?: () => void; // Backward compatibility
}

export function TailAdminInlineAlert({
  variant,
  message,
  onDismiss,
  className,
  action,
  onClose,
}: TailAdminInlineAlertProps) {
  return (
    <TailAdminAlert
      variant={variant}
      description={message}
      dismissible={!!onDismiss || !!onClose}
      onDismiss={onDismiss}
      onClose={onClose}
      action={action}
      className={clsx('mb-4', className)}
      showIcon={true}
    />
  );
}

interface TailAdminToastProps {
  variant: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description?: string;
  action?: ReactNode;
  onDismiss?: () => void;
  duration?: number;
}

export function TailAdminToast({
  variant,
  title,
  description,
  action,
  onDismiss,
  duration = 5000,
}: TailAdminToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onDismiss?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  if (!isVisible) return null;

  return (
    <TailAdminAlert
      variant={variant}
      title={title}
      description={description}
      action={action}
      dismissible
      onDismiss={() => {
        setIsVisible(false);
        onDismiss?.();
      }}
      className="fixed bottom-4 right-4 z-50 max-w-sm shadow-theme-xl animate-slide-in-from-right"
    />
  );
}

interface TailAdminBannerProps {
  variant: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
  onClose?: () => void; // Backward compatibility
}

export function TailAdminBanner({
  variant,
  title,
  description,
  action,
  onDismiss,
  className,
  onClose,
}: TailAdminBannerProps) {
  return (
    <TailAdminAlert
      variant={variant}
      title={title}
      description={description}
      action={action}
      dismissible={!!onDismiss || !!onClose}
      onDismiss={onDismiss}
      onClose={onClose}
      className={clsx('mb-6', className)}
    />
  );
}