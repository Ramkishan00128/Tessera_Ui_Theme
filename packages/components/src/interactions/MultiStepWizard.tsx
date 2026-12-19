'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { CheckIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { Spinner } from '../feedback/Spinner.tsx';

export interface WizardStepDefinition {
  id: string;
  title: string;
  description?: string;
  optional?: boolean;
  disabled?: boolean;
}

interface WizardContextValue {
  steps: readonly WizardStepDefinition[];
  activeIndex: number;
  completedIds: Set<string>;
  errorIds: Set<string>;
  linear: boolean;
  busy: boolean;
  orientation: 'horizontal' | 'vertical';
  goToStep: (index: number) => Promise<void>;
  nextStep: () => Promise<void>;
  prevStep: () => void;
}

const WizardContext = createContext<WizardContextValue | null>(null);

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error('Wizard compound components must be rendered inside <Wizard>.');
  return ctx;
}

export interface WizardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: readonly WizardStepDefinition[];
  activeStep?: number;
  defaultActiveStep?: number;
  onActiveStepChange?: (index: number) => void;
  onValidateStep?: (stepIndex: number, step: WizardStepDefinition) => boolean | Promise<boolean>;
  onComplete?: () => void | Promise<void>;
  linear?: boolean;
  orientation?: 'horizontal' | 'vertical';
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function Wizard({
  steps,
  activeStep: controlledStep,
  defaultActiveStep = 0,
  onActiveStepChange,
  onValidateStep,
  onComplete,
  linear = true,
  orientation = 'horizontal',
  className,
  children,
  ref,
  ...rest
}: WizardProps) {
  const [uncontrolledStep, setUncontrolledStep] = useState(defaultActiveStep);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [errorIds, setErrorIds] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState(false);

  const activeIndex = Math.max(0, Math.min(steps.length - 1, controlledStep ?? uncontrolledStep));

  const setActive = useCallback(
    (next: number) => {
      if (controlledStep === undefined) setUncontrolledStep(next);
      onActiveStepChange?.(next);
    },
    [controlledStep, onActiveStepChange],
  );

  const validateCurrent = useCallback(async (): Promise<boolean> => {
    const current = steps[activeIndex];
    if (!current) return true;
    if (!onValidateStep) return true;
    setBusy(true);
    try {
      const ok = await onValidateStep(activeIndex, current);
      setErrorIds((prev) => {
        const next = new Set(prev);
        if (ok) next.delete(current.id);
        else next.add(current.id);
        return next;
      });
      return ok;
    } finally {
      setBusy(false);
    }
  }, [activeIndex, onValidateStep, steps]);

  const goToStep = useCallback(
    async (targetIndex: number) => {
      if (busy || targetIndex < 0 || targetIndex >= steps.length || targetIndex === activeIndex) {
        return;
      }
      const target = steps[targetIndex];
      if (!target || target.disabled) return;

      if (targetIndex > activeIndex) {
        if (linear && targetIndex > activeIndex + 1 && !completedIds.has(target.id)) {
          return;
        }
        const ok = await validateCurrent();
        if (!ok) return;
        const current = steps[activeIndex];
        if (current) {
          setCompletedIds((prev) => new Set(prev).add(current.id));
        }
      }
      setActive(targetIndex);
    },
    [activeIndex, busy, completedIds, linear, setActive, steps, validateCurrent],
  );

  const nextStep = useCallback(async () => {
    if (busy) return;
    const ok = await validateCurrent();
    if (!ok) return;

    const current = steps[activeIndex];
    if (current) {
      setCompletedIds((prev) => new Set(prev).add(current.id));
    }

    if (activeIndex >= steps.length - 1) {
      setBusy(true);
      try {
        await onComplete?.();
      } finally {
        setBusy(false);
      }
      return;
    }
    setActive(activeIndex + 1);
  }, [activeIndex, busy, onComplete, setActive, steps, validateCurrent]);

  const prevStep = useCallback(() => {
    if (busy || activeIndex <= 0) return;
    setActive(activeIndex - 1);
  }, [activeIndex, busy, setActive]);

  const value = useMemo<WizardContextValue>(
    () => ({
      steps,
      activeIndex,
      completedIds,
      errorIds,
      linear,
      busy,
      orientation,
      goToStep,
      nextStep,
      prevStep,
    }),
    [
      activeIndex,
      busy,
      completedIds,
      errorIds,
      goToStep,
      linear,
      nextStep,
      orientation,
      prevStep,
      steps,
    ],
  );

  return (
    <WizardContext.Provider value={value}>
      <div
        ref={ref}
        data-orientation={orientation}
        className={cx('ts-wizard', `ts-wizard--${orientation}`, className)}
        {...rest}
      >
        {children}
      </div>
    </WizardContext.Provider>
  );
}

