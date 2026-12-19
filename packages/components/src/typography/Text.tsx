import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export type TextRole = 'display' | 'heading' | 'body' | 'label' | 'caption' | 'code' | 'numeric';
export type TextSize = '2xl' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'
  | 'on-accent';

export type TextElement =
  | 'p'
  | 'span'
  | 'div'
  | 'label'
  | 'strong'
  | 'em'
  | 'code'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextElement;
  role?: TextRole;
  size?: TextSize;
  tone?: TextTone;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  balance?: boolean;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

const DEFAULT_ELEMENT: Record<TextRole, TextElement> = {
  display: 'h1',
  heading: 'h2',
  body: 'p',
  label: 'span',
  caption: 'span',
  code: 'code',
  numeric: 'span',
};

const DEFAULT_SIZE: Record<TextRole, TextSize> = {
  display: 'xl',
  heading: 'lg',
  body: 'md',
  label: 'md',
  caption: 'sm',
  code: 'sm',
  numeric: 'md',
};

export function Text({
  as,
  role = 'body',
  size,
  tone,
  weight,
  balance,
  className,
  children,
  ref,
  ...rest
}: TextProps) {
  const Tag = as ?? DEFAULT_ELEMENT[role];
  const resolvedSize = size ?? DEFAULT_SIZE[role];
  const shouldBalance = balance ?? (role === 'display' || role === 'heading');

  return (
    <Tag
      ref={ref as never}
      className={cx(
        'ts-text',
        `ts-text--${role}`,
        `ts-text--${role}-${resolvedSize}`,
        tone && `ts-tone--${tone}`,
        weight && `ts-weight--${weight}`,
        shouldBalance && 'ts-text--balance',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface HeadingProps extends Omit<TextProps, 'role' | 'as'> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  display?: boolean;
}

const HEADING_SIZE_BY_LEVEL: Record<1 | 2 | 3 | 4 | 5 | 6, TextSize> = {
  1: 'xl',
  2: 'lg',
  3: 'md',
  4: 'sm',
  5: 'sm',
  6: 'xs',
};

export function Heading({ level = 2, display = false, size, children, ...rest }: HeadingProps) {
  const tag = `h${level}` as TextElement;
  return (
    <Text
      as={tag}
      role={display ? 'display' : 'heading'}
      size={size ?? HEADING_SIZE_BY_LEVEL[level]}
      {...rest}
    >
      {children}
    </Text>
  );
}

export interface CodeProps extends Omit<TextProps, 'role'> {
  block?: boolean;
}

export function Code({ block = false, className, children, ...rest }: CodeProps) {
  return (
    <Text
      as={block ? 'div' : 'code'}
      role="code"
      className={cx(block && 'ts-text--code-block', className)}
      {...rest}
    >
      {children}
    </Text>
  );
}

export type NumericProps = Omit<TextProps, 'role'>;

export function Numeric({ size = 'md', children, ...rest }: NumericProps) {
  return (
    <Text as="span" role="numeric" size={size} {...rest}>
      {children}
    </Text>
  );
}

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

export function Kbd({ className, children, ref, ...rest }: KbdProps) {
  return (
    <kbd ref={ref} className={cx('ts-kbd', className)} {...rest}>
      {children}
    </kbd>
  );
}

export interface BlockquoteProps extends HTMLAttributes<HTMLQuoteElement> {
  cite?: string;
  author?: string;
  ref?: Ref<HTMLQuoteElement>;
  children: ReactNode;
}

export function Blockquote({ author, className, children, ref, ...rest }: BlockquoteProps) {
  return (
    <blockquote ref={ref} className={cx('ts-blockquote', className)} {...rest}>
      <p className="ts-blockquote-text">{children}</p>
      {author && <footer className="ts-blockquote-author">— {author}</footer>}
    </blockquote>
  );
}
