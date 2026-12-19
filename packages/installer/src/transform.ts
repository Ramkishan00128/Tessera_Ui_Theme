import { createRequire } from 'node:module';
import path from 'node:path';
import type { DetectedProject } from '@tessera-ui/project-detector';
import { resolveAliasToRelativeDir } from '@tessera-ui/project-detector';
import type { TesseraConfigV2 } from '@tessera-ui/registry-schema';

/**
 * Maps canonical component filenames inside packages/components/src to kebab-case target filenames
 * used by the static registry.
 */
const COMPONENT_BASENAME_MAP: Record<string, string> = {
  Button: 'button',
  IconButton: 'icon-button',
  Badge: 'badge',
  Avatar: 'avatar',
  Separator: 'separator',
  Skeleton: 'skeleton',
  Spinner: 'spinner',
  Progress: 'progress',
  Tooltip: 'tooltip',
  Text: 'typography',
  Card: 'card',
  context: 'form-context',
  Input: 'input',
  Textarea: 'textarea',
  Label: 'label',
  Checkbox: 'checkbox',
  RadioGroup: 'radio-group',
  Switch: 'switch',
  Select: 'select',
  Combobox: 'combobox',
  SearchInput: 'search-input',
  PasswordInput: 'password-input',
  InputOTP: 'input-otp',
  Slider: 'slider',
  DatePicker: 'date-picker',
  FormField: 'form-field',
  rhf: 'rhf',
  FileUpload: 'file-upload',
  Tabs: 'tabs',
  Breadcrumb: 'breadcrumb',
  Pagination: 'pagination',
  NavigationMenu: 'navigation-menu',
  Sidebar: 'sidebar',
  Navbar: 'navbar',
  Menubar: 'menubar',
  CommandPalette: 'command-palette',
  ContextMenu: 'context-menu',
  Dialog: 'dialog',
  AlertDialog: 'alert-dialog',
  Drawer: 'drawer',
  Popover: 'popover',
  Toast: 'toast',
  Notification: 'notification',
  Alert: 'alert',
  StateViews: 'state-views',
  Container: 'container',
  Stack: 'stack',
  Grid: 'grid',
  Flex: 'flex',
  AspectRatio: 'aspect-ratio',
  ResizablePanels: 'resizable-panels',
  ScrollArea: 'scroll-area',
  Collapsible: 'collapsible',
  Accordion: 'accordion',
  DataTable: 'data-table',
  DataGrid: 'data-grid',
  VirtualizedList: 'virtualized-list',
  TreeView: 'tree-view',
  DragAndDrop: 'drag-and-drop',
  KanbanBoard: 'kanban-board',
  CommandCenter: 'command-center',
  MultiStepWizard: 'multi-step-wizard',
  Timeline: 'timeline',
  FileManager: 'file-manager',
  MultiSelect: 'multi-select',
  NestedNavigation: 'nested-navigation',
  SplitView: 'split-view',
  ComparisonSlider: 'comparison-slider',
  ChartPrimitive: 'chart-primitive',
  Chart: 'chart',
  LineChart: 'line-chart',
  AreaChart: 'area-chart',
  BarChart: 'bar-chart',
  PieChart: 'pie-chart',
  Sparkline: 'sparkline',
  MetricCard: 'metric-card',
  SpotlightCard: 'spotlight-card',
  MagneticButton: 'magnetic-button',
  AnimatedGradientBorder: 'animated-gradient-border',
  InteractiveGlassPanel: 'interactive-glass-panel',
  MorphingContainer: 'morphing-container',
  AnimatedText: 'animated-text',
  ScrollStorytelling: 'scroll-storytelling',
  InteractiveBackground: 'interactive-background',
  ParticleCanvas: 'particle-canvas',
  PerspectiveCard: 'perspective-card',
  AnimatedNavIndicator: 'animated-nav-indicator',
};

