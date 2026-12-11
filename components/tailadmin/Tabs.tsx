'use client';

import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin Tabs component - replaces MUI Tabs
 * Supports line, enclosed, and soft variants
 */
export interface TabItem {
  label: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
  key?: string;
}

interface TailAdminTabsProps {
  tabs: TabItem[];
  activeTab: number;
  onChange: (index: number) => void;
  variant?: 'line' | 'enclosed' | 'soft';
  className?: string;
  ariaLabel?: string;
}

export function TailAdminTabs({
  tabs,
  activeTab,
  onChange,
  variant = 'line',
  className,
  ariaLabel = 'Tab navigation',
}: TailAdminTabsProps) {
  const variantStyles = {
    line: 'border-b border-line',
    enclosed: 'bg-canvas rounded-lg p-1',
    soft: 'bg-transparent',
  };

  const tabStyles = {
    line: 'border-b-2 -mb-px',
    enclosed: 'rounded-md',
    soft: 'rounded-md',
  };

  const activeStyles = {
    line: 'border-brand-500 text-brand-600 dark:text-brand-300',
    enclosed: 'bg-white text-brand-600 dark:bg-brand-600 dark:text-white shadow-theme-xs',
    soft: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300',
  };

  const inactiveStyles = {
    line: 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white',
    enclosed: 'text-gray-700 hover:bg-white/50 dark:text-gray-300 dark:hover:bg-white/10',
    soft: 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white',
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={clsx('flex gap-1 overflow-x-auto', variantStyles[variant], className)}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.key ?? tab.label}
          role="tab"
          id={`tab-${index}`}
          aria-selected={activeTab === index}
          aria-controls={`tabpanel-${index}`}
          tabIndex={activeTab === index ? 0 : -1}
          disabled={tab.disabled}
          onClick={() => !tab.disabled && onChange(index)}
          onKeyDown={(e) => {
            if (tab.disabled) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              const next = (index + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
              if (!tabs[next].disabled) {
                onChange(next);
                document.getElementById(`tab-${next}`)?.focus();
              }
            }
          }}
          className={clsx(
            'shrink-0 px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 whitespace-nowrap',
            tabStyles[variant],
            activeTab === index ? activeStyles[variant] : inactiveStyles[variant],
            tab.disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          <span className="flex items-center gap-1.5">
            {tab.icon && <span className="flex size-4" aria-hidden="true">{tab.icon}</span>}
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={clsx(
                  'inline-flex items-center justify-center min-w-5 h-5 rounded-full px-1.5 text-[10px] font-semibold',
                  activeTab === index
                    ? variant === 'enclosed'
                      ? 'bg-white/30 text-brand-600 dark:bg-white/20 dark:text-white'
                      : 'bg-brand-100 text-brand-600 dark:bg-brand-400/20 dark:text-brand-200'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
                )}
              >
                {tab.count}
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * TabPanel - use with TailAdminTabs for accessible tab panels
 */
interface TailAdminTabPanelProps {
  children?: ReactNode;
  index: number;
  value: number;
  className?: string;
}

export function TailAdminTabPanel({ children, index, value, className }: TailAdminTabPanelProps) {
  if (value !== index) return null;
  return (
    <div
      role="tabpanel"
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      className={clsx('mt-4', className)}
    >
      {children}
    </div>
  );
}