import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { tv } from '@tessera-ui/utils';

const badgeVariants = tv({
  base: 'ts-badge inline-flex items-center font-mono text-xs font-medium',
  variants: {
    tone: {
      neutral: '',
      accent: 'ts-badge--accent',
      danger: 'ts-badge--danger',
      success: 'ts-badge--success',
      warning: 'ts-badge--warning',
      info: 'ts-badge--info',
    },
    variant: {
      soft: '',
      solid: 'ts-badge--solid',
      outline: 'ts-badge--outline',
    },
    size: {
      sm: 'ts-badge--sm',
      md: 'ts-badge--md',
    },
  },
  defaultVariants: {
    tone: 'neutral',
    variant: 'soft',
    size: 'md',
  },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'danger' | 'success' | 'warning' | 'info';
  variant?: 'soft' | 'solid' | 'outline';
  size?: 'sm' | 'md';
  icon?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
  children?: ReactNode;
}

export function Badge({
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  icon,
  className,
  children,
  ref,
  ...rest
}: BadgeProps) {
  return (
    <span ref={ref} className={badgeVariants({ tone, variant, size, className })} {...rest}>
      {icon && (
        <span className="ts-badge-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
