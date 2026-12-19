'use client';

import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useId } from '@tessera-ui/hooks';
import { cx } from '@tessera-ui/utils';
import { FormFieldContext, type FormFieldContextValue } from './context.ts';
import { Label } from './Label.tsx';

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'vertical' | 'horizontal';
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  description,
  error,
  required = false,
  optional = false,
  disabled = false,
  size = 'md',
  orientation = 'vertical',
  className,
  children,
  ref,
  ...rest
}: FormFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const labelId = `${controlId}-label`;
  const descriptionId = `${controlId}-desc`;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(error);
  const hasDescription = Boolean(description);

  const ctx = useMemo<FormFieldContextValue>(
    () => ({
      id: controlId,
      labelId,
      descriptionId,
      errorId,
      invalid: hasError,
      required,
      disabled,
      hasDescription,
      hasError,
    }),
    [controlId, labelId, descriptionId, errorId, hasError, required, disabled, hasDescription],
  );

  return (
    <FormFieldContext.Provider value={ctx}>
      <div
        ref={ref}
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={cx(
          'ts-form-field',
          `ts-form-field--${orientation}`,
          `ts-form-field--${size}`,
          className,
        )}
        {...rest}
      >
        {label && (
          <Label size={size} required={required} optional={optional} disabled={disabled}>
            {label}
          </Label>
        )}
        <div className="ts-form-field-control">{children}</div>
        {description && !hasError && (
          <p id={descriptionId} className="ts-form-field-desc">
            {description}
          </p>
        )}
        {hasError && (
          <p id={errorId} role="alert" className="ts-form-field-error">
            {error}
          </p>
        )}
      </div>
    </FormFieldContext.Provider>
  );
}

export function FormSection({
  title,
  description,
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLFieldSetElement> & {
  title?: string;
  description?: string;
  ref?: Ref<HTMLFieldSetElement>;
}) {
  return (
    <fieldset ref={ref} className={cx('ts-form-section', className)} {...rest}>
      {(title || description) && (
        <div className="ts-form-section-head">
          {title && <legend className="ts-form-section-title">{title}</legend>}
          {description && <p className="ts-form-section-desc">{description}</p>}
        </div>
      )}
      <div className="ts-form-section-fields">{children}</div>
    </fieldset>
  );
}

export function FormActions({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-form-actions', className)} {...rest}>
      {children}
    </div>
  );
}
