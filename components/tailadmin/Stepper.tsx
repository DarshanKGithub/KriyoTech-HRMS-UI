'use client';

import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';
import { TailAdminButton } from './Button';

export interface StepperStep {
  label: string;
  description?: string;
  icon?: ReactNode;
  optional?: boolean;
  disabled?: boolean;
  completed?: boolean;
  error?: boolean;
}

interface TailAdminStepperProps {
  steps: StepperStep[];
  activeStep: number;
  onStepChange?: (step: number) => void;
  onNext?: () => void;
  onBack?: () => void;
  onSubmit?: () => void;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'compact';
  showStepNumbers?: boolean;
  allowStepClick?: boolean;
  className?: string;
  nextLabel?: string;
  backLabel?: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  linear?: boolean;
}

export function TailAdminStepper({
  steps,
  activeStep,
  onStepChange,
  onNext,
  onBack,
  onSubmit,
  orientation = 'horizontal',
  variant = 'default',
  showStepNumbers = true,
  allowStepClick = false,
  className,
  nextLabel = 'Next',
  backLabel = 'Back',
  submitLabel = 'Submit',
  isSubmitting = false,
  linear = true,
}: TailAdminStepperProps) {
  const isLastStep = activeStep === steps.length - 1;
  const canGoNext = activeStep < steps.length - 1;
  const canGoBack = activeStep > 0;

  const handleStepClick = (step: number) => {
    if (steps[step].disabled) return;
    if (linear && step > activeStep + 1) return;
    onStepChange?.(step);
  };

  const handleNext = () => {
    if (canGoNext) {
      onNext?.();
      if (!onNext) onStepChange?.(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (canGoBack) {
      onBack?.();
      if (!onBack) onStepChange?.(activeStep - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit?.();
  };

  const renderStep = (step: StepperStep, index: number) => {
    const isActive = index === activeStep;
    const isCompleted = step.completed || (linear && index < activeStep);
    const isError = step.error;
    const isDisabled = step.disabled;

    const stepContent = (
      <div className="flex flex-col">
        <div className="flex items-start gap-3">
          <div
            className={clsx(
              'flex-shrink-0 flex items-center justify-center rounded-full border-2',
              'transition-all duration-300',
              showStepNumbers ? 'size-8 text-xs' : 'size-10',
              isCompleted
                ? 'bg-success border-success text-white'
                : isError
                  ? 'bg-error border-error text-white'
                  : isActive
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'bg-white border-line dark:bg-gray-800 dark:border-gray-600 text-muted'
            )}
          >
            {isCompleted ? (
              <TailAdminIcon name="check" className="size-4" />
            ) : isError ? (
              <TailAdminIcon name="alert-circle" className="size-4" />
            ) : step.icon ? (
              <span className="flex-shrink-0" aria-hidden="true">{step.icon}</span>
            ) : showStepNumbers ? (
              <span className="font-semibold">{index + 1}</span>
            ) : null}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={clsx(
                  'font-medium',
                  isActive ? 'text-secondary' : isCompleted ? 'text-success' : isError ? 'text-error' : 'text-muted'
                )}
              >
                {step.label}
              </span>
              {step.optional && (
                <span className="text-[10px] text-muted px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10">
                  Optional
                </span>
              )}
            </div>
            {step.description && (
              <p className="mt-1 text-sm text-muted">{step.description}</p>
            )}
          </div>
        </div>
        {variant === 'default' && index < steps.length - 1 && (
          <div
            className={clsx(
              'absolute left-4 -top-8 w-0.5 h-full transition-colors',
              isCompleted ? 'bg-success' : 'bg-line dark:bg-gray-700'
            )}
            aria-hidden="true"
          />
        )}
      </div>
    );

    if (orientation === 'vertical') {
      return (
        <li
          key={index}
          className={clsx('relative pl-10 pb-8 last:pb-0', isActive && 'text-secondary')}
        >
          {renderStep(step, index)}
        </li>
      );
    }

    return (
      <li key={index} className="flex-1 relative">
        <button
          type="button"
          onClick={() => handleStepClick(index)}
          disabled={isDisabled || (linear && index > activeStep + 1)}
          className={clsx('w-full', isDisabled && 'opacity-50 cursor-not-allowed')}
        >
          {renderStep(step, index)}
        </button>
      </li>
    );
  };

  return (
    <div className={clsx('space-y-6', className)}>
      <ol
        className={clsx(
          'flex items-start',
          orientation === 'vertical' && 'flex-col gap-0',
          variant === 'compact' && 'gap-4'
        )}
        role="list"
        aria-label="Stepper progress"
      >
        {steps.map(renderStep)}
      </ol>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-line">
        {canGoBack && (
          <TailAdminButton variant="outline" onClick={handleBack} disabled={isSubmitting}>
            {backLabel}
          </TailAdminButton>
        )}
        {isLastStep ? (
          <TailAdminButton onClick={handleSubmit} disabled={isSubmitting} loading={isSubmitting}>
            {submitLabel}
          </TailAdminButton>
        ) : (
          <TailAdminButton onClick={handleNext} disabled={isSubmitting}>
            {nextLabel}
            <TailAdminIcon name="chevron-right" className="size-4" />
          </TailAdminButton>
        )}
      </div>
    </div>
  );
}

interface TailAdminStepperHorizontalProps extends Omit<TailAdminStepperProps, 'orientation'> {
  orientation?: 'horizontal';
}

export function TailAdminHorizontalStepper(props: TailAdminStepperHorizontalProps) {
  return <TailAdminStepper {...props} orientation="horizontal" />;
}

interface TailAdminStepperVerticalProps extends Omit<TailAdminStepperProps, 'orientation'> {
  orientation?: 'vertical';
}

export function TailAdminVerticalStepper(props: TailAdminStepperVerticalProps) {
  return <TailAdminStepper {...props} orientation="vertical" />;
}