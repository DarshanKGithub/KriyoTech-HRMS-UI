'use client';

import { useId, useRef, useState, useEffect, type ReactNode, type SelectHTMLAttributes, type ChangeEvent } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';

/**
 * TailAdmin Select component - supports both legacy (children) and new (options) patterns
 * Replaces MUI Select/Autocomplete
 */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  description?: string;
}

export interface SelectOptGroup {
  label: string;
  options: SelectOption[];
}

type SelectItem = SelectOption | SelectOptGroup;

// Type for onChange that accepts both string (new pattern) and ChangeEvent (legacy pattern)
type SelectOnChange = (value: string) => void;
type LegacySelectOnChange = (event: ChangeEvent<HTMLSelectElement>) => void;
type UnifiedSelectOnChange = SelectOnChange | LegacySelectOnChange;

interface TailAdminSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'onChange'> {
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  options?: SelectItem[];
  value?: string;
  onChange?: UnifiedSelectOnChange;
  searchable?: boolean;
  clearable?: boolean;
  className?: string;
  menuClassName?: string;
  optionClassName?: string;
  groupClassName?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  'aria-label'?: string;
  // Legacy children support
  children?: ReactNode;
}

function flattenOptions(items: SelectItem[]): SelectOption[] {
  return items.flatMap((item) => ('options' in item ? item.options : [item]));
}

