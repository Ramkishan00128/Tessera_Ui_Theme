import fs from 'node:fs';
import path from 'node:path';
import {
  REGISTRY_SCHEMA_VERSION,
  RegistryIndexV2Schema,
  RegistryItemManifestSchema,
  type RegistryCategory,
  type RegistryFileManifest,
  type RegistryIndexEntry,
  type RegistryIndexV2,
  type RegistryItemManifest,
  type RegistryPreset,
  computeManifestChecksum,
  createFileManifest,
} from '@tessera-ui/registry-schema';
import { ALL_BUILTIN_THEMES, exportThemeCssConfig, exportThemeTypeScript } from '@tessera-ui/themes';
import { generateCssVariables } from '@tessera-ui/tokens';

interface ComponentSpec {
  id: string;
  name: string;
  description: string;
  category: RegistryCategory;
  sourceFiles: Array<{ src: string; target: string; type?: RegistryFileManifest['type'] }>;
  exports: string[];
  aliases?: string[];
  tags?: string[];
  rscSafe?: boolean;
  motionTier?: RegistryItemManifest['motionTier'];
  motionPreset?: string;
  extraDeps?: string[];
  extraExternalDeps?: Record<string, string>;
  optionalExternalDeps?: Record<string, string>;
  accessibilityNotes?: string[];
  exampleCode?: string;
}

