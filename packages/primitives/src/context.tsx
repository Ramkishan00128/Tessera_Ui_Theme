'use client';

import { createContext, useContext, type Provider } from 'react';

export function createPrimitiveContext<T>(
  rootComponentName: string,
  defaultValue?: T,
): readonly [Provider<T | undefined>, (consumerName: string) => T] {
  const Context = createContext<T | undefined>(defaultValue);

  function usePrimitiveContext(consumerName: string): T {
    const value = useContext(Context);
    if (value === undefined) {
      throw new Error(
        `[Tessera UI] <${consumerName}> must be rendered inside <${rootComponentName}>.`,
      );
    }
    return value;
  }

  return [Context.Provider, usePrimitiveContext] as const;
}
