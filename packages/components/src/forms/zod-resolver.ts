export interface ZodSafeParseLike<T> {
  safeParseAsync: (data: unknown) => Promise<
    | { success: true; data: T }
    | {
        success: false;
        error: {
          issues: Array<{ path: PropertyKey[]; message: string }>;
        };
      }
  >;
}

export interface TesseraFieldError {
  type: string;
  message?: string;
}

export type TesseraResolverResult<TFieldValues> =
  | { values: TFieldValues; errors: Record<string, never> }
  | { values: Record<string, never>; errors: Record<string, TesseraFieldError> };

export type TesseraResolver<TFieldValues> = (
  values: unknown,
) => Promise<TesseraResolverResult<TFieldValues>>;

/**
 * Lightweight, zero-dependency React Hook Form resolver for Zod v3/v4 schemas.
 */
export function createZodResolver<TFieldValues>(
  schema: ZodSafeParseLike<TFieldValues>,
): TesseraResolver<TFieldValues> {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    if (result.success) {
      return { values: result.data, errors: {} };
    }

    const errors: Record<string, TesseraFieldError> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.map(String).join('.') || 'root';
      if (!errors[key]) {
        errors[key] = {
          type: 'validation',
          message: issue.message,
        };
      }
    }

    return {
      values: {},
      errors,
    };
  };
}
