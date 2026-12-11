'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin Tooltip component - CSS-based tooltip with hover/focus support
 * Replaces MUI Tooltip with lightweight implementation
 */

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';
type TooltipSize = 'sm' | 'md' | 'lg';

interface TailAdminTooltipProps {
  children: ReactNode;
  content: ReactNode;
  placement?: TooltipPlacement;
  size?: TooltipSize;
  delay?: number;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
}

const placementStyles: Record<TooltipPlacement, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowStyles: Record<TooltipPlacement, string> = {
  top: 'bottom-[-4px] left-1/2 -translate-x-1/2 border-t-gray-900 dark:border-t-gray-800',
  bottom: 'top-[-4px] left-1/2 -translate-x-1/2 border-b-gray-900 dark:border-b-gray-800',
  left: 'right-[-4px] top-1/2 -translate-y-1/2 border-l-gray-900 dark:border-l-gray-800',
  right: 'left-[-4px] top-1/2 -translate-y-1/2 border-r-gray-900 dark:border-r-gray-800',
};

const sizeStyles: Record<TooltipSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
};

export function TailAdminTooltip({
  children,
  content,
  placement = 'top',
  size = 'md',
  delay = 200,
  disabled = false,
  className,
  contentClassName,
}: TailAdminTooltipProps) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const contentId = useId();
  const childRef = useRef<HTMLElement>(null);

  const showTooltip = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => setVisible(true), delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      hideTooltip();
    }
  };

  // Clone child to add ref and event handlers
  const childWithProps = typeof children === 'object' && children !== null && 'props' in children
    ? children
    : null;

  // For function children or multiple children, wrap in a span
  const renderedChild = (
    <span
      ref={childRef}
      tabIndex={0}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
      onKeyDown={handleKeyDown}
      className={clsx('inline-block relative', className)}
      aria-describedby={visible ? contentId : undefined}
    >
      {children}
    </span>
  );

  if (!visible || disabled) {
    return renderedChild;
  }

  return (
    <>
      {renderedChild}
      <div
        id={contentId}
        role="tooltip"
        className={clsx(
          'fixed z-[100] pointer-events-none',
          placementStyles[placement],
          'animate-in fade-in-0 zoom-in-95 duration-150',
        )}
        style={{
          // Position will be calculated by the portal
        }}
      >
        <div
          className={clsx(
            'relative rounded-lg bg-gray-900 text-white shadow-lg whitespace-nowrap',
            sizeStyles[size],
            contentClassName,
          )}
        >
          {content}
          <div
            className={clsx(
              'absolute size-2.5 rotate-45 bg-gray-900',
              arrowStyles[placement],
            )}
            aria-hidden="true"
          />
        </div>
      </div>
    </>
  );
}

/**
 * Portal-based tooltip for complex positioning (renders at body level)
 */
interface PortalTooltipProps extends Omit<TailAdminTooltipProps, 'children'> {
  triggerRef: React.RefObject<HTMLElement>;
  open: boolean;
  onClose: () => void;
}

export function TailAdminPortalTooltip({
  content,
  placement = 'top',
  size = 'md',
  triggerRef,
  open,
  onClose,
  contentClassName,
}: PortalTooltipProps) {
  const contentId = useId();

  if (!open || !triggerRef.current) return null;

  // This would need a portal implementation
  // For now, return the inline version
  return (
    <div
      id={contentId}
      role="tooltip"
      className={clsx(
        'fixed z-[100] pointer-events-none animate-in fade-in-0 zoom-in-95 duration-150',
        placementStyles[placement],
      )}
    >
      <div
        className={clsx(
          'relative rounded-lg bg-gray-900 text-white shadow-lg whitespace-nowrap',
          sizeStyles[size],
          contentClassName,
        )}
      >
        {content}
        <div
          className={clsx(
            'absolute size-2.5 rotate-45 bg-gray-900',
            arrowStyles[placement],
          )}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/**
 * Simple CSS-only tooltip wrapper for basic use cases
 */
interface SimpleTooltipProps {
  children: ReactNode;
  label: string;
  placement?: TooltipPlacement;
}

export function SimpleTooltip({ children, label, placement = 'top' }: SimpleTooltipProps) {
  const contentId = useId();

  return (
    <span
      className="relative inline-block"
      tabIndex={0}
      role="tooltip"
      aria-label={label}
      aria-describedby={contentId}
    >
      {children}
      <span
        id={contentId}
        className={clsx(
          'absolute invisible opacity-0 transition-opacity duration-200 z-10 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white shadow-lg',
          placementStyles[placement],
        )}
      >
        {label}
        <span
          className={clsx(
            'absolute size-2.5 rotate-45 bg-gray-900',
            arrowStyles[placement],
          )}
          aria-hidden="true"
        />
      </span>
    </span>
  );
}