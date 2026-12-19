'use client';

import { createContext, useContext } from 'react';

export interface FormFieldContextValue {
  id: string;
  labelId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  hasDescription: boolean;
  hasError: boolean;
}

export const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormFieldContext(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

export function getFormFieldDescribedBy(
  field: FormFieldContextValue | null,
  explicitDescribedBy?: string,
): string | undefined {
  const parts: string[] = [];
  if (explicitDescribedBy) parts.push(explicitDescribedBy);
  if (field?.hasDescription) parts.push(field.descriptionId);
  if (field?.hasError) parts.push(field.errorId);
  return parts.length > 0 ? parts.join(' ') : undefined;
}
