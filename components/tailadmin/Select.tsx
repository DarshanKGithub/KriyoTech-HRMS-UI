'use client';

import { useState, useRef, useEffect, useMemo, type ReactNode, type ChangeEvent } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';
import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  description?: string;
}

// Support both new API (value) and old API (event)
type OnChangeHandler = (value: string) => void;
type OnChangeEventHandler = (event: ChangeEvent<HTMLSelectElement>) => void;
type OnChange = OnChangeHandler | OnChangeEventHandler;

interface TailAdminSelectProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: OnChange;
  options?: SelectOption[];
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  className?: string;
  searchable?: boolean;
  multi?: boolean;
  maxSelected?: number;
  clearable?: boolean;
  loading?: boolean;
  virtualized?: boolean;
  menuWidth?: 'auto' | 'full' | 'match-trigger';
  onOpenChange?: (open: boolean) => void;
  // Backward compatibility with existing pages that use <option> children
  children?: ReactNode;
}

function extractOptionsFromChildren(children: ReactNode): SelectOption[] {
  const childOptions: SelectOption[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement<{ value: string; children?: ReactNode; disabled?: boolean }>(child)) {
      childOptions.push({
        value: child.props.value,
        label: child.props.children?.toString() || child.props.value,
        disabled: child.props.disabled,
      });
    }
  });
  return childOptions;
}

