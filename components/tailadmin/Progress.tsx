'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';
import { TailAdminIcon } from './Icon';

interface TailAdminProgressProps {
  value: number;
  max?: number;
  min?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  showLabel?: boolean;
  label?: ReactNode;
  className?: string;
  animated?: boolean;
  striped?: boolean;
  rounded?: boolean;
  // Backward compatibility
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

const sizeClasses = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-3',
};

const variantClasses = {
  default: 'bg-brand-600 dark:bg-brand-500',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
};

function getVariantFromColor(color?: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  if (color === 'primary') return 'default';
  if (color === 'success') return 'success';
  if (color === 'warning') return 'warning';
  if (color === 'error') return 'error';
  if (color === 'info') return 'info';
  return 'default';
}

export function TailAdminProgress({
  value,
  max = 100,
  min = 0,
  size = 'md',
  variant = 'default',
  showLabel = false,
  label,
  className,
  animated = false,
  striped = false,
  rounded = true,
  color,
}: TailAdminProgressProps) {
  const effectiveVariant = color ? getVariantFromColor(color) : variant;
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <div className="flex items-center justify-between mb-1.5 text-sm">
          <span className="font-medium text-secondary">{label}</span>
          {showLabel && <span className="text-muted tabular-nums">{Math.round(percentage)}%</span>}
        </div>
      )}
      <div
        className={clsx(
          'w-full overflow-hidden bg-gray-100 dark:bg-gray-800',
          sizeClasses[size],
          rounded && 'rounded-full',
          'relative'
        )}
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ? `${label} progress` : 'Progress'}
      >
        <div
          className={clsx(
            'h-full transition-all duration-300 ease-out',
            variantClasses[effectiveVariant],
            rounded && 'rounded-full',
            striped && 'bg-linear-to-r from-transparent via-white/20 to-transparent bg-[length:20px_100%]',
            animated && striped && 'animate-progress-stripes'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Export as both TailAdminProgress and LinearProgress for backward compatibility
export { TailAdminProgress as LinearProgress };

interface TailAdminCircularProgressProps {
  value: number;
  max?: number;
  min?: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  showLabel?: boolean;
  label?: ReactNode;
  className?: string;
  animated?: boolean;
  // Backward compatibility
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

const variantStrokeClasses = {
  default: 'stroke-brand-600 dark:stroke-brand-500',
  success: 'stroke-success',
  warning: 'stroke-warning',
  error: 'stroke-error',
  info: 'stroke-info',
};

export function TailAdminCircularProgress({
  value,
  max = 100,
  min = 0,
  size = 48,
  strokeWidth = 4,
  variant = 'default',
  showLabel = true,
  label,
  className,
  animated = false,
  color,
}: TailAdminCircularProgressProps) {
  const effectiveVariant = color ? getVariantFromColor(color) : variant;
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percentage / 100);

  return (
    <div className={clsx('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          className="text-gray-100 dark:text-gray-800"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={clsx(
            'transition-all duration-500 ease-out',
            variantStrokeClasses[effectiveVariant],
            animated && 'animate-progress-circular'
          )}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      {(showLabel || label) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label ? (
            <span className="text-sm font-medium text-secondary">{label}</span>
          ) : (
            <span className="text-sm font-semibold text-secondary tabular-nums">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
    </div>
  );
}

interface TailAdminStepProgressProps {
  steps: Array<{ label: string; completed?: boolean; active?: boolean; error?: boolean }>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  connectorClassName?: string;
}

const stepSizeClasses = {
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
};

const connectorSizeClasses = {
  sm: 'w-full h-1',
  md: 'w-full h-1.5',
  lg: 'w-full h-2',
};

export function TailAdminStepProgress({
  steps,
  size = 'md',
  className,
  connectorClassName,
}: TailAdminStepProgressProps) {
  return (
    <div className={clsx('relative flex items-start', className)}>
      <div className={clsx('flex-1 flex items-center', connectorSizeClasses[size])}>
        {steps.slice(0, -1).map((_, index) => (
          <div
            key={index}
            className={clsx(
              'flex-1 relative',
              connectorClassName,
              steps[index + 1]?.completed ? 'bg-success' : 'bg-line dark:bg-gray-700'
            )}
          />
        ))}
      </div>
      <ol className="flex items-start" role="list">
        {steps.map((step, index) => (
          <li key={index} className="flex flex-col items-center">
            <div
              className={clsx(
                'relative flex-shrink-0 flex items-center justify-center rounded-full border-2',
                'transition-all duration-300',
                stepSizeClasses[size],
                step.completed
                  ? 'bg-success border-success text-white'
                  : step.error
                    ? 'bg-error border-error text-white'
                    : step.active
                      ? 'bg-brand-600 border-brand-600 text-white'
                      : 'bg-white border-line dark:bg-gray-800 dark:border-gray-600 text-muted'
              )}
            >
              {step.completed ? (
                <TailAdminIcon name="check" className="size-4" />
              ) : step.error ? (
                <TailAdminIcon name="x" className="size-4" />
              ) : (
                <span className="font-semibold">{index + 1}</span>
              )}
            </div>
            <span className={clsx('mt-2 text-center whitespace-nowrap', step.active ? 'font-medium text-secondary' : 'text-sm text-muted')}>
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}