const COMPONENT_SPECS: ComponentSpec[] = [
  // Core (11)
  {
    id: 'button',
    name: 'Button',
    description: 'Tactile action trigger with variants, magnetic hover, ripple, shimmer, border trace, loading, and feedback states.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/actions/Button.tsx', target: 'components/ui/button.tsx' }],
    exports: ['Button', 'ButtonProps', 'ButtonFeedbackState'],
    tags: ['action', 'trigger', 'interactive', 'motion'],
    motionTier: 'tier-1-css',
    motionPreset: 'tactilePress',
    accessibilityNotes: ['Native <button> semantics with aria-busy during loading and keyboard Enter/Space activation.'],
    exampleCode: `import { Button } from '@/components/ui/button';\n\nexport function Example() {\n  return <Button variant="solid">Save changes</Button>;\n}`,
  },
  {
    id: 'icon-button',
    name: 'IconButton',
    description: 'Square or circular accessible icon trigger requiring an explicit accessible label.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/actions/IconButton.tsx', target: 'components/ui/icon-button.tsx' }],
    exports: ['IconButton', 'IconButtonProps'],
    tags: ['action', 'icon'],
    motionTier: 'tier-1-css',
    motionPreset: 'tactilePress',
    accessibilityNotes: ['Requires explicit aria-label for icon-only controls.'],
  },
  {
    id: 'badge',
    name: 'Badge',
    description: 'Semantic status indicator supporting soft, solid, and outline treatments with optional icon.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/display/Badge.tsx', target: 'components/ui/badge.tsx' }],
    exports: ['Badge', 'BadgeProps'],
    tags: ['status', 'pill', 'indicator'],
    rscSafe: true,
  },
  {
    id: 'avatar',
    name: 'Avatar',
    description: 'User identity emblem with image fallback initials, status dot, and stacked AvatarGroup.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/display/Avatar.tsx', target: 'components/ui/avatar.tsx' }],
    exports: ['Avatar', 'AvatarImage', 'AvatarFallback', 'AvatarGroup'],
    tags: ['identity', 'user', 'image'],
  },
  {
    id: 'separator',
    name: 'Separator',
    description: 'Horizontal or vertical hairline divider with ARIA separator semantics.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/display/Separator.tsx', target: 'components/ui/separator.tsx' }],
    exports: ['Separator', 'SeparatorProps'],
    tags: ['divider', 'layout'],
    rscSafe: true,
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    description: 'Reduced-motion-safe placeholder surfaces for text lines, avatars, and cards.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/display/Skeleton.tsx', target: 'components/ui/skeleton.tsx' }],
    exports: ['Skeleton', 'SkeletonText', 'SkeletonCircle', 'SkeletonCard'],
    tags: ['loading', 'placeholder'],
  },
  {
    id: 'spinner',
    name: 'Spinner',
    description: 'Accessible live status indicator in ring, dots, and bars variants.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/feedback/Spinner.tsx', target: 'components/ui/spinner.tsx' }],
    exports: ['Spinner', 'SpinnerProps'],
    tags: ['loading', 'status'],
  },
  {
    id: 'progress',
    name: 'Progress',
    description: 'Determinate and indeterminate progress indicator across bar, ring, and segmented variants.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/feedback/Progress.tsx', target: 'components/ui/progress.tsx' }],
    exports: ['Progress', 'ProgressProps'],
    tags: ['status', 'meter'],
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    description: 'Floating pointer/focus micro-label backed by Floating UI collision handling.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/overlays/Tooltip.tsx', target: 'components/ui/tooltip.tsx' }],
    exports: ['TooltipProvider', 'Tooltip', 'TooltipTrigger', 'TooltipContent'],
    tags: ['overlay', 'hint'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'typography',
    name: 'Typography',
    description: 'Role-driven type hierarchy including Text, Heading, Code, tabular Numeric, Kbd, and Blockquote.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/typography/Text.tsx', target: 'components/ui/typography.tsx' }],
    exports: ['Text', 'Heading', 'Code', 'Numeric', 'Kbd', 'Blockquote'],
    tags: ['text', 'heading', 'type'],
    rscSafe: true,
  },
  {
    id: 'card',
    name: 'Card',
    description: 'Composable surface container with glass/elevated treatments, 3D tilt, spotlight, border glow, and expandable body.',
    category: 'core',
    sourceFiles: [{ src: 'packages/components/src/surfaces/Card.tsx', target: 'components/ui/card.tsx' }],
    exports: ['Card', 'CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardExpandableContent', 'CardFooter'],
    tags: ['surface', 'container'],
    motionTier: 'tier-1-css',
    motionPreset: 'smooth',
  },

  // Forms (16 including shared form context)
  {
    id: 'form-context',
    name: 'FormContext',
    description: 'Shared accessible FormField context and aria-describedby resolver.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/context.ts', target: 'components/ui/form-context.ts' }],
    exports: ['FormFieldContext', 'getFormFieldDescribedBy', 'useFormFieldContext'],
    tags: ['form', 'a11y'],
  },
  {
    id: 'input',
    name: 'Input',
    description: 'Single-line text control with underline/filled/outline variants, addons, clear action, and error wiring.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Input.tsx', target: 'components/ui/input.tsx' }],
    exports: ['Input', 'InputProps'],
    tags: ['form', 'text', 'field'],
    exampleCode: `import { Input } from '@/components/ui/input';\n\nexport function Example() {\n  return <Input placeholder="you@tessera-ui.dev" clearable />;\n}`,
  },
  {
    id: 'textarea',
    name: 'Textarea',
    description: 'Multi-line text area supporting autoResize height adjustment and character counter.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Textarea.tsx', target: 'components/ui/textarea.tsx' }],
    exports: ['Textarea', 'TextareaProps'],
    tags: ['form', 'multiline'],
  },
  {
    id: 'label',
    name: 'Label',
    description: 'Accessible form label with required asterisk, optional marker, and disabled styling.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Label.tsx', target: 'components/ui/label.tsx' }],
    exports: ['Label', 'LabelProps'],
    tags: ['form', 'a11y'],
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    description: 'Tri-state boolean control supporting checked, unchecked, indeterminate, and card presentation.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Checkbox.tsx', target: 'components/ui/checkbox.tsx' }],
    exports: ['Checkbox', 'CheckboxProps'],
    tags: ['form', 'boolean'],
  },
  {
    id: 'radio-group',
    name: 'RadioGroup',
    description: 'Roving-focus mutually exclusive choice group in default, card, and segmented variants.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/RadioGroup.tsx', target: 'components/ui/radio-group.tsx' }],
    exports: ['RadioGroup', 'RadioGroupItem'],
    tags: ['form', 'choice'],
  },
  {
    id: 'switch',
    name: 'Switch',
    description: 'Immediate toggle control with accessible label/description pairing and tactile thumb glide.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Switch.tsx', target: 'components/ui/switch.tsx' }],
    exports: ['Switch', 'SwitchProps'],
    tags: ['form', 'toggle'],
  },
  {
    id: 'select',
    name: 'Select',
    description: 'Keyboard-navigable dropdown listbox with typeahead, groups, labels, and Floating UI portal positioning.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Select.tsx', target: 'components/ui/select.tsx' }],
    exports: ['Select', 'SelectTrigger', 'SelectValue', 'SelectContent', 'SelectGroup', 'SelectLabel', 'SelectItem', 'SelectSeparator'],
    tags: ['form', 'dropdown'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'combobox',
    name: 'Combobox',
    description: 'Filterable searchable autocomplete combobox with clear button and empty-state feedback.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Combobox.tsx', target: 'components/ui/combobox.tsx' }],
    exports: ['Combobox', 'ComboboxAnchor', 'ComboboxInput', 'ComboboxContent', 'ComboboxEmpty', 'ComboboxGroup', 'ComboboxLabel', 'ComboboxItem'],
    tags: ['form', 'autocomplete'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'search-input',
    name: 'SearchInput',
    description: 'Search field with Escape-to-clear, shortcut badge hint, and async loading spinner.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/SearchInput.tsx', target: 'components/ui/search-input.tsx' }],
    exports: ['SearchInput', 'SearchInputProps'],
    tags: ['form', 'search'],
  },
  {
    id: 'password-input',
    name: 'PasswordInput',
    description: 'Secret input with visibility toggle and optional live 4-segment strength meter.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/PasswordInput.tsx', target: 'components/ui/password-input.tsx' }],
    exports: ['PasswordInput', 'PasswordInputProps'],
    tags: ['form', 'auth', 'security'],
  },
  {
    id: 'input-otp',
    name: 'InputOTP',
    description: 'Segmented one-time verification code input with multi-character paste distribution.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/InputOTP.tsx', target: 'components/ui/input-otp.tsx' }],
    exports: ['InputOTP', 'InputOTPProps'],
    tags: ['form', 'auth', 'otp'],
  },
  {
    id: 'slider',
    name: 'Slider',
    description: 'Single-thumb and dual-thumb range slider with marks and full keyboard stepping.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/Slider.tsx', target: 'components/ui/slider.tsx' }],
    exports: ['Slider', 'SliderProps', 'SliderMark'],
    tags: ['form', 'range'],
  },
  {
    id: 'date-picker',
    name: 'DatePicker',
    description: 'Intl-formatted Calendar grid and popover DatePicker with min/max constraints.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/DatePicker.tsx', target: 'components/ui/date-picker.tsx' }],
    exports: ['DatePicker', 'DatePickerProps', 'Calendar', 'CalendarProps'],
    tags: ['form', 'date', 'calendar'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'form-field',
    name: 'FormField',
    description: 'Accessible field layout binding aria-describedby/aria-invalid plus React Hook Form and Zod adapter helpers.',
    category: 'forms',
    sourceFiles: [
      { src: 'packages/components/src/forms/FormField.tsx', target: 'components/ui/form-field.tsx' },
      { src: 'packages/components/src/forms/rhf.tsx', target: 'components/ui/rhf.tsx' },
    ],
    exports: ['FormField', 'FormSection', 'FormActions', 'RhfFormField', 'createZodResolver'],
    tags: ['form', 'validation', 'rhf', 'zod'],
    optionalExternalDeps: { 'react-hook-form': '^7.93.0', zod: '^4.6.7' },
  },
  {
    id: 'file-upload',
    name: 'FileUpload',
    description: 'Drag-and-drop file dropzone with accept/size validation and file list summary.',
    category: 'forms',
    sourceFiles: [{ src: 'packages/components/src/forms/FileUpload.tsx', target: 'components/ui/file-upload.tsx' }],
    exports: ['FileUpload', 'FileUploadProps'],
    tags: ['form', 'upload'],
  },

  // Navigation (10)
  {
    id: 'tabs',
    name: 'Tabs',
    description: 'Roving-focus tab bar with pill and underline sliding layout indicator.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Tabs.tsx', target: 'components/ui/tabs.tsx' }],
    exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'],
    aliases: ['animated-tabs'],
    tags: ['navigation', 'tabs', 'motion'],
    motionTier: 'tier-1-css',
    motionPreset: 'tabIndicator',
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    description: 'Hierarchical path trail with custom separator and ellipsis overflow indicator.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Breadcrumb.tsx', target: 'components/ui/breadcrumb.tsx' }],
    exports: ['Breadcrumb', 'BreadcrumbList', 'BreadcrumbItem', 'BreadcrumbLink', 'BreadcrumbPage', 'BreadcrumbSeparator', 'BreadcrumbEllipsis'],
    tags: ['navigation', 'trail'],
    rscSafe: true,
  },
  {
    id: 'pagination',
    name: 'Pagination',
    description: 'Windowed page navigation with smart ellipsis truncation.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Pagination.tsx', target: 'components/ui/pagination.tsx' }],
    exports: ['Pagination', 'PaginationProps'],
    tags: ['navigation', 'paging'],
  },
  {
    id: 'navigation-menu',
    name: 'NavigationMenu',
    description: 'Structured top-level navigation menu panels alongside MorphingMenu and responsive MobileNav.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/NavigationMenu.tsx', target: 'components/ui/navigation-menu.tsx' }],
    exports: ['NavigationMenu', 'NavigationMenuList', 'NavigationMenuItem', 'NavigationMenuTrigger', 'NavigationMenuContent', 'NavigationMenuLink', 'MorphingMenu', 'MobileNav'],
    tags: ['navigation', 'menu'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    description: 'Collapsible application rail sidebar with grouped links and automatic mobile drawer.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Sidebar.tsx', target: 'components/ui/sidebar.tsx' }],
    exports: ['Sidebar', 'SidebarHeader', 'SidebarContent', 'SidebarGroup', 'SidebarGroupLabel', 'SidebarItem', 'SidebarFooter', 'SidebarToggle'],
    tags: ['navigation', 'shell', 'drawer'],
    motionTier: 'tier-1-css',
    motionPreset: 'drawerSlide',
  },
  {
    id: 'navbar',
    name: 'Navbar',
    description: 'Three-zone sticky header shell with bordered/glass/elevated finishes.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Navbar.tsx', target: 'components/ui/navbar.tsx' }],
    exports: ['Navbar', 'NavbarBrand', 'NavbarLinks', 'NavbarLink', 'NavbarActions'],
    tags: ['navigation', 'header'],
  },
  {
    id: 'menubar',
    name: 'Menubar',
    description: 'Desktop application menu bar supporting cross-menu arrow navigation.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/Menubar.tsx', target: 'components/ui/menubar.tsx' }],
    exports: ['Menubar', 'MenubarMenu', 'MenubarTrigger', 'MenubarContent', 'MenubarItem', 'MenubarSeparator', 'MenubarShortcut'],
    tags: ['navigation', 'menu'],
  },
  {
    id: 'command-palette',
    name: 'CommandPalette',
    description: 'Keyboard-first searchable command surface and Cmd/Ctrl+K modal CommandDialog.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/CommandPalette.tsx', target: 'components/ui/command-palette.tsx' }],
    exports: ['Command', 'CommandDialog', 'CommandInput', 'CommandList', 'CommandGroup', 'CommandItem', 'CommandEmpty', 'CommandSeparator', 'CommandShortcut'],
    tags: ['navigation', 'search', 'command'],
    motionTier: 'tier-1-css',
    motionPreset: 'dialogContent',
  },
  {
    id: 'dropdown-menu',
    name: 'DropdownMenu',
    description: 'Contextual action menu with checkbox items, radio groups, and keyboard shortcuts.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/NavigationMenu.tsx', target: 'components/ui/navigation-menu.tsx' }],
    exports: ['DropdownMenu', 'DropdownMenuTrigger', 'DropdownMenuContent', 'DropdownMenuItem', 'DropdownMenuCheckboxItem', 'DropdownMenuRadioGroup', 'DropdownMenuRadioItem', 'DropdownMenuLabel', 'DropdownMenuSeparator', 'DropdownMenuShortcut'],
    tags: ['navigation', 'menu'],
  },
  {
    id: 'context-menu',
    name: 'ContextMenu',
    description: 'Pointer-positioned right-click and Shift+F10 context menu.',
    category: 'navigation',
    sourceFiles: [{ src: 'packages/components/src/navigation/ContextMenu.tsx', target: 'components/ui/context-menu.tsx' }],
    exports: ['ContextMenu', 'ContextMenuTrigger', 'ContextMenuContent', 'ContextMenuItem', 'ContextMenuLabel', 'ContextMenuSeparator', 'ContextMenuShortcut'],
    tags: ['navigation', 'menu'],
  },

  // Feedback & Overlays (9)
  {
    id: 'dialog',
    name: 'Dialog',
    description: 'Modal dialog with focus trap, backdrop blur scrim, and Escape/outside dismissal.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/overlays/Dialog.tsx', target: 'components/ui/dialog.tsx' }],
    exports: ['Dialog', 'DialogTrigger', 'DialogContent', 'DialogHeader', 'DialogFooter', 'DialogTitle', 'DialogDescription', 'DialogClose'],
    tags: ['overlay', 'modal'],
    motionTier: 'tier-1-css',
    motionPreset: 'dialogContent',
  },
  {
    id: 'alert-dialog',
    name: 'AlertDialog',
    description: 'Destructive confirmation dialog enforcing explicit action or cancellation.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/overlays/AlertDialog.tsx', target: 'components/ui/alert-dialog.tsx' }],
    exports: ['AlertDialog', 'AlertDialogTrigger', 'AlertDialogContent', 'AlertDialogHeader', 'AlertDialogFooter', 'AlertDialogTitle', 'AlertDialogDescription', 'AlertDialogAction', 'AlertDialogCancel'],
    tags: ['overlay', 'confirmation'],
    motionTier: 'tier-1-css',
    motionPreset: 'dialogContent',
  },
  {
    id: 'drawer',
    name: 'Drawer',
    description: 'Directional slide-over panel anchored to left, right, top, or bottom viewport edges.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/overlays/Drawer.tsx', target: 'components/ui/drawer.tsx' }],
    exports: ['Drawer', 'DrawerTrigger', 'DrawerContent', 'DrawerHeader', 'DrawerFooter', 'DrawerTitle', 'DrawerDescription', 'DrawerClose'],
    tags: ['overlay', 'sheet'],
    motionTier: 'tier-1-css',
    motionPreset: 'drawerSlide',
  },
  {
    id: 'popover',
    name: 'Popover',
    description: 'Origin-aware floating surface anchored to any interactive trigger.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/overlays/Popover.tsx', target: 'components/ui/popover.tsx' }],
    exports: ['Popover', 'PopoverTrigger', 'PopoverAnchor', 'PopoverContent', 'PopoverClose'],
    tags: ['overlay', 'floating'],
    motionTier: 'tier-1-css',
    motionPreset: 'popoverOrigin',
  },
  {
    id: 'toast',
    name: 'Toast',
    description: 'Queued live-region toast system with hover/focus timer pause and undo actions.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/feedback/Toast.tsx', target: 'components/ui/toast.tsx' }],
    exports: ['ToastProvider', 'Toaster', 'useToast'],
    tags: ['feedback', 'notification'],
    motionTier: 'tier-1-css',
    motionPreset: 'toastSlide',
  },
  {
    id: 'notification',
    name: 'Notification',
    description: 'Structured inbox notification cards and NotificationCenter feed.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/feedback/Notification.tsx', target: 'components/ui/notification.tsx' }],
    exports: ['Notification', 'NotificationCenter'],
    tags: ['feedback', 'inbox'],
  },
  {
    id: 'alert',
    name: 'Alert',
    description: 'Inline semantic banner with hairline framing, actions, and dismiss trigger.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/feedback/Alert.tsx', target: 'components/ui/alert.tsx' }],
    exports: ['Alert', 'AlertTitle', 'AlertDescription', 'AlertActions'],
    tags: ['feedback', 'banner'],
  },
  {
    id: 'state-views',
    name: 'StateViews',
    description: 'Accessible EmptyState, LoadingState, and ErrorState feedback views.',
    category: 'feedback',
    sourceFiles: [{ src: 'packages/components/src/feedback/StateViews.tsx', target: 'components/ui/state-views.tsx' }],
    exports: ['EmptyState', 'LoadingState', 'ErrorState'],
    aliases: ['empty-state', 'loading-state', 'error-state'],
    tags: ['feedback', 'empty', 'loading', 'error'],
  },

  // Layout (9)
  {
    id: 'container',
    name: 'Container',
    description: 'Centered responsive max-width page wrapper.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Container.tsx', target: 'components/ui/container.tsx' }],
    exports: ['Container', 'ContainerProps'],
    tags: ['layout'],
    rscSafe: true,
  },
  {
    id: 'stack',
    name: 'Stack',
    description: 'Flex spacing primitive with HStack, VStack, and Box.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Stack.tsx', target: 'components/ui/stack.tsx' }],
    exports: ['Stack', 'HStack', 'VStack', 'Box'],
    tags: ['layout', 'flex'],
    rscSafe: true,
  },
  {
    id: 'grid',
    name: 'Grid',
    description: 'Responsive CSS Grid with breakpoint column configs and GridItem spanning.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Grid.tsx', target: 'components/ui/grid.tsx' }],
    exports: ['Grid', 'GridItem'],
    tags: ['layout', 'grid'],
    rscSafe: true,
  },
  {
    id: 'flex',
    name: 'Flex',
    description: 'Multi-axis Flexbox container paired with Spacer primitive.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Flex.tsx', target: 'components/ui/flex.tsx' }],
    exports: ['Flex', 'Spacer'],
    tags: ['layout', 'flex'],
    rscSafe: true,
  },
  {
    id: 'aspect-ratio',
    name: 'AspectRatio',
    description: 'Media and canvas frame preserving exact aspect ratios.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/AspectRatio.tsx', target: 'components/ui/aspect-ratio.tsx' }],
    exports: ['AspectRatio', 'AspectRatioProps'],
    tags: ['layout', 'media'],
    rscSafe: true,
  },
  {
    id: 'resizable-panels',
    name: 'ResizablePanels',
    description: 'Pointer-draggable and keyboard-resizable split panes.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/ResizablePanels.tsx', target: 'components/ui/resizable-panels.tsx' }],
    exports: ['ResizablePanelGroup', 'ResizablePanel', 'ResizableHandle'],
    tags: ['layout', 'split'],
  },
  {
    id: 'scroll-area',
    name: 'ScrollArea',
    description: 'Keyboard-focusable styled scrolling region.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/ScrollArea.tsx', target: 'components/ui/scroll-area.tsx' }],
    exports: ['ScrollArea', 'ScrollAreaProps'],
    tags: ['layout', 'scroll'],
    rscSafe: true,
  },
  {
    id: 'collapsible',
    name: 'Collapsible',
    description: 'Controlled or uncontrolled disclosure section.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Collapsible.tsx', target: 'components/ui/collapsible.tsx' }],
    exports: ['Collapsible', 'CollapsibleTrigger', 'CollapsibleContent'],
    tags: ['layout', 'disclosure'],
    motionTier: 'tier-1-css',
    motionPreset: 'accordionExpand',
  },
  {
    id: 'accordion',
    name: 'Accordion',
    description: 'Single or multi-item keyboard-navigable disclosure list.',
    category: 'layout',
    sourceFiles: [{ src: 'packages/components/src/layout/Accordion.tsx', target: 'components/ui/accordion.tsx' }],
    exports: ['Accordion', 'AccordionItem', 'AccordionHeader', 'AccordionTrigger', 'AccordionContent'],
    tags: ['layout', 'disclosure'],
    motionTier: 'tier-1-css',
    motionPreset: 'accordionExpand',
  },

  // Data Display (4)
  {
    id: 'data-table',
    name: 'DataTable',
    description: 'Full-featured table with multi-sort, filters, resizing, visibility, selection, pagination, and expandable nested sub-rows.',
    category: 'data-display',
    sourceFiles: [{ src: 'packages/components/src/data/DataTable.tsx', target: 'components/ui/data-table.tsx' }],
    exports: ['DataTable', 'DataTableColumn', 'DataTableProps', 'DataTableSortState'],
    tags: ['table', 'data', 'sorting', 'pagination'],
    exampleCode: `import { DataTable } from '@/components/ui/data-table';`,
  },
  {
    id: 'data-grid',
    name: 'DataGrid',
    description: 'Virtualized high-density grid with 2D keyboard cell navigation, inline editing, and pinned columns.',
    category: 'data-display',
    sourceFiles: [{ src: 'packages/components/src/data/DataGrid.tsx', target: 'components/ui/data-grid.tsx' }],
    exports: ['DataGrid', 'DataGridColumn', 'DataGridProps'],
    tags: ['grid', 'data', 'virtualized'],
  },
  {
    id: 'virtualized-list',
    name: 'VirtualizedList',
    description: 'Windowed list renderer paired with keyboard-accessible InfiniteScroll.',
    category: 'data-display',
    sourceFiles: [{ src: 'packages/components/src/data/VirtualizedList.tsx', target: 'components/ui/virtualized-list.tsx' }],
    exports: ['VirtualizedList', 'InfiniteScroll'],
    tags: ['list', 'virtualized', 'infinite-scroll'],
  },
  {
    id: 'tree-view',
    name: 'TreeView',
    description: 'WAI-ARIA tree hierarchy with keyboard navigation and tri-state checkable nodes.',
    category: 'data-display',
    sourceFiles: [{ src: 'packages/components/src/data/TreeView.tsx', target: 'components/ui/tree-view.tsx' }],
    exports: ['TreeView', 'TreeNodeData', 'TreeViewProps'],
    tags: ['tree', 'hierarchy'],
  },

  // Advanced Interactions (10)
  {
    id: 'drag-and-drop',
    name: 'DragAndDrop',
    description: 'Pointer and keyboard-accessible drag-and-drop primitives with screen-reader announcements.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/DragAndDrop.tsx', target: 'components/ui/drag-and-drop.tsx' }],
    exports: ['DndProvider', 'Draggable', 'Droppable', 'SortableList'],
    tags: ['dnd', 'sortable'],
  },
  {
    id: 'kanban-board',
    name: 'KanbanBoard',
    description: 'Multi-lane Kanban board with drag-and-drop, keyboard transfers, and WIP limits.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/KanbanBoard.tsx', target: 'components/ui/kanban-board.tsx' }],
    exports: ['KanbanBoard', 'KanbanColumn', 'KanbanCard'],
    tags: ['kanban', 'board', 'workflow'],
  },
  {
    id: 'command-center',
    name: 'CommandCenter',
    description: 'Scoped command palette and preview workspace with Cmd/Ctrl+K modal dialog.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/CommandCenter.tsx', target: 'components/ui/command-center.tsx' }],
    exports: ['CommandCenter', 'CommandCenterDialog'],
    tags: ['command', 'workspace'],
  },
  {
    id: 'multi-step-wizard',
    name: 'MultiStepWizard',
    description: 'Composable multi-step workflow stepper supporting linear async validation.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/MultiStepWizard.tsx', target: 'components/ui/multi-step-wizard.tsx' }],
    exports: ['Wizard', 'WizardStepper', 'WizardStep', 'WizardContent', 'WizardFooter'],
    tags: ['wizard', 'stepper'],
  },
  {
    id: 'timeline',
    name: 'Timeline',
    description: 'Semantic ordered event timeline in vertical, alternating, and horizontal layouts.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/Timeline.tsx', target: 'components/ui/timeline.tsx' }],
    exports: ['Timeline', 'TimelineItem', 'TimelineMarker', 'TimelineTime', 'TimelineContent'],
    tags: ['timeline', 'activity'],
  },
  {
    id: 'file-manager',
    name: 'FileManager',
    description: 'Directory browser with breadcrumb trail, list/grid modes, search, and detail inspector.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/FileManager.tsx', target: 'components/ui/file-manager.tsx' }],
    exports: ['FileManager', 'FileManagerEntry', 'FileManagerProps'],
    tags: ['files', 'explorer'],
  },
  {
    id: 'multi-select',
    name: 'MultiSelect',
    description: 'Chip-based MultiSelect and async debounced AdvancedCombobox.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/MultiSelect.tsx', target: 'components/ui/multi-select.tsx' }],
    exports: ['MultiSelect', 'AdvancedCombobox'],
    tags: ['select', 'chips'],
  },
  {
    id: 'nested-navigation',
    name: 'NestedNavigation',
    description: 'Recursive multi-level tree navigation with automatic active ancestor expansion.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/NestedNavigation.tsx', target: 'components/ui/nested-navigation.tsx' }],
    exports: ['NestedNavigation', 'NestedNavGroup', 'NestedNavItem'],
    tags: ['navigation', 'tree'],
  },
  {
    id: 'split-view',
    name: 'SplitView',
    description: 'Collapsible dual-pane master-detail view with draggable/keyboard splitter.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/SplitView.tsx', target: 'components/ui/split-view.tsx' }],
    exports: ['SplitView', 'SplitViewProps'],
    tags: ['layout', 'split'],
  },
  {
    id: 'comparison-slider',
    name: 'ComparisonSlider',
    description: 'Horizontal and vertical before/after comparison slider with ARIA slider semantics.',
    category: 'advanced-interactions',
    sourceFiles: [{ src: 'packages/components/src/interactions/ComparisonSlider.tsx', target: 'components/ui/comparison-slider.tsx' }],
    exports: ['ComparisonSlider', 'ComparisonSliderProps'],
    tags: ['media', 'slider'],
  },

  // Data Visualization & Dashboard Components (8)
  {
    id: 'chart-primitive',
    name: 'ChartPrimitive',
    description: 'Shared token-driven SVG chart scales, legends, tooltips, and accessible HTML table view.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/ChartPrimitive.tsx', target: 'components/ui/chart-primitive.tsx' }],
    exports: ['ChartContainer', 'InteractiveLegend', 'DataTooltip', 'AccessibleChartTable'],
    tags: ['chart', 'a11y'],
  },
  {
    id: 'chart',
    name: 'Chart',
    description: 'Unified token-driven chart container with optional external adapter.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/Chart.tsx', target: 'components/ui/chart.tsx' }],
    exports: ['Chart'],
    tags: ['chart', 'visualization'],
  },
  {
    id: 'line-chart',
    name: 'LineChart',
    description: 'Responsive multi-series SVG line chart with focusable data points and accessible table view.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/LineChart.tsx', target: 'components/ui/line-chart.tsx' }],
    exports: ['LineChart', 'LineChartProps'],
    tags: ['chart', 'line'],
  },
  {
    id: 'area-chart',
    name: 'AreaChart',
    description: 'Stacked and overlapping area chart driven strictly by semantic design tokens.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/AreaChart.tsx', target: 'components/ui/area-chart.tsx' }],
    exports: ['AreaChart', 'AreaChartProps'],
    tags: ['chart', 'area'],
  },
  {
    id: 'bar-chart',
    name: 'BarChart',
    description: 'Grouped and stacked SVG bar chart with keyboard-focusable bars.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/BarChart.tsx', target: 'components/ui/bar-chart.tsx' }],
    exports: ['BarChart', 'BarChartProps'],
    tags: ['chart', 'bar'],
  },
  {
    id: 'pie-donut-chart',
    name: 'PieChart',
    description: 'Accessible radial pie and donut charts with center KPI summary.',
    category: 'data-visualization',
    sourceFiles: [{ src: 'packages/components/src/charts/PieChart.tsx', target: 'components/ui/pie-chart.tsx' }],
    exports: ['PieChart', 'DonutChart'],
    tags: ['chart', 'pie', 'donut'],
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    description: 'Compact inline SVG trend indicator in line, area, and bar modes.',
    category: 'dashboard-components',
    sourceFiles: [{ src: 'packages/components/src/charts/Sparkline.tsx', target: 'components/ui/sparkline.tsx' }],
    exports: ['Sparkline', 'SparklineProps'],
    tags: ['dashboard', 'sparkline', 'kpi'],
  },
  {
    id: 'metric-card',
    name: 'MetricCard',
    description: 'KPI summary tile pairing tabular figures, directional trend delta, and inline sparkline.',
    category: 'dashboard-components',
    sourceFiles: [{ src: 'packages/components/src/charts/MetricCard.tsx', target: 'components/ui/metric-card.tsx' }],
    exports: ['MetricCard', 'MetricCardProps'],
    tags: ['dashboard', 'metric', 'kpi'],
  },

  // Signature Animations (11)
  {
    id: 'spotlight-card',
    name: 'SpotlightCard',
    description: 'Cursor-reactive radial spotlight surface using rAF CSS custom property updates and reduced-motion fallback.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/SpotlightCard.tsx', target: 'components/ui/spotlight-card.tsx' }],
    exports: ['SpotlightCard', 'SpotlightCardProps'],
    aliases: ['animated-card'],
    tags: ['animation', 'spotlight', 'card'],
    motionTier: 'tier-2-physics',
    motionPreset: 'smooth',
  },
  {
    id: 'magnetic-button',
    name: 'MagneticButton',
    description: 'Tactile action trigger with pointer magnetic pull and spring release.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/MagneticButton.tsx', target: 'components/ui/magnetic-button.tsx' }],
    exports: ['MagneticButton', 'MagneticButtonProps'],
    aliases: ['animated-button'],
    tags: ['animation', 'magnetic', 'button'],
    motionTier: 'tier-2-physics',
    motionPreset: 'spring',
  },
  {
    id: 'animated-gradient-border',
    name: 'AnimatedGradientBorder',
    description: 'Token-tinted animated gradient perimeter with static reduced-motion fallback.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/AnimatedGradientBorder.tsx', target: 'components/ui/animated-gradient-border.tsx' }],
    exports: ['AnimatedGradientBorder', 'AnimatedGradientBorderProps'],
    tags: ['animation', 'border'],
    motionTier: 'tier-1-css',
    motionPreset: 'smooth',
  },
  {
    id: 'interactive-glass-panel',
    name: 'InteractiveGlassPanel',
    description: 'Frosted glass surface with pointer-following specular sheen.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/InteractiveGlassPanel.tsx', target: 'components/ui/interactive-glass-panel.tsx' }],
    exports: ['InteractiveGlassPanel', 'InteractiveGlassPanelProps'],
    tags: ['animation', 'glass'],
    motionTier: 'tier-2-physics',
    motionPreset: 'smooth',
  },
  {
    id: 'morphing-container',
    name: 'MorphingContainer',
    description: 'Layout-animated geometry and state-transitioning container powered by Motion.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/MorphingContainer.tsx', target: 'components/ui/morphing-container.tsx' }],
    exports: ['MorphingContainer', 'MorphingContainerProps'],
    tags: ['animation', 'morph'],
    motionTier: 'tier-2-physics',
    motionPreset: 'spring',
  },
  {
    id: 'animated-text',
    name: 'AnimatedText',
    description: 'Word reveal, blur-in, split-rise, and tabular number-ticker typography.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/AnimatedText.tsx', target: 'components/ui/animated-text.tsx' }],
    exports: ['AnimatedText', 'AnimatedTextProps'],
    tags: ['animation', 'typography'],
    motionTier: 'tier-2-physics',
    motionPreset: 'expressive',
  },
  {
    id: 'scroll-storytelling',
    name: 'ScrollStorytelling',
    description: 'Sticky narrative stage synced via IntersectionObserver and accessible keyboard step tabs.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/ScrollStorytelling.tsx', target: 'components/ui/scroll-storytelling.tsx' }],
    exports: ['ScrollStorytelling', 'useScrollStory'],
    tags: ['animation', 'scroll'],
    motionTier: 'tier-2-physics',
    motionPreset: 'smooth',
  },
  {
    id: 'interactive-background',
    name: 'InteractiveBackground',
    description: 'Grid, dot-matrix, and aurora ambient surfaces with subtle pointer aura.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/InteractiveBackground.tsx', target: 'components/ui/interactive-background.tsx' }],
    exports: ['InteractiveBackground', 'InteractiveBackgroundProps'],
    tags: ['animation', 'background'],
    motionTier: 'tier-2-physics',
    motionPreset: 'subtle',
  },
  {
    id: 'particle-canvas',
    name: 'ParticleCanvas',
    description: 'Token-colored HTML5 canvas constellation with Visibility API pause and ResizeObserver scaling.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/ParticleCanvas.tsx', target: 'components/ui/particle-canvas.tsx' }],
    exports: ['ParticleCanvas', 'ParticleCanvasProps'],
    tags: ['animation', 'canvas', 'particles'],
    motionTier: 'tier-2-physics',
    motionPreset: 'cinematic',
  },
  {
    id: 'perspective-card',
    name: 'PerspectiveCard',
    description: 'Multi-depth 3D tilt container with nested PerspectiveLayer parallax offsets.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/PerspectiveCard.tsx', target: 'components/ui/perspective-card.tsx' }],
    exports: ['PerspectiveCard', 'PerspectiveLayer'],
    aliases: ['magnetic-card'],
    tags: ['animation', '3d', 'card'],
    motionTier: 'tier-2-physics',
    motionPreset: 'spring',
  },
  {
    id: 'animated-nav-indicator',
    name: 'AnimatedNavIndicator',
    description: 'Roving-focus navigation bar with underline, pill, and dock sliding indicators.',
    category: 'signature-animations',
    sourceFiles: [{ src: 'packages/components/src/signature/AnimatedNavIndicator.tsx', target: 'components/ui/animated-nav-indicator.tsx' }],
    exports: ['AnimatedNav', 'AnimatedNavItem'],
    tags: ['animation', 'navigation'],
    motionTier: 'tier-2-physics',
    motionPreset: 'spring',
  },
];

