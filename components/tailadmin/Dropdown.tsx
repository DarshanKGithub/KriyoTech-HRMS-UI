'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';

/**
 * TailAdmin Dropdown component - accessible dropdown menu
 * Replaces MUI Menu/Popover with lightweight implementation
 */

export interface DropdownItem {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  dangerous?: boolean;
  divider?: boolean;
  shortcut?: string;
}

export interface DropdownSection {
  label?: string;
  items: DropdownItem[];
}

interface TailAdminDropdownProps {
  trigger: ReactNode;
  items: DropdownItem[] | DropdownSection[];
  placement?: 'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  align?: 'start' | 'center' | 'end';
  offset?: number;
  closeOnClick?: boolean;
  closeOnEscape?: boolean;
  className?: string;
  menuClassName?: string;
  triggerClassName?: string;
  'aria-label'?: string;
}

const placementStyles = {
  bottom: 'top-full left-0 mt-1',
  top: 'bottom-full left-0 mb-1',
  left: 'right-full top-0 mr-1',
  right: 'left-full top-0 ml-1',
  'bottom-start': 'top-full left-0 mt-1',
  'bottom-end': 'top-full right-0 mt-1',
  'top-start': 'bottom-full left-0 mb-1',
  'top-end': 'bottom-full right-0 mb-1',
};

export function TailAdminDropdown({
  trigger,
  items,
  placement = 'bottom-start',
  align = 'start',
  offset = 4,
  closeOnClick = true,
  closeOnEscape = true,
  className,
  menuClassName,
  triggerClassName,
  'aria-label': ariaLabel,
}: TailAdminDropdownProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const menuId = useId();
  const triggerId = useId();

  const isSectioned = items.length > 0 && 'items' in items[0];

  const closeMenu = () => setOpen(false);
  const toggleMenu = () => setOpen((prev) => !prev);

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          closeMenu();
        }
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    if (closeOnEscape) document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, closeOnEscape]);

  // Focus management
  useEffect(() => {
    if (open) {
      menuRef.current?.focus();
    }
  }, [open]);

  const handleItemClick = (item: DropdownItem) => {
    if (item.disabled) return;
    item.onClick?.();
    if (closeOnClick) closeMenu();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;

    const focusableItems = menuRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled])',
    );

    if (!focusableItems?.length) return;

    const currentIndex = Array.from(focusableItems).findIndex(
      (el) => el === document.activeElement,
    );

    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = (currentIndex + 1) % focusableItems.length;
        break;
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = (currentIndex - 1 + focusableItems.length) % focusableItems.length;
        break;
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        nextIndex = focusableItems.length - 1;
        break;
      case 'Escape':
        event.preventDefault();
        closeMenu();
        triggerRef.current?.focus();
        return;
      case 'Tab':
        closeMenu();
        return;
      default:
        return;
    }

    focusableItems[nextIndex]?.focus();
  };

  if (!open) {
    return (
      <div className={clsx('inline-block relative', className)}>
        <span
          ref={triggerRef}
          onClick={toggleMenu}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
            }
          }}
          className={clsx('inline-flex', triggerClassName)}
          aria-haspopup="menu"
          aria-expanded="false"
          aria-controls={menuId}
          id={triggerId}
        >
          {trigger}
        </span>
      </div>
    );
  }

  return (
    <div className={clsx('inline-block relative', className)}>
      <span
        ref={triggerRef}
        onClick={toggleMenu}
        className={clsx('inline-flex', triggerClassName)}
        aria-haspopup="menu"
        aria-expanded="true"
        aria-controls={menuId}
        id={triggerId}
      >
        {trigger}
      </span>

      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={clsx(
          'fixed z-[100] min-w-[180px] max-h-96 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-theme-lg py-1.5 animate-in fade-in-100 duration-150',
          'dark:border-gray-800 dark:bg-gray-900',
          placementStyles[placement],
          menuClassName,
        )}
        style={{ maxWidth: 'calc(100vw - 32px)' }}
        aria-label={ariaLabel}
        aria-orientation="vertical"
      >
        {isSectioned ? (
          (items as DropdownSection[]).map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.label && (
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {section.label}
                </div>
              )}
              {section.items.map((item, itemIndex) => (
                item.divider ? (
                  <div key={`divider-${itemIndex}`} className="my-1 border-t border-gray-200 dark:border-gray-800" role="separator" />
                ) : (
                  <button
                    key={itemIndex}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    disabled={item.disabled}
                    onClick={() => handleItemClick(item)}
                    className={clsx(
                      'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm text-left transition-colors',
                      item.disabled
                        ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                        : item.dangerous
                        ? 'text-error-700 hover:bg-error-50 dark:hover:bg-error-500/10 focus:bg-error-50 dark:focus:bg-error-500/10'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5 focus:bg-gray-100 dark:focus:bg-white/5',
                    )}
                    aria-disabled={item.disabled}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {item.icon && <span className="flex size-4 shrink-0" aria-hidden="true">{item.icon}</span>}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.shortcut && (
                      <span className="ml-2 text-[10px] text-gray-400 dark:text-gray-500 font-mono">{item.shortcut}</span>
                    )}
                  </button>
                )
              ))}
            </div>
          ))
        ) : (
          (items as DropdownItem[]).map((item, index) => (
            item.divider ? (
              <div key={`divider-${index}`} className="my-1 border-t border-gray-200 dark:border-gray-800" role="separator" />
            ) : (
              <button
                key={index}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                onClick={() => handleItemClick(item)}
                className={clsx(
                  'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm text-left transition-colors',
                  item.disabled
                    ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : item.dangerous
                    ? 'text-error-700 hover:bg-error-50 dark:hover:bg-error-500/10 focus:bg-error-50 dark:focus:bg-error-500/10'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5 focus:bg-gray-100 dark:focus:bg-white/5',
                )}
                aria-disabled={item.disabled}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {item.icon && <span className="flex size-4 shrink-0" aria-hidden="true">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.shortcut && (
                  <span className="ml-2 text-[10px] text-gray-400 dark:text-gray-500 font-mono">{item.shortcut}</span>
                )}
              </button>
            )
          ))
        )}
      </div>
    </div>
  );
}

/**
 * Simple dropdown trigger button with chevron
 */
interface DropdownTriggerProps {
  label: string;
  icon?: ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
  children?: ReactNode;
}

export function DropdownTrigger({
  label,
  icon,
  variant = 'outline',
  size = 'md',
  className,
  disabled,
  children,
}: DropdownTriggerProps) {
  const variantStyles = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    outline: 'border border-line bg-white text-secondary hover:bg-canvas',
    ghost: 'text-secondary hover:bg-gray-100 dark:hover:bg-white/5',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {icon && <span className="flex size-4" aria-hidden="true">{icon}</span>}
      {label}
      {children && <span>{children}</span>}
      <TailAdminIcon name="chevron-down" className="size-4" aria-hidden="true" />
    </button>
  );
}