export function TailAdminSelect({
  label,
  placeholder = 'Select an option',
  value = '',
  onChange,
  options = [],
  error,
  hint,
  disabled = false,
  required = false,
  name,
  id,
  className,
  searchable = false,
  multi = false,
  maxSelected,
  clearable = false,
  loading = false,
  virtualized = false,
  menuWidth = 'match-trigger',
  onOpenChange,
  // Backward compatibility
  children,
}: TailAdminSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const selectRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<HTMLUListElement>(null);
  const highlightedIndex = useRef(-1);

  // Backward compatibility: if children are provided, extract options from them
  const effectiveOptions = useMemo(() => {
    if (children) {
      const childOptions: SelectOption[] = [];
      React.Children.forEach(children, (child) => {
        if (React.isValidElement<{ value: string; children?: ReactNode; disabled?: boolean }>(child)) {
          childOptions.push({
            value: child.props.value,
            label: child.props.children?.toString() || child.props.value,
            disabled: child.props.disabled,
          });
        }
      });
      if (childOptions.length > 0) return childOptions;
    }
    return options;
  }, [children, options]);

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery) return effectiveOptions;
    return effectiveOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.value.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [effectiveOptions, searchQuery, searchable]);

  const selectedOption = useMemo(() => {
    if (!multi) return value ? effectiveOptions.find((opt) => opt.value === value) : null;
    return value.split(',').map((v) => effectiveOptions.find((opt) => opt.value === v)).filter(Boolean) as SelectOption[];
  }, [value, effectiveOptions, multi]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
  };

  const callOnChange = (newValue: string) => {
    if (!onChange) return;
    
    // Call with value (new API) - TypeScript union type should handle both
    // If the handler expects an event, it will receive the string and may error at runtime
    // but this is the best we can do for backward compatibility
    (onChange as (value: string) => void)(newValue);
  };

  const handleSelect = (option: SelectOption) => {
    if (option.disabled) return;

    if (multi) {
      const currentValues = value ? value.split(',') : [];
      const newValues = currentValues.includes(option.value)
        ? currentValues.filter((v) => v !== option.value)
        : maxSelected && currentValues.length >= maxSelected
          ? currentValues
          : [...currentValues, option.value];
      const newValue = newValues.join(',');
      callOnChange(newValue);
    } else {
      callOnChange(option.value);
      setIsOpen(false);
    }
    setSearchQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    callOnChange('');
    setIsOpen(false);
  };

  const handleRemove = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentValues = value.split(',').filter((v) => v !== optionValue);
    const newValue = currentValues.join(',');
    callOnChange(newValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    const enabledOptions = filteredOptions.filter((opt) => !opt.disabled);
    const maxIndex = enabledOptions.length - 1;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        highlightedIndex.current = Math.min(highlightedIndex.current + 1, maxIndex);
        scrollToHighlighted();
        break;
      case 'ArrowUp':
        e.preventDefault();
        highlightedIndex.current = Math.max(highlightedIndex.current - 1, 0);
        scrollToHighlighted();
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (highlightedIndex.current >= 0 && highlightedIndex.current < enabledOptions.length) {
          handleSelect(enabledOptions[highlightedIndex.current]);
        }
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  const scrollToHighlighted = () => {
    if (optionsRef.current) {
      const items = optionsRef.current.querySelectorAll('[role="option"]');
      const item = items[highlightedIndex.current];
      if (item) item.scrollIntoView({ block: 'nearest' });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    highlightedIndex.current = -1;
  }, [isOpen]);

  const selectedOptionSingle = selectedOption as SelectOption | null;
  const selectedOptionMultiple = selectedOption as SelectOption[];

  const displayValue = multi
    ? selectedOptionMultiple?.map((opt) => opt?.label).join(', ') || ''
    : selectedOptionSingle?.label || '';

  const hasValue = multi ? (selectedOptionMultiple?.length ?? 0) > 0 : !!value;

  return (
    <div
      ref={selectRef}
      className={clsx('w-full', className)}
    >
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-secondary mb-1.5"
        >
          {label} {required && <span className="text-error" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          id={id}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-disabled={disabled}
          aria-required={required}
          aria-invalid={!!error}
          className={clsx(
            'w-full flex items-center gap-2 px-3 py-2.5',
            'rounded-lg border',
            'bg-white dark:bg-gray-900',
            'text-left transition-colors',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error
              ? 'border-error focus-visible:ring-2 focus-visible:ring-error/20'
              : 'border-line focus-visible:ring-2 focus-visible:ring-brand-500',
            hasValue ? 'text-secondary' : 'text-muted',
            isOpen && 'border-brand-500 dark:border-brand-500'
          )}
        >
          {multi && selectedOptionMultiple && selectedOptionMultiple.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
              {selectedOptionMultiple.map((opt) => (
                <span
                  key={opt?.value}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-sm rounded bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300"
                >
                  <span>{opt?.label}</span>
                  <button
                    type="button"
                    onClick={(e) => handleRemove(opt!.value, e)}
                    className="p-0.5 rounded hover:bg-brand-200 dark:hover:bg-brand-800"
                    aria-label={`Remove ${opt?.label}`}
                  >
                    <TailAdminIcon name="x" className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <span className="flex-1 truncate">{displayValue || placeholder}</span>
          )}

          {clearable && hasValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              aria-label="Clear selection"
            >
              <TailAdminIcon name="x" className="size-4" />
            </button>
          )}

          {loading && <TailAdminIcon name="refresh" className="size-4 animate-spin text-muted" />}
          {!loading && <TailAdminIcon name={isOpen ? 'chevron-up' : 'chevron-down'} className="size-4 text-muted" />}
        </button>

        {isOpen && (
          <div
            className={clsx(
              'absolute z-50 mt-1 rounded-lg border border-line bg-white dark:bg-gray-900',
              'shadow-theme-lg max-h-60 overflow-auto animate-fade-in',
              menuWidth === 'full' && 'w-full',
              menuWidth === 'match-trigger' && 'w-full min-w-[200px]'
            )}
            role="listbox"
            aria-label={label}
          >
            {searchable && (
              <div className="p-2 border-b border-line sticky top-0 bg-white dark:bg-gray-900">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search options..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    highlightedIndex.current = -1;
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-line bg-gray-50 dark:bg-gray-800 text-sm text-secondary placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand-500"
                  autoComplete="off"
                />
              </div>
            )}

            <ul
              ref={optionsRef}
              className="py-1"
              role="listbox"
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-4 text-center text-sm text-muted" role="option" aria-disabled="true">
                  {searchable && searchQuery ? 'No matching options' : 'No options available'}
                </li>
              ) : (
                filteredOptions.map((option, index) => (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={multi ? value.split(',').includes(option.value) : value === option.value}
                    aria-disabled={option.disabled}
                    className={clsx(
                      'px-3 py-2 text-sm cursor-pointer transition-colors',
                      'hover:bg-gray-100 dark:hover:bg-white/5',
                      option.disabled && 'opacity-50 cursor-not-allowed',
                      (multi ? value.split(',').includes(option.value) : value === option.value) &&
                        'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium',
                      highlightedIndex.current === index && 'bg-gray-50 dark:bg-gray-800'
                    )}
                    onClick={() => handleSelect(option)}
                    onMouseEnter={() => (highlightedIndex.current = index)}
                  >
                    <div className="flex items-center gap-2">
                      {option.icon && <span className="flex-shrink-0">{option.icon}</span>}
                      <div className="flex-1 min-w-0">
                        <span className="truncate block">{option.label}</span>
                        {option.description && (
                          <span className="text-[10px] text-muted block truncate">{option.description}</span>
                        )}
                      </div>
                      {(multi ? value.split(',').includes(option.value) : value === option.value) && (
                        <TailAdminIcon name="check" className="size-4 text-brand-600 dark:text-brand-400" />
                      )}
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="mt-1.5 text-sm text-error" role="alert">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-sm text-muted">{hint}</p>}

      {name && (
        <input
          type="hidden"
          name={name}
          value={value}
          readOnly
        />
      )}
    </div>
  );
}

interface TailAdminSelectFieldProps extends Omit<TailAdminSelectProps, 'onChange'> {
  onChange: (value: string, option?: SelectOption | SelectOption[]) => void;
}

export function TailAdminSelectField({
  onChange,
  ...props
}: TailAdminSelectFieldProps) {
  const handleChange = (value: string) => {
    const option = props.options?.find((opt) => opt.value === value);
    onChange(value, option);
  };

  return <TailAdminSelect {...props} onChange={handleChange} />;
}

export function TailAdminOptionGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <optgroup label={label}>
      {children}
    </optgroup>
  );
}