function convertExtensionForLanguage(filePath: string, language: 'ts' | 'js'): string {
  if (language !== 'js') return filePath;
  if (filePath.endsWith('.tsx')) return `${filePath.slice(0, -4)}.jsx`;
  if (filePath.endsWith('.ts')) return `${filePath.slice(0, -3)}.js`;
  return filePath;
}

export function resolveTargetPath(
  registryTarget: string,
  config: TesseraConfigV2,
  detected: DetectedProject,
): string {
  const basePrefix = detected.srcDir ? 'src/' : '';
  const uiDir = resolveAliasToRelativeDir(config.aliases.components, detected.aliasMapping);
  const primDir = resolveAliasToRelativeDir(config.aliases.primitives, detected.aliasMapping);
  const utilsTarget = resolveAliasToRelativeDir(config.aliases.utils, detected.aliasMapping);
  const hooksDir = resolveAliasToRelativeDir(config.aliases.hooks, detected.aliasMapping);
  const themesDir = resolveAliasToRelativeDir(config.aliases.themes, detected.aliasMapping);
  const animDir = resolveAliasToRelativeDir(config.aliases.animations, detected.aliasMapping);
  const blocksDir = resolveAliasToRelativeDir(config.aliases.blocks, detected.aliasMapping);

  let mapped: string;
  if (registryTarget.startsWith('components/ui/')) {
    mapped = `${uiDir}/${registryTarget.slice('components/ui/'.length)}`;
  } else if (registryTarget.startsWith('components/primitives/')) {
    mapped = `${primDir}/${registryTarget.slice('components/primitives/'.length)}`;
  } else if (registryTarget.startsWith('components/animations/')) {
    mapped = `${animDir}/${registryTarget.slice('components/animations/'.length)}`;
  } else if (registryTarget.startsWith('components/blocks/')) {
    mapped = `${blocksDir}/${registryTarget.slice('components/blocks/'.length)}`;
  } else if (registryTarget === 'components/icons.tsx') {
    mapped = `${path.posix.dirname(uiDir)}/icons.tsx`;
  } else if (registryTarget === 'lib/utils.ts') {
    mapped = `${utilsTarget}.ts`;
  } else if (registryTarget === 'lib/tessera-core.tsx') {
    mapped = `${path.posix.dirname(utilsTarget)}/tessera-core.tsx`;
  } else if (registryTarget === 'hooks/use-tessera.ts') {
    mapped = `${hooksDir}/use-tessera.ts`;
  } else if (registryTarget.startsWith('styles/themes/')) {
    mapped = `${themesDir}/${registryTarget.slice('styles/themes/'.length)}`;
  } else if (registryTarget.startsWith('styles/')) {
    mapped = `${basePrefix}${registryTarget}`;
  } else {
    mapped = `${basePrefix}${registryTarget}`;
  }

  return convertExtensionForLanguage(path.posix.normalize(mapped), config.language);
}

