'use client';

import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin Progress components - Linear and Circular progress indicators
 * Replaces MUI LinearProgress and CircularProgress
 */

interface LinearProgressProps {
  value?: number; // 0-100
  max?: number;
  min?: number;
  variant?: 'determinate' | 'indeterminate' | 'buffer' | 'query';
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: ReactNode;
  className?: string;
  'aria-label'?: string;
  'aria-valuetext'?: string;
}

const colorClasses = {
  primary: 'bg-brand-600',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
};

const trackColorClasses = {
  primary: 'bg-brand-100 dark:bg-brand-900/30',
  success: 'bg-success/10 dark:bg-success/20',
  warning: 'bg-warning/10 dark:bg-warning/20',
  error: 'bg-error/10 dark:bg-error/20',
  info: 'bg-info/10 dark:bg-info/20',
};

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

const labelSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export function LinearProgress({
  value = 0,
  max = 100,
  min = 0,
  variant = 'determinate',
  color = 'primary',
  size = 'md',
  showLabel = false,
  label,
  className,
  'aria-label': ariaLabel,
  'aria-valuetext': ariaValueText,
}: LinearProgressProps) {
  const clampedValue = Math.max(min, Math.min(max, value));
  const percentage = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0;

  if (variant === 'indeterminate') {
    return (
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        className={clsx('relative overflow-hidden rounded-full', sizeClasses[size], trackColorClasses[color], className)}
      >
        <div
          className={clsx(
            'absolute inset-0 animate-[indeterminate_2s_ease-in-out_infinite]',
            colorClasses[color],
            'origin-left-right will-change-[transform]',
          )}
          style={{
            transform: 'translateX(-100%)',
          }}
        />
        <style jsx>{`
          @keyframes indeterminate {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={clampedValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={ariaValueText ?? `${Math.round(percentage)}%`}
      className={clsx('relative overflow-hidden rounded-full', sizeClasses[size], trackColorClasses[color], className)}
    >
      <div
        className={clsx(
          'h-full transition-all duration-300 ease-out',
          colorClasses[color],
        )}
        style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
      />
      {(showLabel || label) && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={clsx('font-medium text-white/90 drop-shadow', labelSizeClasses[size])}>
            {label ?? `${Math.round(percentage)}%`}
          </span>
        </div>
      )}
    </div>
  );
}

interface CircularProgressProps {
  value?: number; // 0-100
  max?: number;
  min?: number;
  size?: number; // diameter in pixels
  thickness?: number; // stroke width
  variant?: 'determinate' | 'indeterminate';
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  showLabel?: boolean;
  label?: ReactNode;
  className?: string;
  'aria-label'?: string;
  'aria-valuetext'?: string;
}

const circularColorClasses = {
  primary: 'text-brand-600',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  info: 'text-info',
};

const circularTrackColorClasses = {
  primary: 'text-brand-100 dark:text-brand-900',
  success: 'text-success/20',
  warning: 'text-warning/20',
  error: 'text-error/20',
  info: 'text-info/20',
};

export function CircularProgress({
  value = 0,
  max = 100,
  min = 0,
  size = 48,
  thickness = 4,
  variant = 'determinate',
  color = 'primary',
  showLabel = false,
  label,
  className,
  'aria-label': ariaLabel,
  'aria-valuetext': ariaValueText,
}: CircularProgressProps) {
  const clampedValue = Math.max(min, Math.min(max, value));
  const percentage = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percentage / 100);

  const svgStyles: React.CSSProperties = {
    width: size,
    height: size,
    transform: 'rotate(-90deg)',
  };

  const circleStyles: React.CSSProperties = {
    strokeDasharray: circumference,
    strokeDashoffset: variant === 'indeterminate' ? 0 : strokeDashoffset,
    transition: variant === 'determinate' ? 'stroke-dashoffset 0.3s ease-out' : 'none',
  };

  if (variant === 'indeterminate') {
    return (
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
        className={clsx('relative inline-flex', className)}
        style={{ width: size, height: size }}
      >
        <svg className="w-full h-full" viewBox={`0 0 ${size} ${size}`} style={svgStyles}>
          <circle
            className={clsx('fill-none', circularTrackColorClasses[color])}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={thickness}
          />
          <circle
            className={clsx('fill-none animate-[spin_1s_linear_infinite]', circularColorClasses[color])}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={thickness}
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeLinecap="round"
            style={{
              animation: 'spin 1s linear infinite, dash 1.5s ease-in-out infinite',
            }}
          />
          <style jsx>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
            @keyframes dash {
              0% { stroke-dashoffset: 0; }
              50% { stroke-dashoffset: ${circumference}; }
              100% { stroke-dashoffset: ${circumference * 2}; }
            }
          `}</style>
        </svg>
        {(showLabel || label) && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-semibold text-gray-900 dark:text-white">
              {label ?? <span className="animate-pulse">···</span>}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={clampedValue}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={ariaValueText ?? `${Math.round(percentage)}%`}
      className={clsx('relative inline-flex', className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} style={svgStyles}>
        <circle
          className={clsx('fill-none', circularTrackColorClasses[color])}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={thickness}
        />
        <circle
          className={clsx('fill-none transition-all duration-300 ease-out', circularColorClasses[color])}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={thickness}
          strokeLinecap="round"
          style={circleStyles}
        />
      </svg>
      {(showLabel || label) && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-semibold text-gray-900 dark:text-white">
            {label ?? `${Math.round(percentage)}%`}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * StepProgress - for multi-step processes
 */
interface StepProgressProps {
  steps: Array<{ label: string; description?: string; icon?: ReactNode }>;
  currentStep: number; // 0-indexed
  completedSteps?: number[];
  variant?: 'horizontal' | 'vertical';
  className?: string;
}

export function StepProgress({
  steps,
  currentStep,
  completedSteps = [],
  variant = 'horizontal',
  className,
}: StepProgressProps) {
  const isCompleted = (index: number) => completedSteps.includes(index) || index < currentStep;
  const isCurrent = (index: number) => index === currentStep;

  if (variant === 'vertical') {
    return (
      <ol className={clsx('flex flex-col gap-6', className)} role="list" aria-label="Step progress">
        {steps.map((step, index) => (
          <li key={index} className="relative flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={clsx(
                  'flex size-10 items-center justify-center rounded-full border-2 transition-colors z-10',
                  isCompleted(index)
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : isCurrent(index)
                    ? 'bg-white border-brand-600 text-brand-600 ring-4 ring-brand-100 dark:ring-brand-900'
                    : 'bg-white border-gray-300 text-gray-400 dark:border-gray-600 dark:bg-gray-800',
                )}
              >
                {isCompleted(index) && !isCurrent(index) ? (
                  <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : step.icon ? (
                  <span className={clsx('size-5', isCompleted(index) && 'text-white')}>{step.icon}</span>
                ) : (
                  <span className={clsx('font-semibold', isCompleted(index) ? 'text-white' : 'text-gray-500')}>
                    {index + 1}
                  </span>
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={clsx(
                    'w-0.5 flex-1 transition-colors',
                    isCompleted(index) ? 'bg-brand-600' : 'bg-gray-200 dark:bg-gray-700',
                  )}
                />
              )}
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <p className={clsx('font-medium', isCurrent(index) ? 'text-gray-900 dark:text-white' : 'text-gray-500')}>
                {step.label}
              </p>
              {step.description && (
                <p className={clsx('mt-0.5 text-sm', isCurrent(index) ? 'text-gray-500' : 'text-gray-400')}>
                  {step.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className={clsx('flex items-start gap-4 overflow-x-auto pb-4', className)} role="list" aria-label="Step progress">
      {steps.map((step, index) => (
        <li key={index} className="flex-shrink-0 flex flex-col items-center">
          <div
            className={clsx(
              'relative flex size-10 items-center justify-center rounded-full border-2 transition-colors',
              isCompleted(index)
                ? 'bg-brand-600 border-brand-600 text-white'
                : isCurrent(index)
                ? 'bg-white border-brand-600 text-brand-600 ring-4 ring-brand-100 dark:ring-brand-900'
                : 'bg-white border-gray-300 text-gray-400 dark:border-gray-600 dark:bg-gray-800',
            )}
          >
            {isCompleted(index) && !isCurrent(index) ? (
              <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            ) : step.icon ? (
              <span className={clsx('size-5', isCompleted(index) && 'text-white')}>{step.icon}</span>
            ) : (
              <span className={clsx('font-semibold', isCompleted(index) ? 'text-white' : 'text-gray-500')}>
                {index + 1}
              </span>
            )}
          </div>
          <div className="mt-3 w-40 text-center">
            <p className={clsx('font-medium text-sm truncate', isCurrent(index) ? 'text-gray-900 dark:text-white' : 'text-gray-500')}>
              {step.label}
            </p>
            {step.description && (
              <p className={clsx('mt-0.5 text-xs truncate', isCurrent(index) ? 'text-gray-500' : 'text-gray-400')}>
                {step.description}
              </p>
            )}
          </div>
          {index < steps.length - 1 && (
            <div
              className={clsx(
                'absolute top-5 left-1/2 w-full h-0.5 -translate-x-1/2 transition-colors',
                isCompleted(index) ? 'bg-brand-600' : 'bg-gray-200 dark:bg-gray-700',
              )}
              aria-hidden="true"
            />
          )}
        </li>
      ))}
    </ol>
  );
}