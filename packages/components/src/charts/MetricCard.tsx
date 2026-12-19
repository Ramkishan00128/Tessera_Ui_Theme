'use client';

import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { TrendingDownIcon, TrendingUpIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { Skeleton } from '../display/Skeleton.tsx';
import { Sparkline } from './Sparkline.tsx';

export interface MetricCardProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: ReactNode;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  deltaPeriod?: string;
  sparkline?: readonly number[];
  sparklineTone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  icon?: ReactNode;
  loading?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function MetricCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  deltaPeriod,
  sparkline,
  sparklineTone,
  icon,
  loading = false,
  className,
  ref,
  ...rest
}: MetricCardProps) {
  const resolvedSparkTone =
    sparklineTone ??
    (deltaTone === 'positive' ? 'success' : deltaTone === 'negative' ? 'danger' : 'accent');

  return (
    <article ref={ref} className={cx('ts-metric-card', className)} {...rest}>
      <div className="ts-metric-card-head">
        <span className="ts-metric-card-label">{label}</span>
        {icon && (
          <span className="ts-metric-card-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      {loading ? (
        <div className="ts-metric-card-skeleton">
          <Skeleton height={28} width="60%" />
          <Skeleton height={14} width="45%" />
        </div>
      ) : (
        <>
          <div className="ts-metric-card-body">
            <div className="ts-metric-card-value ts-numeric">{value}</div>
            {sparkline && sparkline.length > 1 && (
              <Sparkline
                data={sparkline}
                tone={resolvedSparkTone}
                width={96}
                height={32}
                ariaLabel={`${typeof label === 'string' ? label : 'Metric'} trend`}
              />
            )}
          </div>

          {(delta || deltaPeriod) && (
            <div className="ts-metric-card-footer">
              {delta && (
                <span className={cx('ts-metric-delta', `ts-metric-delta--${deltaTone}`)}>
                  {deltaTone === 'positive' && <TrendingUpIcon size={13} />}
                  {deltaTone === 'negative' && <TrendingDownIcon size={13} />}
                  <span className="ts-numeric">{delta}</span>
                </span>
              )}
              {deltaPeriod && <span className="ts-metric-period">{deltaPeriod}</span>}
            </div>
          )}
        </>
      )}
    </article>
  );
}
