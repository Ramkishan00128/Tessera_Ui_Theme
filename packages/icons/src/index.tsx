'use client';

import { createContext, useContext, useMemo, type ReactNode, type SVGProps } from 'react';
import { cx } from '@tessera-ui/utils';

export interface IconConfig {
  size: number | string;
  strokeWidth: number;
}

const DEFAULT_ICON_CONFIG: IconConfig = {
  size: 16,
  strokeWidth: 1.75,
};

const IconConfigContext = createContext<IconConfig>(DEFAULT_ICON_CONFIG);

export function IconProvider({
  children,
  size = 16,
  strokeWidth = 1.75,
}: Partial<IconConfig> & { children: ReactNode }) {
  const value = useMemo(() => ({ size, strokeWidth }), [size, strokeWidth]);
  return <IconConfigContext.Provider value={value}>{children}</IconConfigContext.Provider>;
}

export function useIconConfig(): IconConfig {
  return useContext(IconConfigContext);
}

export interface TesseraIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string;
  strokeWidth?: number;
  label?: string;
  children?: ReactNode;
}

export function TesseraIcon({
  size,
  strokeWidth,
  label,
  className,
  children,
  ...rest
}: TesseraIconProps) {
  const ctx = useIconConfig();
  const resolvedSize = size ?? ctx.size;
  const resolvedStroke = strokeWidth ?? ctx.strokeWidth;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={resolvedSize}
      height={resolvedSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={resolvedStroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      className={cx('ts-icon shrink-0', className)}
      {...rest}
    >
      {children}
    </svg>
  );
}

export function TesseraMarkIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <path d="M13 17h8M17 13v8" />
    </TesseraIcon>
  );
}

export function ChevronDownIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </TesseraIcon>
  );
}

export function CheckIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </TesseraIcon>
  );
}

export function CloseIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </TesseraIcon>
  );
}

export function SearchIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </TesseraIcon>
  );
}

export function SunIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </TesseraIcon>
  );
}

export function MoonIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </TesseraIcon>
  );
}

export function ArrowRightIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </TesseraIcon>
  );
}

export function AlertCircleIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </TesseraIcon>
  );
}

export function MenuIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </TesseraIcon>
  );
}

export function SlidersIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" />
    </TesseraIcon>
  );
}

export function SparkIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z" />
    </TesseraIcon>
  );
}

export function EyeIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </TesseraIcon>
  );
}

export function EyeOffIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </TesseraIcon>
  );
}

export function UploadIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </TesseraIcon>
  );
}

export function CalendarIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </TesseraIcon>
  );
}

export function ChevronLeftIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m15 18-6-6 6-6" />
    </TesseraIcon>
  );
}

export function ChevronRightIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m9 18 6-6-6-6" />
    </TesseraIcon>
  );
}

export function ChevronUpIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m18 15-6-6-6 6" />
    </TesseraIcon>
  );
}

export function PlusIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M5 12h14M12 5v14" />
    </TesseraIcon>
  );
}

export function MinusIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M5 12h14" />
    </TesseraIcon>
  );
}

export function TrashIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </TesseraIcon>
  );
}

export function CopyIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </TesseraIcon>
  );
}

export function InfoIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4M12 8h.01" />
    </TesseraIcon>
  );
}

export function AlertTriangleIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3l-8-14a2 2 0 0 0-3.42 0Z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </TesseraIcon>
  );
}

export function CheckCircleIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </TesseraIcon>
  );
}

export function CommandIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
    </TesseraIcon>
  );
}

export function MoreHorizontalIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="5" cy="12" r="1.25" />
      <circle cx="12" cy="12" r="1.25" />
      <circle cx="19" cy="12" r="1.25" />
    </TesseraIcon>
  );
}

export function PanelLeftIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </TesseraIcon>
  );
}

export function FileIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </TesseraIcon>
  );
}

export function RefreshIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </TesseraIcon>
  );
}

export function FolderIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </TesseraIcon>
  );
}

export function FolderOpenIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
    </TesseraIcon>
  );
}

export function ArrowUpDownIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" />
    </TesseraIcon>
  );
}

export function ArrowUpIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="m5 12 7-7 7 7M12 19V5" />
    </TesseraIcon>
  );
}

export function ArrowDownIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M12 5v14m7-7-7 7-7-7" />
    </TesseraIcon>
  );
}

export function FilterIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </TesseraIcon>
  );
}

export function ColumnsIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18M15 3v18" />
    </TesseraIcon>
  );
}

export function GripVerticalIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="19" r="1" />
    </TesseraIcon>
  );
}

export function BarChartIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M3 3v18h18" />
      <path d="M18 17V9M13 17V5M8 17v-3" />
    </TesseraIcon>
  );
}

export function TableIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M12 3v18M3 9h18M3 15h18" />
      <rect width="18" height="18" x="3" y="3" rx="2" />
    </TesseraIcon>
  );
}

export function TrendingUpIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </TesseraIcon>
  );
}

export function TrendingDownIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
      <polyline points="16 17 22 17 22 11" />
    </TesseraIcon>
  );
}

export function GridIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </TesseraIcon>
  );
}

export function ListIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </TesseraIcon>
  );
}

export function LayersIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </TesseraIcon>
  );
}

export function PlayIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <polygon points="6 3 20 12 6 21 6 3" />
    </TesseraIcon>
  );
}

export function PauseIcon(props: TesseraIconProps) {
  return (
    <TesseraIcon {...props}>
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </TesseraIcon>
  );
}