export function WizardStepper({ className, ...rest }: HTMLAttributes<HTMLOListElement>) {
  const { steps, activeIndex, completedIds, errorIds, linear, orientation, goToStep } = useWizard();

  return (
    <ol
      aria-label="Workflow steps"
      className={cx('ts-wizard-stepper', `ts-wizard-stepper--${orientation}`, className)}
      {...rest}
    >
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        const isComplete = completedIds.has(step.id) || index < activeIndex;
        const isError = errorIds.has(step.id);
        const blocked =
          Boolean(step.disabled) ||
          (linear && index > activeIndex + 1 && !completedIds.has(step.id));

        return (
          <li
            key={step.id}
            className={cx(
              'ts-wizard-step-item',
              isActive && 'ts-wizard-step-item--active',
              isComplete && 'ts-wizard-step-item--complete',
              isError && 'ts-wizard-step-item--error',
            )}
          >
            <button
              type="button"
              disabled={blocked}
              aria-current={isActive ? 'step' : undefined}
              className="ts-wizard-step-trigger"
              onClick={() => void goToStep(index)}
            >
              <span className="ts-wizard-step-marker ts-numeric">
                {isComplete && !isActive ? <CheckIcon size={13} /> : index + 1}
              </span>
              <span className="ts-wizard-step-text">
                <span className="ts-wizard-step-title">{step.title}</span>
                {step.description && (
                  <span className="ts-wizard-step-desc">{step.description}</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export interface WizardStepProps extends HTMLAttributes<HTMLDivElement> {
  stepId: string;
  children: ReactNode;
}

export function WizardStep({ stepId, className, children, ...rest }: WizardStepProps) {
  const { steps, activeIndex } = useWizard();
  const current = steps[activeIndex];
  if (current?.id !== stepId) return null;

  return (
    <div
      role="region"
      aria-label={current.title}
      className={cx('ts-wizard-panel', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function WizardContent({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('ts-wizard-content', className)} {...rest}>
      {children}
    </div>
  );
}

export interface WizardFooterProps extends HTMLAttributes<HTMLDivElement> {
  backLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
}

export function WizardFooter({
  backLabel = 'Back',
  nextLabel = 'Continue',
  finishLabel = 'Complete',
  className,
  children,
  ...rest
}: WizardFooterProps) {
  const { activeIndex, steps, busy, prevStep, nextStep } = useWizard();
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === steps.length - 1;

  return (
    <div className={cx('ts-wizard-footer', className)} {...rest}>
      <div className="ts-wizard-footer-meta ts-numeric">
        Step {activeIndex + 1} of {steps.length}
      </div>
      <div className="ts-wizard-footer-actions">
        {children}
        <button
          type="button"
          disabled={isFirst || busy}
          className="ts-button ts-button--outline ts-button--md"
          onClick={prevStep}
        >
          {backLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          className="ts-button ts-button--primary ts-button--md"
          onClick={() => void nextStep()}
        >
          {busy && <Spinner size="xs" />}
          <span>{isLast ? finishLabel : nextLabel}</span>
        </button>
      </div>
    </div>
  );
}
