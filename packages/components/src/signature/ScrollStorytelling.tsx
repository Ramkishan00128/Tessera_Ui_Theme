'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '@tessera-ui/utils';

export interface StoryStepItem {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  stageContent: ReactNode;
}

interface ScrollStoryContextValue {
  activeStepId: string;
  setActiveStepId: (id: string) => void;
  steps: readonly StoryStepItem[];
}

const ScrollStoryContext = createContext<ScrollStoryContextValue | null>(null);

export function useScrollStory() {
  return useContext(ScrollStoryContext);
}

export interface ScrollStorytellingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: readonly StoryStepItem[];
  activeStepId?: string;
  defaultStepId?: string;
  onActiveStepChange?: (stepId: string) => void;
  stageTitle?: string;
  ref?: Ref<HTMLDivElement>;
}

export function ScrollStorytelling({
  steps,
  activeStepId: controlledStepId,
  defaultStepId,
  onActiveStepChange,
  stageTitle = 'Interactive narrative stage',
  className,
  ref,
  ...rest
}: ScrollStorytellingProps) {
  const [uncontrolledStepId, setUncontrolledStepId] = useState<string>(
    defaultStepId ?? steps[0]?.id ?? '',
  );
  const stepRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeStepId = controlledStepId ?? uncontrolledStepId;

  const setActiveStepId = useCallback(
    (id: string) => {
      if (controlledStepId === undefined) setUncontrolledStepId(id);
      onActiveStepChange?.(id);
    },
    [controlledStepId, onActiveStepChange],
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || steps.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-story-step');
            if (id) {
              if (controlledStepId === undefined) setUncontrolledStepId(id);
              onActiveStepChange?.(id);
            }
          }
        }
      },
      { threshold: 0.55 },
    );

    for (const step of steps) {
      const el = stepRefs.current.get(step.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [controlledStepId, onActiveStepChange, steps]);

  const activeStep = steps.find((s) => s.id === activeStepId) ?? steps[0];

  const ctx = useMemo<ScrollStoryContextValue>(
    () => ({ activeStepId, setActiveStepId, steps }),
    [activeStepId, setActiveStepId, steps],
  );

  return (
    <ScrollStoryContext.Provider value={ctx}>
      <div ref={ref} className={cx('ts-scroll-story', className)} {...rest}>
        <div className="ts-scroll-story-steps" role="tablist" aria-label={stageTitle}>
          {steps.map((step, index) => {
            const isActive = step.id === activeStep?.id;
            return (
              <button
                key={step.id}
                ref={(el) => {
                  if (el) stepRefs.current.set(step.id, el);
                  else stepRefs.current.delete(step.id);
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-story-step={step.id}
                data-active={isActive ? 'true' : undefined}
                className={cx('ts-story-step', isActive && 'ts-story-step--active')}
                onClick={() => setActiveStepId(step.id)}
              >
                <span className="ts-story-step-index ts-numeric">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="ts-story-step-copy">
                  {step.eyebrow && <span className="ts-story-step-eyebrow">{step.eyebrow}</span>}
                  <span className="ts-story-step-title">{step.title}</span>
                  <span className="ts-story-step-desc">{step.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="ts-story-stage" role="tabpanel" aria-label={activeStep?.title}>
          {activeStep?.stageContent}
        </div>
      </div>
    </ScrollStoryContext.Provider>
  );
}
