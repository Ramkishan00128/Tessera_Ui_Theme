import type { ComponentThemeTarget } from '@tessera-ui/themes';

export type StudioSectionId =
  | 'overview'
  | 'colors'
  | 'typography'
  | 'layout'
  | 'shape'
  | 'shadow'
  | 'motion'
  | 'components'
  | 'library'
  | 'io';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';
export type PreviewSchemeMode = 'follow' | 'light' | 'dark';

export interface StudioSectionItem {
  id: StudioSectionId;
  label: string;
  description: string;
}

export const STUDIO_SECTIONS: readonly StudioSectionItem[] = [
  {
    id: 'overview',
    label: 'Theme Overview',
    description: 'Active tokens, 14 built-in presets, and WCAG contrast health.',
  },
  {
    id: 'colors',
    label: 'Color Studio',
    description: 'HEX/RGB/HSL/OKLCH editor, harmonies, contrast repair, and generator.',
  },
  {
    id: 'typography',
    label: 'Typography Studio',
    description: 'Font families, weights, scales, tracking, and validated web fonts.',
  },
  {
    id: 'layout',
    label: 'Layout Studio',
    description: 'Component density, spacing scale, container width, and section rhythm.',
  },
  {
    id: 'shape',
    label: 'Shape Studio',
    description: 'Control/surface/badge radii, border weights, and glass blur.',
  },
  {
    id: 'shadow',
    label: 'Shadow Studio',
    description: 'Elevation presets, shadow intensity/blur, and overlay scrim opacity.',
  },
  {
    id: 'motion',
    label: 'Motion Studio',
    description: 'Phase 4 motion intensity, springs, durations, and reduced-motion policy.',
  },
  {
    id: 'components',
    label: 'Component Styling',
    description: 'Per-component token overrides without mutating global semantic colors.',
  },
  {
    id: 'library',
    label: 'Theme Library',
    description: 'Create, duplicate, rename, favorite, delete, and restore versions.',
  },
  {
    id: 'io',
    label: 'Import and Export',
    description: 'JSON v2, CSS variables, TypeScript config, download, and schema validation.',
  },
];

export const COMPONENT_TARGET_META: ReadonlyArray<{
  id: ComponentThemeTarget;
  label: string;
  description: string;
}> = [
  {
    id: 'button',
    label: 'Buttons',
    description: 'Solid & action buttons, padding, radius, and active scale.',
  },
  {
    id: 'input',
    label: 'Inputs',
    description: 'Text inputs, textareas, field borders, and background surface.',
  },
  {
    id: 'card',
    label: 'Cards',
    description: 'Card containers, borders, padding, radii, and elevation.',
  },
  {
    id: 'dialog',
    label: 'Dialogs',
    description: 'Modal dialog and drawer surface styling and shadows.',
  },
  {
    id: 'dropdown',
    label: 'Dropdowns',
    description: 'Dropdown menus, popovers, and select listboxes.',
  },
  {
    id: 'tooltip',
    label: 'Tooltips',
    description: 'Floating tooltip contrast surface, radius, and padding.',
  },
  {
    id: 'navigation',
    label: 'Navigation',
    description: 'Tabs lists, sidebars, and navigation menus.',
  },
  {
    id: 'table',
    label: 'Tables',
    description: 'DataTable headers, borders, and surface background.',
  },
  {
    id: 'dataGrid',
    label: 'Data Grids',
    description: 'Spreadsheet DataGrid viewport surface and borders.',
  },
  {
    id: 'chart',
    label: 'Charts',
    description: 'Chart cards, borders, elevation, and legend framing.',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description: 'Spotlight cards, glass panels, Kanban columns, and command center.',
  },
];