export function TailAdminSelect({
  label,
  hint,
  error,
  placeholder = 'Select an option',
  options = [],
  value = '',
  onChange,
  searchable = false,
  clearable = false,
  className,
  menuClassName,
  optionClassName,
  groupClassName,
  disabled = false,
  required = false,
  id,
  name,
  'aria-label': ariaLabel,
  children,
}: TailAdminSelectProps) {
  const generatedId = useId();
  const selectId = id ?? name ?? generatedId;
  const feedbackId = selectId ? `${selectId}-feedback` : undefined;
  const menuId = `${selectId}-menu`;
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nativeSelectRef = useRef<HTMLSelectElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const allOptions = children ? undefined : options;
  const flattenedOptions = allOptions ? flattenOptions(allOptions) : [];
  const filteredOptions = searchable && searchQuery
    ? flattenedOptions.filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.value.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : flattenedOptions;

  const handleChange = (newValue: string | ChangeEvent<HTMLSelectElement>) => {
    const valueStr = typeof newValue === 'string' ? newValue : newValue.target.value;
    if (onChange) {
      // Call with string for new pattern compatibility
      (onChange as SelectOnChange)(valueStr);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleChange('');
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not([disabled])');
    if (!items?.length) return;

    const currentIndex = Array.from(items).findIndex((el) => el === document.activeElement);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        items[(currentIndex + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        e.preventDefault();
        items[(currentIndex - 1 + items.length) % items.length]?.focus();
        break;
      case 'Home':
        e.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        e.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        (document.activeElement as HTMLElement)?.click?.();
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  const handleOptionClick = (optionValue: string) => {
    handleChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const renderOptions = () => {
    if (searchable && open) {
      return (
        <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-800">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search options..."
            className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none"
            autoFocus
          />
        </div>
      );
    }
    return null;
  };

  const renderOptionGroups = () => {
    if (allOptions) {
      return allOptions.map((group, groupIndex) => {
        if ('options' in group) {
          return (
            <div key={groupIndex} className={clsx('py-1', groupClassName)}>
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {group.label}
              </div>
              {group.options
                .filter((opt) => !searchable || !searchQuery || 
                  opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  opt.value.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((option, optionIndex) => (
                  <button
                    key={optionIndex}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    disabled={option.disabled}
                    onClick={() => handleOptionClick(option.value)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-colors',
                      option.disabled
                        ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5 focus:bg-gray-100 dark:focus:bg-white/5',
                      optionClassName,
                    )}
                    aria-selected={value === option.value}
                    aria-disabled={option.disabled}
                  >
                    {option.icon && <span className="flex size-4 shrink-0" aria-hidden="true">{option.icon}</span>}
                    <div className="min-w-0 flex-1">
                      <span className="truncate block">{option.label}</span>
                      {option.description && (
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 truncate block">{option.description}</span>
                      )}
                    </div>
                    {value === option.value && (
                      <TailAdminIcon name="check" className="size-4 text-brand-600 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                ))}
            </div>
          );
        }
        const option = group as SelectOption;
        return (
          <button
            key={groupIndex}
            type="button"
            role="option"
            tabIndex={-1}
            disabled={option.disabled}
            onClick={() => handleOptionClick(option.value)}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-colors',
              option.disabled
                ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5 focus:bg-gray-100 dark:focus:bg-white/5',
              optionClassName,
            )}
            aria-selected={value === option.value}
            aria-disabled={option.disabled}
          >
            {option.icon && <span className="flex size-4 shrink-0" aria-hidden="true">{option.icon}</span>}
            <div className="min-w-0 flex-1">
              <span className="truncate block">{option.label}</span>
              {option.description && (
                <span className="text-[11px] text-gray-400 dark:text-gray-500 truncate block">{option.description}</span>
              )}
            </div>
            {value === option.value && (
              <TailAdminIcon name="check" className="size-4 text-brand-600 shrink-0" aria-hidden="true" />
            )}
          </button>
        );
      });
    }

    // Legacy children pattern
    return children;
  };

  const selectedOption = flattenedOptions.find((opt) => opt.value === value);

  return (
    <div className={clsx('w-full relative', className)}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          {required && <span className="ml-1 text-error-600" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        {children ? (
          // Legacy native select pattern
          <select
            ref={nativeSelectRef}
            id={selectId}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? feedbackId : undefined}
            className={clsx(
              'h-11 w-full rounded-lg border bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition',
              'focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10',
              disabled ? 'cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800' : '',
              error ? 'border-error-500 focus:border-error-500 focus:ring-error-500/10' : 'border-gray-300 dark:border-gray-700',
              'dark:bg-gray-900 dark:text-white/90',
            )}
          >
            {children}
          </select>
        ) : (
          // New dropdown pattern
          <button
            ref={triggerRef}
            type="button"
            id={selectId}
            onClick={() => !disabled && setOpen((prev) => !prev)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={menuId}
            aria-labelledby={label ? `${selectId}-label` : undefined}
            className={clsx(
              'w-full flex items-center justify-between h-11 rounded-lg border bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition',
              'focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10',
              disabled ? 'cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800' : '',
              error ? 'border-error-500 focus:border-error-500 focus:ring-error-500/10' : 'border-gray-300 dark:border-gray-700',
              'dark:bg-gray-900 dark:text-white/90',
            )}
          >
            <span className={clsx('truncate flex-1', !selectedOption && !value && 'text-gray-400 dark:text-gray-500')}>
              {selectedOption?.label ?? value ?? placeholder}
            </span>
            {(clearable && value && !disabled) && (
              <button
                type="button"
                onClick={handleClear}
                className="ml-2 flex shrink-0 items-center justify-center size-6 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                aria-label="Clear selection"
              >
                <TailAdminIcon name="x" className="size-4" aria-hidden="true" />
              </button>
            )}
            <TailAdminIcon
              name={open ? 'chevron-up' : 'chevron-down'}
              className={clsx('size-4 shrink-0 text-gray-400 transition-transform', open && 'rotate-180')}
              aria-hidden="true"
            />
          </button>
        )}

        {open && !children && (
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            tabIndex={-1}
            className={clsx(
              'absolute z-[100] mt-1.5 min-w-full max-h-96 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-theme-lg animate-in fade-in-100 duration-150',
              'dark:border-gray-800 dark:bg-gray-900',
              menuClassName,
            )}
            style={{ maxWidth: 'calc(100vw - 32px)' }}
          >
            {renderOptions()}
            <div className="max-h-[300px] overflow-y-auto">{renderOptionGroups()}</div>
            {filteredOptions.length === 0 && (
              <div className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                No options found
              </div>
            )}
          </div>
        )}
      </div>

      {(error || hint) && (
        <p id={feedbackId} className={clsx('mt-1.5 text-xs', error ? 'text-error-600 dark:text-error-400' : 'text-gray-500 dark:text-gray-400')}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

/**
 * Multi-select variant using checkboxes
 */
interface MultiSelectProps extends Omit<TailAdminSelectProps, 'value' | 'onChange' | 'children'> {
  value?: string[];
  onChange?: (values: string[]) => void;
  maxSelected?: number;
  selectedCountLabel?: string;
}

export function TailAdminMultiSelect({
  label,
  hint,
  error,
  placeholder = 'Select options',
  options = [],
  value = [],
  onChange,
  searchable = false,
  className,
  menuClassName,
  optionClassName,
  groupClassName,
  disabled = false,
  required = false,
  id,
  name,
  maxSelected,
  selectedCountLabel = '{count} selected',
  'aria-label': ariaLabel,
}: MultiSelectProps) {
  const generatedId = useId();
  const selectId = id ?? name ?? generatedId;
  const feedbackId = selectId ? `${selectId}-feedback` : undefined;
  const menuId = `${selectId}-menu`;
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nativeSelectRef = useRef<HTMLSelectElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const filteredOptions = searchable && searchQuery
    ? flattenOptions(options).filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.value.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : flattenOptions(options);

  const isSelected = (val: string) => value.includes(val);
  const toggleOption = (val: string) => {
    if (maxSelected && value.length >= maxSelected && !isSelected(val)) return;
    const newValue = isSelected(val) ? value.filter((v) => v !== val) : [...value, val];
    onChange?.(newValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not([disabled])');
    if (!items?.length) return;

    const currentIndex = Array.from(items).findIndex((el) => el === document.activeElement);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        items[(currentIndex + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        e.preventDefault();
        items[(currentIndex - 1 + items.length) % items.length]?.focus();
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className={clsx('w-full relative', className)}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          {required && <span className="ml-1 text-error-600" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          id={selectId}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          className={clsx(
            'w-full flex items-center justify-between h-11 rounded-lg border bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition',
            'focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10',
            disabled ? 'cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800' : '',
            error ? 'border-error-500 focus:border-error-500 focus:ring-error-500/10' : 'border-gray-300 dark:border-gray-700',
            'dark:bg-gray-900 dark:text-white/90',
          )}
        >
          <span className={clsx('truncate flex-1', value.length === 0 && 'text-gray-400 dark:text-gray-500')}>
            {value.length > 0
              ? selectedCountLabel.replace('{count}', value.length.toString())
              : placeholder}
          </span>
          <TailAdminIcon
            name={open ? 'chevron-up' : 'chevron-down'}
            className={clsx('size-4 shrink-0 text-gray-400 transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            className={clsx(
              'absolute z-[100] mt-1.5 min-w-full max-h-96 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-theme-lg animate-in fade-in-100 duration-150',
              'dark:border-gray-800 dark:bg-gray-900',
              menuClassName,
            )}
            style={{ maxWidth: 'calc(100vw - 32px)' }}
          >
            {searchable && (
              <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-800">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search options..."
                  className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none"
                  autoFocus
                />
              </div>
            )}
            <div className="max-h-[300px] overflow-y-auto">
              {options.map((group, groupIndex) => {
                if ('options' in group) {
                  return (
                    <div key={groupIndex} className={clsx('py-1', groupClassName)}>
                      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        {group.label}
                      </div>
                      {group.options
                        .filter((opt) => !searchable || !searchQuery || 
                          opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          opt.value.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((option, optionIndex) => (
                          <label
                            key={optionIndex}
                            className={clsx(
                              'w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-colors cursor-pointer',
                              option.disabled
                                ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                                : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5',
                              optionClassName,
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected(option.value)}
                              onChange={() => toggleOption(option.value)}
                              disabled={option.disabled || !!(maxSelected && value.length >= maxSelected && !isSelected(option.value))}
                              className="size-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 dark:border-gray-600"
                              aria-label={option.label}
                            />
                            {option.icon && <span className="flex size-4 shrink-0" aria-hidden="true">{option.icon}</span>}
                            <span className="truncate">{option.label}</span>
                          </label>
                        ))}
                    </div>
                  );
                }
                return null;
              })}
            </div>
            {filteredOptions.length === 0 && (
              <div className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                No options found
              </div>
            )}
          </div>
        )}
      </div>

      {(error || hint) && (
        <p id={feedbackId} className={clsx('mt-1.5 text-xs', error ? 'text-error-600 dark:text-error-400' : 'text-gray-500 dark:text-gray-400')}>
          {error || hint}
        </p>
      )}
    </div>
  );
}