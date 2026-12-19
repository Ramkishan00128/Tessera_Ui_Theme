'use client';

import {
  useState,
  type HTMLAttributes,
  type OlHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronDownIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export type TimelineOrientation = 'vertical' | 'alternating' | 'horizontal';
export type TimelineTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface TimelineProps extends OlHTMLAttributes<HTMLOListElement> {
  orientation?: TimelineOrientation;
  ref?: Ref<HTMLOListElement>;
  children: ReactNode;
}

export function Timeline({
  orientation = 'vertical',
  className,
  children,
  ref,
  ...rest
}: TimelineProps) {
  return (
    <ol
      ref={ref}
      data-orientation={orientation}
      className={cx('ts-timeline', `ts-timeline--${orientation}`, className)}
      {...rest}
    >
      {children}
    </ol>
  );
}

export interface TimelineItemProps extends HTMLAttributes<HTMLLIElement> {
  tone?: TimelineTone;
  side?: 'left' | 'right';
  ref?: Ref<HTMLLIElement>;
  children: ReactNode;
}

export function TimelineItem({
  tone = 'neutral',
  side,
  className,
  children,
  ref,
  ...rest
}: TimelineItemProps) {
  return (
    <li
      ref={ref}
      data-tone={tone}
      className={cx(
        'ts-timeline-item',
        `ts-timeline-item--${tone}`,
        side && `ts-timeline-item--${side}`,
        className,
      )}
      {...rest}
    >
      {children}
    </li>
  );
}

export function TimelineMarker({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx('ts-timeline-marker', className)} aria-hidden="true" {...rest}>
      {children ?? <span className="ts-timeline-dot" />}
    </div>
  );
}

export function TimelineTime({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLTimeElement> & { dateTime?: string }) {
  return (
    <time className={cx('ts-timeline-time ts-numeric', className)} {...rest}>
      {children}
    </time>
  );
}

export interface TimelineContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  details?: ReactNode;
  defaultExpanded?: boolean;
  meta?: ReactNode;
}

export function TimelineContent({
  title,
  description,
  details,
  defaultExpanded = false,
  meta,
  className,
  children,
  ...rest
}: TimelineContentProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className={cx('ts-timeline-content', className)} {...rest}>
      <div className="ts-timeline-head">
        <div className="ts-timeline-title">{title}</div>
        {meta && <div className="ts-timeline-meta">{meta}</div>}
      </div>
      {description && <p className="ts-timeline-desc">{description}</p>}
      {children}
      {details && (
        <div className="ts-timeline-details-wrap">
          <button
            type="button"
            aria-expanded={expanded}
            className="ts-timeline-expand-btn"
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span>{expanded ? 'Hide details' : 'View details'}</span>
            <ChevronDownIcon
              size={13}
              className={cx('ts-timeline-chevron', expanded && 'ts-timeline-chevron--open')}
            />
          </button>
          {expanded && <div className="ts-timeline-details">{details}</div>}
        </div>
      )}
    </div>
  );
}
