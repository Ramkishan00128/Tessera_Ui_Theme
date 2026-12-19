'use client';

import { type ReactElement, type ReactNode } from 'react';
import {
  Controller,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  type Resolver,
} from 'react-hook-form';
import { FormField, type FormFieldProps } from './FormField.tsx';
import {
  createZodResolver as createBaseZodResolver,
  type ZodSafeParseLike,
} from './zod-resolver.ts';

export type { ZodSafeParseLike };

/**
 * Lightweight, zero-dependency React Hook Form resolver for Zod v3/v4 schemas.
 */
export function createZodResolver<TFieldValues extends FieldValues>(
  schema: ZodSafeParseLike<TFieldValues>,
): Resolver<TFieldValues> {
  return createBaseZodResolver(schema) as unknown as Resolver<TFieldValues>;
}

export type RhfRenderFn<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = (params: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
}) => ReactElement;

export interface RhfFormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<FormFieldProps, 'children' | 'error'> {
  control: Control<TFieldValues>;
  name: TName;
  render?: RhfRenderFn<TFieldValues, TName>;
  children?: RhfRenderFn<TFieldValues, TName>;
}

export function RhfFormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  render,
  children,
  ...fieldProps
}: RhfFormFieldProps<TFieldValues, TName>): ReactNode {
  const renderFn = render ?? children;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField error={fieldState.error?.message} {...fieldProps}>
          {renderFn ? renderFn({ field, fieldState }) : null}
        </FormField>
      )}
    />
  );
}
