'use client';

import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';

export interface TabItem {
  label: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
  href?: string;
}

interface TailAdminTabsProps {
  tabs: TabItem[];
  activeTab: number;
  onChange: (index: number) => void;
  variant?: 'line' | 'enclosed' | 'soft';
  className?: string;
  fullWidth?: boolean;
  // Backward compatibility
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

export function TailAdminTabs({
  tabs,
  activeTab,
  onChange,
  variant = 'line',
  className,
  fullWidth = false,
  ariaLabel = 'Tab navigation',
}: TailAdminTabsProps) {
  const baseStyles = 'flex items-center gap-1 text-sm font-medium transition-colors duration-150';
  const variantStyles = {
    line: 'border-b-2 border-transparent',
    enclosed: 'rounded-lg',
    soft: 'rounded-lg',
  };
  const activeStyles = {
    line: 'text-brand-600 border-brand-600 dark:text-brand-400 dark:border-brand-400',
    enclosed: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300',
    soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300',
  };
  const inactiveStyles = {
    line: 'text-muted hover:text-secondary hover:border-transparent',
    enclosed: 'text-muted hover:bg-gray-100 dark:hover:bg-white/5',
    soft: 'text-muted hover:bg-gray-100 dark:hover:bg-white/5',
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={clsx(
        'flex',
        fullWidth ? 'w-full' : '',
        variant === 'line' ? 'border-b border-line' : 'gap-1',
        className
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = index === activeTab;
        const isDisabled = tab.disabled;

        return (
          <button
            key={index}
            role="tab"
            aria-selected={isActive}
            aria-disabled={isDisabled}
            aria-controls={`tabpanel-${index}`}
            id={`tab-${index}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => !isDisabled && onChange(index)}
            disabled={isDisabled}
            className={clsx(
              baseStyles,
              variantStyles[variant],
              isActive ? activeStyles[variant] : inactiveStyles[variant],
              isDisabled && 'opacity-50 cursor-not-allowed',
              fullWidth ? 'flex-1 justify-center' : 'px-4 py-2.5',
              tab.icon && 'flex items-center gap-2',
              variant === 'line' && 'pb-3 -mb-px',
              variant !== 'line' && 'px-3 py-2'
            )}
          >
            {tab.icon && <span className="flex-shrink-0" aria-hidden="true">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={clsx(
                  'ml-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-full',
                  isActive
                    ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface TailAdminTabPanelsProps {
  children: ReactNode;
  className?: string;
}

export function TailAdminTabPanels({ children, className }: TailAdminTabPanelsProps) {
  return <div className={clsx('mt-4', className)}>{children}</div>;
}

interface TailAdminTabPanelProps {
  index: number;
  activeIndex?: number;
  children: ReactNode;
  className?: string;
  // Backward compatibility
  value?: number;
}

export function TailAdminTabPanel({ index, activeIndex, children, className, value }: TailAdminTabPanelProps) {
  // Support both index/activeIndex and value props for backward compatibility
  const isActive = value !== undefined ? value === index : (activeIndex !== undefined ? activeIndex === index : false);
  if (!isActive) return null;

  return (
    <div
      role="tabpanel"
      aria-labelledby={`tab-${index}`}
      id={`tabpanel-${index}`}
      className={clsx('animate-fade-in', className)}
    >
      {children}
    </div>
  );
}