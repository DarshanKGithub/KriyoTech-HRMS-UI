'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

interface TailAdminLoadingStateProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'dots' | 'pulse' | 'skeleton';
  className?: string;
  overlay?: boolean;
}

export function TailAdminLoadingState({
  label,
  size = 'md',
  variant = 'spinner',
  className,
  overlay = false,
}: TailAdminLoadingStateProps) {
  const sizeClasses = {
    sm: 'size-4',
    md: 'size-6',
    lg: 'size-8',
  };

  const spinner = (
    <svg
      className={clsx('animate-spin text-brand-600', sizeClasses[size])}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );

  const dots = (
    <div className="flex items-center gap-1" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={clsx(
            'rounded-full animate-bounce',
            size === 'sm' && 'size-1.5',
            size === 'md' && 'size-2',
            size === 'lg' && 'size-3',
            'bg-brand-600'
          )}
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );

  const pulse = (
    <div
      className={clsx(
        'rounded animate-pulse bg-brand-100 dark:bg-brand-900',
        size === 'sm' && 'size-4',
        size === 'md' && 'size-6',
        size === 'lg' && 'size-8'
      )}
      aria-hidden="true"
    />
  );

  const skeleton = (
    <div
      className={clsx(
        'rounded animate-pulse bg-gray-100 dark:bg-gray-800',
        className
      )}
      style={{ height: size === 'sm' ? '0.5rem' : size === 'md' ? '1rem' : '1.5rem' }}
      aria-hidden="true"
    />
  );

  const loader = variant === 'dots' ? dots : variant === 'pulse' ? pulse : variant === 'skeleton' ? skeleton : spinner;

  const content = (
    <div className={clsx('flex flex-col items-center gap-2', className)}>
      <div className="flex items-center justify-center">{loader}</div>
      {label && <p className="text-sm text-muted text-center">{label}</p>}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}

interface TailAdminSkeletonProps {
  variant?: 'text' | 'card' | 'table' | 'avatar' | 'button';
  lines?: number;
  className?: string;
}

export function TailAdminSkeleton({
  variant = 'text',
  lines = 3,
  className,
}: TailAdminSkeletonProps) {
  const baseClass = 'animate-pulse bg-gray-100 dark:bg-gray-800 rounded';

  switch (variant) {
    case 'text':
      return (
        <div className={clsx('space-y-2', className)}>
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={clsx(
                baseClass,
                'h-4',
                i === lines - 1 && 'w-3/4',
                'w-full'
              )}
            />
          ))}
        </div>
      );

    case 'card':
      return (
        <div className={clsx('rounded-2xl border border-line bg-white dark:bg-gray-900 p-5 space-y-4', className)}>
          <div className="flex items-center gap-4">
            <div className={`${baseClass} size-12 rounded-full`} />
            <div className="flex-1 space-y-2">
              <div className={`${baseClass} h-4 w-1/4`} />
              <div className={`${baseClass} h-3 w-1/3`} />
            </div>
          </div>
          <div className="space-y-2">
            {Array.from({ length: lines - 1 }).map((_, i) => (
              <div key={i} className={`${baseClass} h-4`} />
            ))}
          </div>
        </div>
      );

    case 'table':
      return (
        <div className={clsx('rounded-2xl border border-line bg-white dark:bg-gray-900 overflow-hidden', className)}>
          <div className="border-b border-line bg-canvas px-4 py-3">
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={`${baseClass} h-4 w-full`} />
              ))}
            </div>
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 5 }).map((_, row) => (
              <div key={row} className="px-4 py-3">
                <div className="grid grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className={`${baseClass} h-4 w-full`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'avatar':
      return (
        <div className={clsx(`${baseClass} size-12 rounded-full`, className)} />
      );

    case 'button':
      return (
        <div className={clsx(`${baseClass} h-10 px-6 rounded-lg`, className)} />
      );

    default:
      return <div className={clsx(baseClass, className)} />;
  }
}

interface TailAdminPageSkeletonProps {
  title?: boolean;
  stats?: number;
  table?: boolean;
  className?: string;
}

export function TailAdminPageSkeleton({
  title = true,
  stats = 4,
  table = true,
  className,
}: TailAdminPageSkeletonProps) {
  return (
    <div className={clsx('space-y-6', className)}>
      {title && (
        <div className="flex items-center gap-4">
          <TailAdminSkeleton variant="text" lines={1} className="w-48" />
          <TailAdminSkeleton variant="text" lines={1} className="w-64" />
        </div>
      )}
      {stats > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: stats }).map((_, i) => (
            <TailAdminSkeleton key={i} variant="card" />
          ))}
        </div>
      )}
      {table && <TailAdminSkeleton variant="table" />}
    </div>
  );
}