function toExtensionlessImport(fromTargetFile: string, toTargetFile: string): string {
  const fromDir = path.posix.dirname(fromTargetFile);
  let rel = path.posix.relative(fromDir, toTargetFile);
  rel = rel.replace(/\.(tsx|ts|jsx|js)$/, '');
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

export function transformSourceForProject(
  source: string,
  registryTarget: string,
  config: TesseraConfigV2,
  detected: DetectedProject,
): string {
  const resolvedTarget = resolveTargetPath(registryTarget, config, detected);
  const isCodeFile = /\.(ts|tsx|js|jsx)$/.test(registryTarget);
  if (!isCodeFile) return source;

  let output = source;

  if (config.distributionMode === 'copy-source') {
    const utilsFile = resolveTargetPath('lib/utils.ts', config, detected);
    const coreFile = resolveTargetPath('lib/tessera-core.tsx', config, detected);
    const hooksFile = resolveTargetPath('hooks/use-tessera.ts', config, detected);
    const iconsFile = resolveTargetPath('components/icons.tsx', config, detected);
    const primitivesIndex = resolveTargetPath('components/primitives/index.ts', config, detected);
    const motionIndex = resolveTargetPath('components/animations/index.tsx', config, detected);

    const replacements: Array<[RegExp, string]> = [
      [
        /from\s+['"]@tessera-ui\/utils['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, utilsFile)}'`,
      ],
      [
        /from\s+['"]@tessera-ui\/core['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, coreFile)}'`,
      ],
      [
        /from\s+['"]@tessera-ui\/hooks['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, hooksFile)}'`,
      ],
      [
        /from\s+['"]@tessera-ui\/icons['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, iconsFile)}'`,
      ],
      [
        /from\s+['"]@tessera-ui\/primitives['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, primitivesIndex)}'`,
      ],
      [
        /from\s+['"]@tessera-ui\/motion['"]/g,
        `from '${toExtensionlessImport(resolvedTarget, motionIndex)}'`,
      ],
    ];

    for (const [pattern, replacement] of replacements) {
      output = output.replace(pattern, replacement);
    }

    if (registryTarget.startsWith('styles/themes/') && registryTarget.endsWith('.ts')) {
      output = output
        .replace(
          /import\s+type\s+\{\s*ThemeDefinition\s*\}\s+from\s+['"]@tessera-ui\/themes['"];?\r?\n?/g,
          '',
        )
        .replace(/:\s*ThemeDefinition\s*=/g, ' =');
    }
  }

  // Rewrite cross-component relative imports (e.g. `../feedback/Spinner.tsx` -> `./spinner`)
  // and strip `.ts`/`.tsx` extensions on relative imports for standard tsc/vite/next compatibility.
  output = output.replace(
    /(from\s+['"])(\.\.?\/[^'"]+)\.(tsx|ts)(['"])/g,
    (_full, prefix: string, relNoExt: string, _ext: string, suffix: string) => {
      if (registryTarget.startsWith('components/ui/')) {
        const baseName = path.posix.basename(relNoExt);
        const canonical = COMPONENT_BASENAME_MAP[baseName];
        if (canonical) {
          return `${prefix}./${canonical}${suffix}`;
        }
      }
      return `${prefix}${relNoExt}${suffix}`;
    },
  );

  // Rewrite block relative imports `../ui/...` cleanly if components dir was customized
  if (registryTarget.startsWith('components/blocks/')) {
    const uiDir = resolveAliasToRelativeDir(config.aliases.components, detected.aliasMapping);
    const blockDir = path.posix.dirname(resolvedTarget);
    const relToUi = path.posix.relative(blockDir, uiDir) || '.';
    output = output.replace(/from\s+['"]\.\.\/ui\/([^'"]+)['"]/g, (_m, comp: string) => {
      const normalized = relToUi.startsWith('.') ? `${relToUi}/${comp}` : `./${relToUi}/${comp}`;
      return `from '${normalized}'`;
    });
  }

  if (config.motionMode === 'none') {
    output = output.replace(/\s*data-motion-preset=["'][^"']*["']/g, '');
  }

  // Transpile TS -> JS cleanly for JavaScript projects while preserving JSX
  if (
    config.language === 'js' &&
    (registryTarget.endsWith('.ts') || registryTarget.endsWith('.tsx'))
  ) {
    const loader = registryTarget.endsWith('.tsx') ? 'tsx' : 'ts';
    const require = createRequire(import.meta.url);
    const esbuild = require('esbuild') as {
      transformSync: (
        input: string,
        options: { loader: 'ts' | 'tsx'; jsx: 'preserve'; format: 'esm'; target: string },
      ) => { code: string };
    };
    const transpiled = esbuild.transformSync(output, {
      loader,
      jsx: 'preserve',
      format: 'esm',
      target: 'es2022',
    });
    output = transpiled.code;
  }

  return output;
}
