'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';

export interface DropdownItem {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
  labelClassName?: string;
  shortcut?: string;
}

interface TailAdminDropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  position?: 'bottom' | 'top' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  className?: string;
  menuClassName?: string;
  triggerClassName?: string;
  closeOnClick?: boolean;
  closeOnScroll?: boolean;
}

const positionClasses = {
  bottom: 'top-full mt-1',
  top: 'bottom-full mb-1',
  left: 'right-full mr-1',
  right: 'left-full ml-1',
};

const alignClasses = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
};

export function TailAdminDropdown({
  trigger,
  items,
  position = 'bottom',
  align = 'start',
  className,
  menuClassName,
  triggerClassName,
  closeOnClick = true,
  closeOnScroll = true,
}: TailAdminDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleScroll = () => {
      if (closeOnScroll) setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('scroll', handleScroll, true);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeOnScroll]);

  const handleTriggerClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleItemClick = (item: DropdownItem) => {
    if (item.disabled) return;
    item.onClick?.();
    if (closeOnClick) setIsOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const enabledItems = items.filter((item) => !item.divider && !item.disabled);
    const currentEnabledIndex = enabledItems.findIndex((_, i) => i === index);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        // Focus next item
        break;
      case 'ArrowUp':
        event.preventDefault();
        // Focus previous item
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        const item = items[index];
        if (!item.divider && !item.disabled) {
          handleItemClick(item);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        triggerRef.current?.focus();
        break;
    }
  };

  return (
    <div
      ref={dropdownRef}
      className={clsx('relative inline-flex', className)}
    >
      <div
        ref={triggerRef}
        className={clsx('inline-flex', triggerClassName)}
        onClick={handleTriggerClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {trigger}
      </div>

      {isOpen && (
        <div
          className={clsx(
            'absolute z-50 min-w-[160px] max-w-[320px]',
            'rounded-xl border border-line bg-white dark:bg-gray-900',
            'shadow-theme-lg animate-fade-in',
            'py-1.5',
            positionClasses[position],
            alignClasses[align],
            menuClassName
          )}
          role="menu"
        >
          {items.map((item, index) => (
            item.divider ? (
              <div key={`divider-${index}`} className="h-px bg-line my-1" role="separator" />
            ) : (
              <button
                key={index}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => handleItemClick(item)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                tabIndex={-1}
                className={clsx(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'transition-colors',
                  'text-secondary hover:bg-gray-100 dark:hover:bg-white/5',
                  item.disabled && 'opacity-50 cursor-not-allowed',
                  item.danger && 'text-error hover:bg-error/5',
                  item.labelClassName
                )}
              >
                {item.icon && <span className="flex-shrink-0 size-4" aria-hidden="true">{item.icon}</span>}
                <span className="flex-1 truncate">{item.label}</span>
                {item.shortcut && (
                  <kbd className="flex-shrink-0 px-1.5 py-0.5 text-[10px] font-mono text-muted bg-gray-100 dark:bg-white/10 rounded">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            )
          ))}
        </div>
      )}
    </div>
  );
}

interface TailAdminDropdownTriggerProps {
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function TailAdminDropdownTrigger({
  children,
  className,
  'aria-label': ariaLabel,
}: TailAdminDropdownTriggerProps) {
  return (
    <button
      type="button"
      className={clsx('inline-flex items-center gap-1.5', className)}
      aria-label={ariaLabel}
    >
      {children}
      <TailAdminIcon name="chevron-down" className="size-4" />
    </button>
  );
}