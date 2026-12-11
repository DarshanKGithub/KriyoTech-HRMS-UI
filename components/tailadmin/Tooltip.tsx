'use client';

import { useState, type ReactNode, type HTMLAttributes } from 'react';
import clsx from 'clsx';

interface TailAdminTooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  className?: string;
}

const positionClasses = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowClasses = {
  top: 'bottom-[-4px] left-1/2 -translate-x-1/2 border-t-brand-900 dark:border-t-gray-800',
  bottom: 'top-[-4px] left-1/2 -translate-x-1/2 border-b-brand-900 dark:border-b-gray-800',
  left: 'right-[-4px] top-1/2 -translate-y-1/2 border-l-brand-900 dark:border-l-gray-800',
  right: 'left-[-4px] top-1/2 -translate-y-1/2 border-r-brand-900 dark:border-r-gray-800',
};

export function TailAdminTooltip({
  content,
  children,
  position = 'top',
  delay = 200,
  className,
}: TailAdminTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const showTooltip = () => {
    if (timeoutId) clearTimeout(timeoutId);
    const id = setTimeout(() => setIsVisible(true), delay);
    setTimeoutId(id);
  };

  const hideTooltip = () => {
    if (timeoutId) clearTimeout(timeoutId);
    setIsVisible(false);
  };

  const childProps: HTMLAttributes<HTMLElement> = {
    onMouseEnter: showTooltip,
    onMouseLeave: hideTooltip,
    onFocus: showTooltip,
    onBlur: hideTooltip,
    onTouchStart: showTooltip,
    onTouchEnd: hideTooltip,
  };

  // Clone the child element and add our event handlers
  const childWithProps = Array.isArray(children) ? children[0] : children;
  const enhancedChild = childWithProps && typeof childWithProps === 'object' && 'props' in childWithProps
    ? { ...childWithProps, props: { ...childWithProps.props, ...childProps } }
    : childWithProps;

  return (
    <div className="relative inline-flex" {...childProps}>
      {enhancedChild}
      {isVisible && (
        <div
          className={clsx(
            'absolute z-50 flex w-max items-center px-2.5 py-1.5 text-[11px] font-medium text-white',
            'rounded bg-brand-900 dark:bg-gray-800',
            'shadow-theme-lg animate-fade-in',
            'whitespace-nowrap',
            positionClasses[position],
            className
          )}
          role="tooltip"
        >
          {content}
          <div
            className={clsx(
              'absolute size-0 border-2 border-transparent',
              arrowClasses[position]
            )}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}

interface TailAdminTooltipTriggerProps {
  children: ReactNode;
  'aria-label'?: string;
  className?: string;
}

export function TailAdminTooltipTrigger({ children, 'aria-label': ariaLabel, className }: TailAdminTooltipTriggerProps) {
  return (
    <span
      className={clsx('inline-flex cursor-help', className)}
      aria-label={ariaLabel}
      tabIndex={0}
    >
      {children}
    </span>
  );
}