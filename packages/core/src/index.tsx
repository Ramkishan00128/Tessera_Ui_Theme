'use client';

import {
  createContext,
  useContext,
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

export const TESSERA_VERSION = '0.1.0';

export type Density = 'compact' | 'comfortable' | 'spacious';
export type ColorScheme = 'light' | 'dark' | 'system';
export type MotionMode = 'css' | 'physics' | 'none';
export type TextDirection = 'ltr' | 'rtl';

export interface ScopedComponentOverride {
  background?: string;
  foreground?: string;
  border?: string;
  radius?: string;
  shadow?: string;
  paddingX?: string;
  paddingY?: string;
  fontSize?: string;
  fontWeight?: string;
  hoverBackground?: string;
  activeScale?: string;
}

export interface TesseraConfig {
  theme: string;
  colorScheme: ColorScheme;
  density: Density;
  dir: TextDirection;
  motionMode: MotionMode;
}

export const DEFAULT_TESSERA_CONFIG: TesseraConfig = {
  theme: 'minimal',
  colorScheme: 'system',
  density: 'comfortable',
  dir: 'ltr',
  motionMode: 'css',
};

const TesseraConfigContext = createContext<TesseraConfig>(DEFAULT_TESSERA_CONFIG);

const COMPONENT_PROP_MAP: Record<keyof ScopedComponentOverride, string> = {
  background: 'bg',
  foreground: 'fg',
  border: 'border',
  radius: 'radius',
  shadow: 'shadow',
  paddingX: 'px',
  paddingY: 'py',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  hoverBackground: 'hover-bg',
  activeScale: 'active-scale',
};

export interface TesseraProviderProps
  extends
    Partial<TesseraConfig>,
    Omit<HTMLAttributes<HTMLDivElement>, 'dir' | 'style' | 'className' | 'children'> {
  tokens?: Record<string, string>;
  componentOverrides?: Record<string, ScopedComponentOverride | undefined>;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function TesseraProvider({
  children,
  theme,
  colorScheme,
  density,
  dir,
  motionMode,
  tokens,
  componentOverrides,
  className,
  style,
  ...rest
}: TesseraProviderProps) {
  const parent = useContext(TesseraConfigContext);

  const value = useMemo<TesseraConfig>(
    () => ({
      theme: theme ?? parent.theme,
      colorScheme: colorScheme ?? parent.colorScheme,
      density: density ?? parent.density,
      dir: dir ?? parent.dir,
      motionMode: motionMode ?? parent.motionMode,
    }),
    [theme, colorScheme, density, dir, motionMode, parent],
  );

  const tokenStyle = useMemo<CSSProperties>(() => {
    const vars: Record<string, string> = {};
    if (tokens) {
      for (const [k, v] of Object.entries(tokens)) {
        vars[k.startsWith('--') ? k : `--ts-${k}`] = v;
      }
    }
    if (componentOverrides) {
      for (const [target, override] of Object.entries(componentOverrides)) {
        if (!override) continue;
        for (const [propKey, cssSuffix] of Object.entries(COMPONENT_PROP_MAP)) {
          const val = override[propKey as keyof ScopedComponentOverride];
          if (typeof val === 'string' && val.trim()) {
            vars[`--ts-comp-${target}-${cssSuffix}`] = val.trim();
          }
        }
      }
    }
    return {
      ...(className || style ? {} : { display: 'contents' }),
      ...vars,
      ...style,
    };
  }, [tokens, componentOverrides, className, style]);

  const resolvedScheme = value.colorScheme === 'system' ? undefined : value.colorScheme;

  return (
    <TesseraConfigContext.Provider value={value}>
      <div
        data-tessera-root=""
        data-theme={value.theme}
        data-color-scheme={resolvedScheme}
        data-density={value.density}
        dir={value.dir}
        className={
          className
            ? `${resolvedScheme === 'dark' ? 'dark ' : ''}${className}`
            : resolvedScheme === 'dark'
              ? 'dark'
              : undefined
        }
        style={tokenStyle}
        {...rest}
      >
        {children}
      </div>
    </TesseraConfigContext.Provider>
  );
}

export const ThemeScope = TesseraProvider;

export function useTesseraConfig(): TesseraConfig {
  return useContext(TesseraConfigContext);
}

const warnedMessages = new Set<string>();

export function warnInDev(scope: string, message: string): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env;
  if (env?.NODE_ENV === 'production') {
    return;
  }
  const key = `${scope}:${message}`;
  if (warnedMessages.has(key)) return;
  warnedMessages.add(key);
  console.warn(`[Tessera UI:${scope}] ${message}`);
}