// Map component source file paths inside packages/components/src to canonical component registry IDs
const SOURCE_FILE_TO_ID = new Map<string, string>();
for (const spec of COMPONENT_SPECS) {
  for (const sf of spec.sourceFiles) {
    SOURCE_FILE_TO_ID.set(path.posix.normalize(sf.src), spec.id);
  }
}

function readWorkspaceFile(workspaceRoot: string, relPath: string): string {
  const full = path.join(workspaceRoot, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Registry generator missing source file: ${relPath}`);
  }
  return fs.readFileSync(full, 'utf8');
}

function analyzeImports(
  sourceFileRel: string,
  content: string,
): { internalDeps: Set<string>; externalDeps: Record<string, string> } {
  const internalDeps = new Set<string>(['tessera-styles']);
  const externalDeps: Record<string, string> = {};

  const importRegex = /from\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = importRegex.exec(content)) !== null) {
    const spec = match[1]!;
    if (spec === '@tessera-ui/utils') {
      internalDeps.add('utils');
    } else if (spec === '@tessera-ui/core') {
      internalDeps.add('tessera-core');
    } else if (spec === '@tessera-ui/hooks') {
      internalDeps.add('hooks');
    } else if (spec === '@tessera-ui/icons') {
      internalDeps.add('icons');
    } else if (spec === '@tessera-ui/primitives') {
      internalDeps.add('primitives');
    } else if (spec === '@tessera-ui/motion' || spec.startsWith('@tessera-ui/motion/')) {
      internalDeps.add('motion');
    } else if (spec.startsWith('./') || spec.startsWith('../')) {
      const resolvedRel = path.posix.normalize(path.posix.join(path.posix.dirname(sourceFileRel), spec));
      const targetId = SOURCE_FILE_TO_ID.get(resolvedRel);
      if (targetId) {
        internalDeps.add(targetId);
      }
    } else if (spec !== 'react' && spec !== 'react-dom' && !spec.startsWith('node:')) {
      if (spec === '@floating-ui/dom') externalDeps['@floating-ui/dom'] = '^1.8.0';
      else if (spec === 'motion' || spec.startsWith('motion/')) externalDeps.motion = '^12.23.24';
      else if (spec === 'lucide-react') externalDeps['lucide-react'] = '^0.546.0';
      else if (spec === 'gsap') externalDeps.gsap = '^3.15.1';
    }
  }

  return { internalDeps, externalDeps };
}

function buildSupportItems(workspaceRoot: string): RegistryItemManifest[] {
  const items: RegistryItemManifest[] = [];

  // 1. utils
  const utilsContent = readWorkspaceFile(workspaceRoot, 'packages/utils/src/index.ts');
  const utilsBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'utils',
    name: 'Tessera Utilities',
    description: 'Class variance helper (tv), className joiner (cx), composeRefs, mergeProps, and environment checks.',
    category: 'core' as const,
    type: 'utility' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: [],
    tags: ['utility', 'cn', 'tv'],
    exports: ['cx', 'tv', 'composeRefs', 'mergeProps', 'isBrowser', 'isServer'],
    files: [createFileManifest('utilities/utils.ts', 'lib/utils.ts', utilsContent, 'utility')],
    dependencies: [],
    externalDependencies: {},
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: ['cx', 'tv'],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: true,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: [],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...utilsBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(utilsBase)),
    }),
  );

  // 2. hooks
  const hooksContent = readWorkspaceFile(workspaceRoot, 'packages/hooks/src/index.ts');
  const hooksBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'hooks',
    name: 'Tessera Hooks',
    description: 'Accessible React hooks including useControllableState, useId, useReducedMotion, and useMediaQuery.',
    category: 'core' as const,
    type: 'hook' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: [],
    tags: ['hooks', 'a11y'],
    exports: ['useControllableState', 'useId', 'useReducedMotion', 'useFocusReturn'],
    files: [createFileManifest('hooks/index.ts', 'hooks/use-tessera.ts', hooksContent, 'hook')],
    dependencies: ['utils'],
    externalDependencies: {},
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: ['isBrowser'],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: false,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: [],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...hooksBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(hooksBase)),
    }),
  );

  // 2.5 tessera-core
  const coreContent = readWorkspaceFile(workspaceRoot, 'packages/core/src/index.tsx');
  const coreBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'tessera-core',
    name: 'Tessera Core Provider',
    description: 'TesseraProvider, ThemeScope, useTesseraConfig, and dev warnings.',
    category: 'core' as const,
    type: 'utility' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: ['core'],
    tags: ['provider', 'theme', 'core'],
    exports: ['TesseraProvider', 'ThemeScope', 'useTesseraConfig', 'warnInDev'],
    files: [createFileManifest('core/tessera-core.tsx', 'lib/tessera-core.tsx', coreContent, 'utility')],
    dependencies: [],
    externalDependencies: {},
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: [],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: false,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: [],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...coreBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(coreBase)),
    }),
  );

  // 3. icons
  const iconsContent = readWorkspaceFile(workspaceRoot, 'packages/icons/src/index.tsx');
  const iconsBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'icons',
    name: 'Tessera Icons',
    description: 'Consistent crisp SVG icon wrappers aligned to semantic design tokens.',
    category: 'core' as const,
    type: 'ui-component' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: [],
    tags: ['icons', 'svg'],
    exports: ['CheckIcon', 'CloseIcon', 'ChevronRightIcon', 'SearchIcon'],
    files: [createFileManifest('icons/index.tsx', 'components/icons.tsx', iconsContent, 'component')],
    dependencies: ['utils'],
    externalDependencies: {},
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: ['cx'],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: true,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: [],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...iconsBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(iconsBase)),
    }),
  );

  // 4. primitives (multi-file bundle)
  const primitivesDir = path.join(workspaceRoot, 'packages/primitives/src');
  const primitiveFiles = fs
    .readdirSync(primitivesDir)
    .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))
    .sort()
    .map((filename) => {
      const content = fs.readFileSync(path.join(primitivesDir, filename), 'utf8');
      return createFileManifest(`primitives/${filename}`, `components/primitives/${filename}`, content, 'primitive');
    });
  const primitivesBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'primitives',
    name: 'Tessera Primitives',
    description: 'Headless WAI-ARIA primitives (Dialog, Popover, Menu, Select, Tabs, FocusScope, Floating, Slot).',
    category: 'core' as const,
    type: 'primitive' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: [],
    tags: ['primitives', 'aria', 'headless'],
    exports: ['Slot', 'Portal', 'FocusScope', 'DismissableLayer', 'DialogPrimitive'],
    files: primitiveFiles,
    dependencies: ['utils', 'hooks', 'tessera-core'],
    externalDependencies: { '@floating-ui/dom': '^1.8.0' },
    peerDependencies: { react: '>=18.0.0', 'react-dom': '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: ['cx', 'composeRefs', 'mergeProps'],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: false,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: ['Full roving tabindex, focus trapping, ARIA attributes, and Escape dismissal.'],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...primitivesBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(primitivesBase)),
    }),
  );

  // 5. motion
  const motionFilesList = ['index.tsx', 'presets.ts', 'scroll.tsx', 'effects.tsx', 'springs.css'];
  const motionFiles = motionFilesList
    .filter((f) => fs.existsSync(path.join(workspaceRoot, 'packages/motion/src', f)))
    .map((filename) => {
      const content = readWorkspaceFile(workspaceRoot, `packages/motion/src/${filename}`);
      return createFileManifest(
        `animations/motion/${filename}`,
        `components/animations/${filename}`,
        content,
        filename.endsWith('.css') ? 'style' : 'animation',
      );
    });
  const motionBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'motion',
    name: 'Tessera Motion Engine',
    description: 'Signature motion provider, spring presets, scroll reveal primitives, and reduced-motion orchestration.',
    category: 'signature-animations' as const,
    type: 'animation' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: ['motion-presets'],
    tags: ['motion', 'animation', 'springs', 'scroll'],
    exports: ['TesseraMotionProvider', 'MotionSlot', 'useMotionConfig', 'ScrollReveal', 'StaggerGroup'],
    files: motionFiles,
    dependencies: ['utils', 'hooks'],
    externalDependencies: {},
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: { motion: '^12.23.24', gsap: '^3.15.1' },
    requiredUtilities: ['cx'],
    requiredCss: ['components/animations/springs.css'],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: ['tactilePress', 'popoverOrigin', 'dialogContent', 'smooth', 'spring'],
    requiredIcons: [],
    motionTier: 'tier-2-physics' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: false,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: ['Automatically obeys OS prefers-reduced-motion and TesseraMotionProvider reducedMotion policy.'],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...motionBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(motionBase)),
    }),
  );

  // 6. tessera-styles (semantic tokens + component stylesheet)
  const tokensCss = generateCssVariables();
  const componentsCss = readWorkspaceFile(workspaceRoot, 'packages/components/src/styles.css');
  const motionSpringsCss = readWorkspaceFile(workspaceRoot, 'packages/motion/src/springs.css');
  const stylesBase = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: 'tessera-styles',
    name: 'Tessera Base Styles & Tokens',
    description: 'Semantic OKLCH design tokens, typography scales, motion springs, and base component CSS layer.',
    category: 'core' as const,
    type: 'theme' as const,
    version: '1.0.0',
    channel: 'stable' as const,
    aliases: [],
    tags: ['css', 'tokens', 'styles'],
    exports: [],
    files: [
      createFileManifest('styles/tokens.css', 'styles/tessera-tokens.css', tokensCss, 'style'),
      createFileManifest('styles/motion.css', 'styles/tessera-motion.css', motionSpringsCss, 'style'),
      createFileManifest('styles/components.css', 'styles/tessera-components.css', componentsCss, 'style'),
    ],
    dependencies: [],
    externalDependencies: {},
    peerDependencies: {},
    optionalDependencies: {},
    requiredUtilities: [],
    requiredCss: ['styles/tessera-tokens.css', 'styles/tessera-motion.css', 'styles/tessera-components.css'],
    requiredTokens: ['--ts-bg-canvas', '--ts-bg-surface', '--ts-ink-primary', '--ts-accent-solid'],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: 'none' as const,
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: true,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
    },
    props: [],
    examples: [],
    installInstructions: ['Imported automatically into your detected CSS entry point during installation.'],
    accessibilityNotes: ['Includes forced-colors media rules and prefers-reduced-motion variable overrides.'],
    license: 'Apache-2.0',
  };
  items.push(
    RegistryItemManifestSchema.parse({
      ...stylesBase,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(stylesBase)),
    }),
  );

  return items;
}

function buildComponentItems(workspaceRoot: string): RegistryItemManifest[] {
  const items: RegistryItemManifest[] = [];

  for (const spec of COMPONENT_SPECS) {
    const fileManifests: RegistryFileManifest[] = [];
    const internalDeps = new Set<string>(spec.extraDeps ?? []);
    const externalDeps: Record<string, string> = { ...(spec.extraExternalDeps ?? {}) };

    for (const sf of spec.sourceFiles) {
      const content = readWorkspaceFile(workspaceRoot, sf.src);
      const { internalDeps: detectedInternal, externalDeps: detectedExternal } = analyzeImports(
        sf.src,
        content,
      );
      for (const dep of detectedInternal) {
        if (dep !== spec.id) internalDeps.add(dep);
      }
      Object.assign(externalDeps, detectedExternal);

      fileManifests.push(
        createFileManifest(
          `components/${spec.id}/${path.posix.basename(sf.target)}`,
          sf.target,
          content,
          sf.type ?? 'component',
        ),
      );
    }

    const base = {
      schemaVersion: REGISTRY_SCHEMA_VERSION,
      id: spec.id,
      name: spec.name,
      description: spec.description,
      category: spec.category,
      type: 'ui-component' as const,
      version: '1.0.0',
      channel: 'stable' as const,
      aliases: spec.aliases ?? [],
      tags: spec.tags ?? [spec.category],
      exports: spec.exports,
      files: fileManifests,
      dependencies: Array.from(internalDeps).sort(),
      externalDependencies: externalDeps,
      peerDependencies: { react: '>=18.0.0', 'react-dom': '>=18.0.0' },
      optionalDependencies: spec.optionalExternalDeps ?? {},
      requiredUtilities: internalDeps.has('utils') ? ['cx'] : [],
      requiredCss: ['styles/tessera-tokens.css', 'styles/tessera-components.css'],
      requiredTokens: ['--ts-bg-surface', '--ts-ink-primary', '--ts-accent-solid', '--ts-border-default'],
      requiredThemes: [],
      requiredAnimations: spec.motionPreset ? [spec.motionPreset] : [],
      requiredIcons: internalDeps.has('icons') ? ['@tessera-ui/icons'] : [],
      motionTier: spec.motionTier ?? 'none',
      motionPreset: spec.motionPreset,
      compatibility: {
        react: '>=18.0.0',
        nextjs: '>=14.0.0',
        vite: '>=5.0.0',
        rscSafe: spec.rscSafe ?? false,
        typescriptRequired: false,
        tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
      },
      props: [],
      examples: spec.exampleCode
        ? [{ title: 'Basic Usage', description: `${spec.name} example`, code: spec.exampleCode, language: 'tsx' as const }]
        : [],
      installInstructions: [
        `npx tessera-ui add ${spec.id}`,
        `Import from '@/components/ui/${path.posix.basename(spec.sourceFiles[0]!.target, path.posix.extname(spec.sourceFiles[0]!.target))}'`,
      ],
      accessibilityNotes: spec.accessibilityNotes ?? ['Follows WAI-ARIA keyboard navigation and high-contrast focus tokens.'],
      license: 'Apache-2.0',
    };

    items.push(
      RegistryItemManifestSchema.parse({
        ...base,
        checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(base)),
      }),
    );

    // Emit historical 0.9.0 and 1.1.0-beta.1 manifests for flagship components to support version pinning & updates
    if (spec.id === 'button' || spec.id === 'card' || spec.id === 'dialog' || spec.id === 'input') {
      const legacyBase = {
        ...base,
        version: '0.9.0',
        channel: 'stable' as const,
        deprecation: {
          deprecated: true,
          message: `${spec.name} 0.9.0 is superseded by 1.0.0 with enhanced OKLCH token bindings.`,
          replacement: `${spec.id}@1.0.0`,
          removeIn: '2.0.0',
        },
      };
      items.push(
        RegistryItemManifestSchema.parse({
          ...legacyBase,
          checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(legacyBase)),
        }),
      );

      const betaBase = {
        ...base,
        version: '1.1.0-beta.1',
        channel: 'beta' as const,
      };
      items.push(
        RegistryItemManifestSchema.parse({
          ...betaBase,
          checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(betaBase)),
        }),
      );
    }
  }

  return items;
}

function buildThemeItems(): RegistryItemManifest[] {
  const items: RegistryItemManifest[] = [];

  for (const [themeId, themeDef] of Object.entries(ALL_BUILTIN_THEMES)) {
    const registryId = themeId.startsWith('theme-') ? themeId : `theme-${themeId}`;
    const cssConfig = exportThemeCssConfig(themeDef);
    const jsonContent = `${JSON.stringify(themeDef, null, 2)}\n`;
    const tsContent = exportThemeTypeScript(themeDef);

    const base = {
      schemaVersion: REGISTRY_SCHEMA_VERSION,
      id: registryId,
      name: `${themeDef.label} Theme`,
      description: themeDef.description,
      category: 'themes' as const,
      type: 'theme' as const,
      version: '1.0.0',
      channel: 'stable' as const,
      aliases: [themeId],
      tags: ['theme', themeDef.defaultColorScheme, ...(themeDef.tags ?? [])],
      exports: [],
      files: [
        createFileManifest(`themes/${themeId}/theme.css`, `styles/themes/${themeId}.css`, cssConfig, 'style'),
        createFileManifest(`themes/${themeId}/theme.json`, `styles/themes/${themeId}.json`, jsonContent, 'theme'),
        createFileManifest(`themes/${themeId}/theme.ts`, `styles/themes/${themeId}.ts`, tsContent, 'theme'),
      ],
      dependencies: ['tessera-styles'],
      externalDependencies: {},
      peerDependencies: {},
      optionalDependencies: {},
      requiredUtilities: [],
      requiredCss: [`styles/themes/${themeId}.css`],
      requiredTokens: ['--ts-bg-canvas', '--ts-accent-solid'],
      requiredThemes: [themeId],
      requiredAnimations: [],
      requiredIcons: [],
      motionTier: 'none' as const,
      compatibility: {
        react: '>=18.0.0',
        nextjs: '>=14.0.0',
        vite: '>=5.0.0',
        rscSafe: true,
        typescriptRequired: false,
        tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
      },
      props: [],
      examples: [
        {
          title: 'Activate Theme',
          description: `Apply ${themeDef.label} in HTML or CSS`,
          code: `<html data-theme="${themeId}" data-color-scheme="${themeDef.defaultColorScheme}">`,
          language: 'tsx' as const,
        },
      ],
      installInstructions: [
        `npx tessera-ui add ${registryId}`,
        `Set data-theme="${themeId}" on document.documentElement or TesseraProvider`,
      ],
      accessibilityNotes: ['Validated against WCAG AA/AAA foreground-background token pairings.'],
      license: 'Apache-2.0',
    };

    items.push(
      RegistryItemManifestSchema.parse({
        ...base,
        checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(base)),
      }),
    );
  }

  return items;
}

function buildBlockItems(): RegistryItemManifest[] {
  const blocks: Array<{
    id: string;
    name: string;
    description: string;
    deps: string[];
    code: string;
    target: string;
  }> = [
    {
      id: 'auth-card',
      name: 'Auth Card Block',
      description: 'Sign-in card combining Card, Input, PasswordInput, Button, and FormField.',
      deps: ['card', 'input', 'password-input', 'button', 'form-field', 'label'],
      target: 'components/blocks/auth-card.tsx',
      code: `'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { FormField } from '../ui/form-field';
import { Input } from '../ui/input';
import { PasswordInput } from '../ui/password-input';

export interface AuthCardProps {
  onSubmit?: (payload: { email: string; password: string }) => void;
}

export function AuthCard({ onSubmit }: AuthCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ email, password });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to workspace</CardTitle>
        <CardDescription>Access your design tokens and component registry.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <FormField label="Email">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="architect@tessera-ui.dev"
              required
            />
          </FormField>
          <FormField label="Password">
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showStrength
              required
            />
          </FormField>
        </CardContent>
        <CardFooter>
          <Button type="submit" variant="solid">
            Continue
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
`,
    },
    {
      id: 'analytics-bento',
      name: 'Analytics Bento Block',
      description: 'Executive KPI summary grid combining MetricCard, Sparkline, and Card.',
      deps: ['card', 'metric-card', 'sparkline', 'badge'],
      target: 'components/blocks/analytics-bento.tsx',
      code: `'use client';

import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { MetricCard } from '../ui/metric-card';

export function AnalyticsBento() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard
        label="Registry Installs"
        value="48,920"
        delta="+18.4%"
        trend="up"
        sparklineData={[18, 22, 27, 25, 34, 41, 49]}
      />
      <MetricCard
        label="Contrast Pass Rate"
        value="100%"
        delta="WCAG AAA"
        trend="up"
        sparklineData={[96, 98, 99, 100, 100, 100]}
      />
      <Card>
        <CardHeader>
          <CardTitle>Channel Status</CardTitle>
        </CardHeader>
        <CardContent>
          <Badge tone="accent">Stable v1.0.0</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
`,
    },
  ];

  return blocks.map((b) => {
    const base = {
      schemaVersion: REGISTRY_SCHEMA_VERSION,
      id: b.id,
      name: b.name,
      description: b.description,
      category: 'blocks' as const,
      type: 'block' as const,
      version: '1.0.0',
      channel: 'stable' as const,
      aliases: [],
      tags: ['block', 'composite'],
      exports: [b.name.replace(/\s+Block$/, '').replace(/\s+/g, '')],
      files: [createFileManifest(`blocks/${b.id}.tsx`, b.target, b.code, 'block')],
      dependencies: b.deps,
      externalDependencies: {},
      peerDependencies: { react: '>=18.0.0', 'react-dom': '>=18.0.0' },
      optionalDependencies: {},
      requiredUtilities: ['cx'],
      requiredCss: ['styles/tessera-tokens.css', 'styles/tessera-components.css'],
      requiredTokens: [],
      requiredThemes: [],
      requiredAnimations: [],
      requiredIcons: [],
      motionTier: 'none' as const,
      compatibility: {
        react: '>=18.0.0',
        nextjs: '>=14.0.0',
        vite: '>=5.0.0',
        rscSafe: false,
        typescriptRequired: false,
        tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as const,
      },
      props: [],
      examples: [],
      installInstructions: [`npx tessera-ui add ${b.id}`],
      accessibilityNotes: ['Inherits accessible semantics from underlying core & form components.'],
      license: 'Apache-2.0',
    };
    return RegistryItemManifestSchema.parse({
      ...base,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(base)),
    });
  });
}

export interface BuiltRegistryCatalog {
  manifests: RegistryItemManifest[];
  index: RegistryIndexV2;
}

export function generateRegistryCatalog(workspaceRoot: string): BuiltRegistryCatalog {
  const support = buildSupportItems(workspaceRoot);
  const components = buildComponentItems(workspaceRoot);
  const themes = buildThemeItems();
  const blocks = buildBlockItems();

  const manifests = [...support, ...components, ...themes, ...blocks];

  // Build index entries grouped by id across versions
  const byId = new Map<string, RegistryItemManifest[]>();
  const aliasMap: Record<string, string> = {};
  for (const m of manifests) {
    const list = byId.get(m.id) ?? [];
    list.push(m);
    byId.set(m.id, list);
    for (const alias of m.aliases) {
      aliasMap[alias] = m.id;
    }
  }

  const indexEntries: RegistryIndexEntry[] = [];
  const categoryCounts: Record<string, number> = {};

  for (const [id, versions] of byId.entries()) {
    const stableVersions = versions.filter((v) => v.channel === 'stable');
    const latest = stableVersions[0] ?? versions[0]!;
    const versionMap: RegistryIndexEntry['versions'] = {};

    for (const v of versions) {
      const folder =
        v.type === 'theme'
          ? 'themes'
          : v.type === 'animation'
            ? 'animations'
            : v.type === 'block'
              ? 'blocks'
              : 'components';
      versionMap[v.version] = {
        manifestPath: `${folder}/${id}/${v.version}.json`,
        channel: v.channel,
        checksum: v.checksum ?? computeManifestChecksum(v),
        deprecated: Boolean(v.deprecation?.deprecated),
      };
    }

    categoryCounts[latest.category] = (categoryCounts[latest.category] ?? 0) + 1;

    indexEntries.push({
      id: latest.id,
      name: latest.name,
      description: latest.description,
      category: latest.category,
      type: latest.type,
      latestVersion: latest.version,
      versions: versionMap,
      channel: latest.channel,
      aliases: latest.aliases,
      tags: latest.tags,
      dependencies: latest.dependencies,
      externalDependencies: latest.externalDependencies,
      motionTier: latest.motionTier,
      fileCount: latest.files.length,
    });
  }

  const presets: RegistryPreset[] = [
    {
      id: 'starter-core',
      name: 'Starter Core UI',
      description: 'Essential buttons, inputs, cards, badges, and dialogs.',
      items: ['button', 'card', 'badge', 'input', 'dialog', 'theme-modern-light'],
      theme: 'modern-light',
      motionMode: 'css-only',
    },
    {
      id: 'saas-dashboard',
      name: 'SaaS Dashboard Kit',
      description: 'Data table, command palette, metric cards, sidebar, and midnight theme.',
      items: ['data-table', 'command-palette', 'metric-card', 'sidebar', 'theme-midnight'],
      theme: 'midnight',
      motionMode: 'motion-lazy',
    },
    {
      id: 'marketing-signature',
      name: 'Signature Motion Suite',
      description: 'Spotlight card, magnetic button, perspective card, and aurora theme.',
      items: ['spotlight-card', 'magnetic-button', 'perspective-card', 'animated-text', 'theme-aurora'],
      theme: 'aurora',
      motionMode: 'motion-full',
    },
  ];

  const index = RegistryIndexV2Schema.parse({
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    registryVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    itemCount: indexEntries.length,
    categories: categoryCounts,
    items: indexEntries.sort((a, b) => a.id.localeCompare(b.id)),
    presets,
    aliasMap,
  });

  return { manifests, index };
}
