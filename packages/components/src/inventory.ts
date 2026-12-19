export type ComponentCategory = 'basic' | 'form' | 'navigation' | 'feedback' | 'layout';
export type ComponentStatus = 'complete';

export interface ComponentInventoryEntry {
  id: string;
  name: string;
  category: ComponentCategory;
  status: ComponentStatus;
  summary: string;
  exports: string[];
  rscCompatible: boolean;
  motionPreset?: string;
  verification: {
    defaultExample: boolean;
    variantsExample: boolean;
    interactiveExample: boolean;
    a11yTest: boolean;
    responsiveTest: boolean;
    tsExample: boolean;
    darkModeVerified: boolean;
    animationVerified: boolean;
  };
}

const FULL_VERIFICATION = (animationVerified: boolean) => ({
  defaultExample: true,
  variantsExample: true,
  interactiveExample: true,
  a11yTest: true,
  responsiveTest: true,
  tsExample: true,
  darkModeVerified: true,
  animationVerified,
});

export const COMPONENT_INVENTORY: readonly ComponentInventoryEntry[] = [
  // Basic (11)
  {
    id: 'button',
    name: 'Button',
    category: 'basic',
    status: 'complete',
    summary:
      'Tactile action trigger with variants, magnetic hover, ripple, shimmer, border trace, loading, and feedback states.',
    exports: ['Button', 'ButtonProps', 'ButtonFeedbackState'],
    rscCompatible: false,
    motionPreset: 'tactilePress',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'icon-button',
    name: 'IconButton',
    category: 'basic',
    status: 'complete',
    summary: 'Square or circular accessible icon trigger requiring an explicit accessible label.',
    exports: ['IconButton', 'IconButtonProps'],
    rscCompatible: false,
    motionPreset: 'tactilePress',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'badge',
    name: 'Badge',
    category: 'basic',
    status: 'complete',
    summary:
      'Semantic status indicator supporting soft, solid, and outline treatments with optional icon.',
    exports: ['Badge', 'BadgeProps'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'basic',
    status: 'complete',
    summary:
      'User identity emblem with image fallback initials, status indicator dot, and stacked AvatarGroup overflow.',
    exports: ['Avatar', 'AvatarImage', 'AvatarFallback', 'AvatarGroup'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'separator',
    name: 'Separator',
    category: 'basic',
    status: 'complete',
    summary:
      'Horizontal or vertical hairline divider with decorative or ARIA separator semantics and optional centered label.',
    exports: ['Separator', 'SeparatorProps'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    category: 'basic',
    status: 'complete',
    summary: 'Reduced-motion-safe placeholder surfaces for text lines, avatars, and cards.',
    exports: ['Skeleton', 'SkeletonText', 'SkeletonCircle', 'SkeletonCard'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'spinner',
    name: 'Spinner',
    category: 'basic',
    status: 'complete',
    summary: 'Accessible live status indicator in ring, dots, and bars variants.',
    exports: ['Spinner', 'SpinnerProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'progress',
    name: 'Progress',
    category: 'basic',
    status: 'complete',
    summary:
      'Determinate and indeterminate progress indicator across bar, ring, and segmented variants.',
    exports: ['Progress', 'ProgressProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'basic',
    status: 'complete',
    summary:
      'Floating pointer/focus micro-label backed by Floating UI collision handling and TooltipProvider.',
    exports: ['TooltipProvider', 'Tooltip', 'TooltipTrigger', 'TooltipContent'],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'typography',
    name: 'Typography',
    category: 'basic',
    status: 'complete',
    summary:
      'Role-driven type hierarchy including Text, Heading, Code, tabular Numeric, Kbd, and Blockquote.',
    exports: ['Text', 'Heading', 'Code', 'Numeric', 'Kbd', 'Blockquote'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'card',
    name: 'Card',
    category: 'basic',
    status: 'complete',
    summary:
      'Composable surface container with glass/elevated treatments, 3D tilt, spotlight, border glow, and expandable body.',
    exports: [
      'Card',
      'CardHeader',
      'CardTitle',
      'CardDescription',
      'CardContent',
      'CardExpandableContent',
      'CardFooter',
    ],
    rscCompatible: false,
    motionPreset: 'smooth',
    verification: FULL_VERIFICATION(true),
  },

  // Form (15)
  {
    id: 'input',
    name: 'Input',
    category: 'form',
    status: 'complete',
    summary:
      'Single-line text control with underline/filled/outline variants, leading/trailing addons, clear action, and error wiring.',
    exports: ['Input', 'InputProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'textarea',
    name: 'Textarea',
    category: 'form',
    status: 'complete',
    summary: 'Multi-line text area supporting autoResize height adjustment and character counter.',
    exports: ['Textarea', 'TextareaProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'label',
    name: 'Label',
    category: 'form',
    status: 'complete',
    summary: 'Accessible form label with required asterisk, optional marker, and disabled styling.',
    exports: ['Label', 'LabelProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'form',
    status: 'complete',
    summary:
      'Tri-state boolean control supporting checked, unchecked, indeterminate, and card presentation.',
    exports: ['Checkbox', 'CheckboxProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'radio-group',
    name: 'RadioGroup',
    category: 'form',
    status: 'complete',
    summary:
      'Roving-focus mutually exclusive choice group in default, card, and segmented variants.',
    exports: ['RadioGroup', 'RadioGroupItem'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'form',
    status: 'complete',
    summary:
      'Immediate toggle control with accessible label/description pairing and tactile thumb glide.',
    exports: ['Switch', 'SwitchProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'select',
    name: 'Select',
    category: 'form',
    status: 'complete',
    summary:
      'Keyboard-navigable dropdown listbox with typeahead, groups, labels, and Floating UI portal positioning.',
    exports: [
      'Select',
      'SelectTrigger',
      'SelectValue',
      'SelectContent',
      'SelectGroup',
      'SelectLabel',
      'SelectItem',
      'SelectSeparator',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'combobox',
    name: 'Combobox',
    category: 'form',
    status: 'complete',
    summary:
      'Filterable searchable autocomplete combobox with clear button and empty-state feedback.',
    exports: [
      'Combobox',
      'ComboboxAnchor',
      'ComboboxInput',
      'ComboboxContent',
      'ComboboxEmpty',
      'ComboboxGroup',
      'ComboboxLabel',
      'ComboboxItem',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'search-input',
    name: 'SearchInput',
    category: 'form',
    status: 'complete',
    summary:
      'Search field with Escape-to-clear, clear button, shortcut badge hint, and async loading spinner.',
    exports: ['SearchInput', 'SearchInputProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'password-input',
    name: 'PasswordInput',
    category: 'form',
    status: 'complete',
    summary: 'Secret input with visibility toggle and optional live 4-segment strength meter.',
    exports: ['PasswordInput', 'PasswordInputProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'input-otp',
    name: 'InputOTP',
    category: 'form',
    status: 'complete',
    summary:
      'Segmented one-time verification code input with multi-character paste distribution and arrow navigation.',
    exports: ['InputOTP', 'InputOTPProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'form',
    status: 'complete',
    summary:
      'Single-thumb and dual-thumb range slider with marks, pointer dragging, and full keyboard stepping.',
    exports: ['Slider', 'SliderProps', 'SliderMark'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'date-picker',
    name: 'DatePicker',
    category: 'form',
    status: 'complete',
    summary:
      'Intl-formatted Calendar grid and popover DatePicker with min/max constraints and keyboard day grid navigation.',
    exports: ['DatePicker', 'DatePickerProps', 'Calendar', 'CalendarProps'],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'form-field',
    name: 'FormField',
    category: 'form',
    status: 'complete',
    summary:
      'Accessible field layout binding aria-describedby/aria-invalid plus React Hook Form and Zod adapter helpers.',
    exports: ['FormField', 'FormSection', 'FormActions', 'RhfFormField', 'createZodResolver'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'file-upload',
    name: 'FileUpload',
    category: 'form',
    status: 'complete',
    summary:
      'Drag-and-drop file dropzone with accept/size validation, file list summary, and removal controls.',
    exports: ['FileUpload', 'FileUploadProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },

  // Navigation (10)
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'navigation',
    status: 'complete',
    summary: 'Roving-focus tab bar with pill and underline sliding layout indicator.',
    exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'],
    rscCompatible: false,
    motionPreset: 'tabIndicator',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    category: 'navigation',
    status: 'complete',
    summary:
      'Hierarchical path trail with custom separator, ellipsis overflow indicator, and asChild link composition.',
    exports: [
      'Breadcrumb',
      'BreadcrumbList',
      'BreadcrumbItem',
      'BreadcrumbLink',
      'BreadcrumbPage',
      'BreadcrumbSeparator',
      'BreadcrumbEllipsis',
    ],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'pagination',
    name: 'Pagination',
    category: 'navigation',
    status: 'complete',
    summary:
      'Windowed page navigation with smart ellipsis truncation and outline, minimal, and compact variants.',
    exports: ['Pagination', 'PaginationProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'navigation-menu',
    name: 'NavigationMenu',
    category: 'navigation',
    status: 'complete',
    summary:
      'Structured top-level navigation menu panels alongside MorphingMenu and responsive MobileNav.',
    exports: [
      'NavigationMenu',
      'NavigationMenuList',
      'NavigationMenuItem',
      'NavigationMenuTrigger',
      'NavigationMenuContent',
      'NavigationMenuLink',
      'MorphingMenu',
      'MobileNav',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    category: 'navigation',
    status: 'complete',
    summary:
      'Collapsible application rail sidebar with grouped links, active state, and automatic mobile drawer.',
    exports: [
      'Sidebar',
      'SidebarHeader',
      'SidebarContent',
      'SidebarGroup',
      'SidebarGroupLabel',
      'SidebarItem',
      'SidebarFooter',
      'SidebarToggle',
    ],
    rscCompatible: false,
    motionPreset: 'drawerSlide',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'navbar',
    name: 'Navbar',
    category: 'navigation',
    status: 'complete',
    summary:
      'Three-zone sticky header shell with bordered/glass/elevated finishes and mobile navigation drawer.',
    exports: ['Navbar', 'NavbarBrand', 'NavbarLinks', 'NavbarLink', 'NavbarActions'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'menubar',
    name: 'Menubar',
    category: 'navigation',
    status: 'complete',
    summary:
      'Desktop application menu bar supporting cross-menu arrow navigation, hover switching, and shortcuts.',
    exports: [
      'Menubar',
      'MenubarMenu',
      'MenubarTrigger',
      'MenubarContent',
      'MenubarItem',
      'MenubarSeparator',
      'MenubarShortcut',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'command-palette',
    name: 'CommandPalette',
    category: 'navigation',
    status: 'complete',
    summary: 'Keyboard-first searchable command surface and Cmd/Ctrl+K modal CommandDialog.',
    exports: [
      'Command',
      'CommandDialog',
      'CommandInput',
      'CommandList',
      'CommandGroup',
      'CommandItem',
      'CommandEmpty',
      'CommandSeparator',
      'CommandShortcut',
    ],
    rscCompatible: false,
    motionPreset: 'dialogContent',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'dropdown-menu',
    name: 'DropdownMenu',
    category: 'navigation',
    status: 'complete',
    summary:
      'Contextual action menu with checkbox items, radio groups, labels, separators, and keyboard shortcuts.',
    exports: [
      'DropdownMenu',
      'DropdownMenuTrigger',
      'DropdownMenuContent',
      'DropdownMenuItem',
      'DropdownMenuCheckboxItem',
      'DropdownMenuRadioGroup',
      'DropdownMenuRadioItem',
      'DropdownMenuLabel',
      'DropdownMenuSeparator',
      'DropdownMenuShortcut',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'context-menu',
    name: 'ContextMenu',
    category: 'navigation',
    status: 'complete',
    summary:
      'Pointer-positioned right-click and Shift+F10 context menu with FocusScope and DismissableLayer.',
    exports: [
      'ContextMenu',
      'ContextMenuTrigger',
      'ContextMenuContent',
      'ContextMenuItem',
      'ContextMenuLabel',
      'ContextMenuSeparator',
      'ContextMenuShortcut',
    ],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },

  // Feedback (10)
  {
    id: 'dialog',
    name: 'Dialog',
    category: 'feedback',
    status: 'complete',
    summary:
      'Modal dialog with focus trap, backdrop blur scrim, Escape/outside dismissal, and entrance/exit motion.',
    exports: [
      'Dialog',
      'DialogTrigger',
      'DialogContent',
      'DialogHeader',
      'DialogFooter',
      'DialogTitle',
      'DialogDescription',
      'DialogClose',
    ],
    rscCompatible: false,
    motionPreset: 'dialogContent',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'alert-dialog',
    name: 'AlertDialog',
    category: 'feedback',
    status: 'complete',
    summary:
      'Destructive confirmation dialog enforcing explicit action or cancellation without outside-click dismissal.',
    exports: [
      'AlertDialog',
      'AlertDialogTrigger',
      'AlertDialogContent',
      'AlertDialogHeader',
      'AlertDialogFooter',
      'AlertDialogTitle',
      'AlertDialogDescription',
      'AlertDialogAction',
      'AlertDialogCancel',
    ],
    rscCompatible: false,
    motionPreset: 'dialogContent',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'drawer',
    name: 'Drawer',
    category: 'feedback',
    status: 'complete',
    summary: 'Directional slide-over panel anchored to left, right, top, or bottom viewport edges.',
    exports: [
      'Drawer',
      'DrawerTrigger',
      'DrawerContent',
      'DrawerHeader',
      'DrawerFooter',
      'DrawerTitle',
      'DrawerDescription',
      'DrawerClose',
    ],
    rscCompatible: false,
    motionPreset: 'drawerSlide',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'popover',
    name: 'Popover',
    category: 'feedback',
    status: 'complete',
    summary:
      'Origin-aware floating surface anchored to any interactive trigger with FocusScope and dismissal.',
    exports: ['Popover', 'PopoverTrigger', 'PopoverAnchor', 'PopoverContent', 'PopoverClose'],
    rscCompatible: false,
    motionPreset: 'popoverOrigin',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'toast',
    name: 'Toast',
    category: 'feedback',
    status: 'complete',
    summary:
      'Queued live-region toast system with hover/focus timer pause, undo actions, and toastSlide motion.',
    exports: ['ToastProvider', 'Toaster', 'useToast'],
    rscCompatible: false,
    motionPreset: 'toastSlide',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'notification',
    name: 'Notification',
    category: 'feedback',
    status: 'complete',
    summary:
      'Structured inbox notification cards with unread state, tabular timestamps, and NotificationCenter feed.',
    exports: ['Notification', 'NotificationCenter'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'alert',
    name: 'Alert',
    category: 'feedback',
    status: 'complete',
    summary:
      'Inline semantic banner with hairline framing, subtle/outline/solid variants, actions, and dismiss trigger.',
    exports: ['Alert', 'AlertTitle', 'AlertDescription', 'AlertActions'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'empty-state',
    name: 'EmptyState',
    category: 'feedback',
    status: 'complete',
    summary:
      'Composed empty dataset callout with icon, copy, primary action, and secondary guidance.',
    exports: ['EmptyState', 'EmptyStateProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'loading-state',
    name: 'LoadingState',
    category: 'feedback',
    status: 'complete',
    summary:
      'Busy status container supporting both spinner + progress bar and structural skeleton modes.',
    exports: ['LoadingState', 'LoadingStateProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'error-state',
    name: 'ErrorState',
    category: 'feedback',
    status: 'complete',
    summary:
      'Accessible error boundary view with error code, expandable diagnostic stack details, and retry loading state.',
    exports: ['ErrorState', 'ErrorStateProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },

  // Layout (9)
  {
    id: 'container',
    name: 'Container',
    category: 'layout',
    status: 'complete',
    summary:
      'Centered responsive max-width page wrapper across sm through 2xl and full breakpoints.',
    exports: ['Container', 'ContainerProps'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'stack',
    name: 'Stack',
    category: 'layout',
    status: 'complete',
    summary: 'Flex spacing primitive with HStack, VStack, Box, wrap, alignment, and justification.',
    exports: ['Stack', 'HStack', 'VStack', 'Box'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'grid',
    name: 'Grid',
    category: 'layout',
    status: 'complete',
    summary:
      'Responsive CSS Grid with breakpoint column configs, minChildWidth auto-fit tracks, and GridItem spanning.',
    exports: ['Grid', 'GridItem'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'flex',
    name: 'Flex',
    category: 'layout',
    status: 'complete',
    summary: 'Multi-axis Flexbox container paired with a flexible Spacer primitive.',
    exports: ['Flex', 'Spacer'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'aspect-ratio',
    name: 'AspectRatio',
    category: 'layout',
    status: 'complete',
    summary: 'Media and canvas frame preserving exact aspect ratios across viewport sizes.',
    exports: ['AspectRatio', 'AspectRatioProps'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'resizable-panels',
    name: 'ResizablePanels',
    category: 'layout',
    status: 'complete',
    summary:
      'Pointer-draggable and keyboard-resizable split panes with min/max bounds and ARIA separator semantics.',
    exports: ['ResizablePanelGroup', 'ResizablePanel', 'ResizableHandle'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'scroll-area',
    name: 'ScrollArea',
    category: 'layout',
    status: 'complete',
    summary:
      'Keyboard-focusable styled scrolling region supporting vertical, horizontal, and dual-axis overflow.',
    exports: ['ScrollArea', 'ScrollAreaProps'],
    rscCompatible: true,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'collapsible',
    name: 'Collapsible',
    category: 'layout',
    status: 'complete',
    summary:
      'Controlled or uncontrolled disclosure section using compositor-friendly grid-row reveal.',
    exports: ['Collapsible', 'CollapsibleTrigger', 'CollapsibleContent'],
    rscCompatible: false,
    motionPreset: 'accordionExpand',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'accordion',
    name: 'Accordion',
    category: 'layout',
    status: 'complete',
    summary:
      'Single or multi-item keyboard-navigable disclosure list in bordered, separated, and flush variants.',
    exports: [
      'Accordion',
      'AccordionItem',
      'AccordionHeader',
      'AccordionTrigger',
      'AccordionContent',
    ],
    rscCompatible: false,
    motionPreset: 'accordionExpand',
    verification: FULL_VERIFICATION(true),
  },
] as const;

export function getComponentsByCategory(category: ComponentCategory): ComponentInventoryEntry[] {
  return COMPONENT_INVENTORY.filter((item) => item.category === category);
}

export type AdvancedComponentCategory = 'data' | 'interaction' | 'chart' | 'signature';

export interface AdvancedComponentInventoryEntry {
  id: string;
  name: string;
  category: AdvancedComponentCategory;
  status: ComponentStatus;
  summary: string;
  exports: string[];
  rscCompatible: boolean;
  motionPreset?: string;
  verification: {
    defaultExample: boolean;
    variantsExample: boolean;
    interactiveExample: boolean;
    a11yTest: boolean;
    responsiveTest: boolean;
    tsExample: boolean;
    darkModeVerified: boolean;
    animationVerified: boolean;
  };
}

export const ADVANCED_COMPONENT_INVENTORY: readonly AdvancedComponentInventoryEntry[] = [
  // Advanced Data (4 module suites covering Table, Grid, VirtualizedList, InfiniteScroll, TreeView)
  {
    id: 'data-table',
    name: 'DataTable',
    category: 'data',
    status: 'complete',
    summary:
      'Full-featured table with multi-sort, global/column filters, resizing, visibility, selection, pagination, and expandable nested sub-rows.',
    exports: ['DataTable', 'DataTableColumn', 'DataTableProps', 'DataTableSortState'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'data-grid',
    name: 'DataGrid',
    category: 'data',
    status: 'complete',
    summary:
      'Virtualized high-density grid with 2D keyboard cell navigation, inline editing, pinned columns, and resizing.',
    exports: ['DataGrid', 'DataGridColumn', 'DataGridProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'virtualized-list',
    name: 'VirtualizedList & InfiniteScroll',
    category: 'data',
    status: 'complete',
    summary:
      'Windowed list renderer for thousands of rows paired with IntersectionObserver + keyboard-accessible InfiniteScroll.',
    exports: ['VirtualizedList', 'InfiniteScroll'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'tree-view',
    name: 'TreeView',
    category: 'data',
    status: 'complete',
    summary:
      'WAI-ARIA tree hierarchy with keyboard navigation, tri-state checkable nodes, search auto-expand, and lazy child loading.',
    exports: ['TreeView', 'TreeNodeData', 'TreeViewProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },

  // Advanced Interactions (10)
  {
    id: 'drag-and-drop',
    name: 'DragAndDrop & SortableList',
    category: 'interaction',
    status: 'complete',
    summary:
      'Pointer and keyboard-accessible drag-and-drop primitives with assertive screen-reader live announcements.',
    exports: ['DndProvider', 'Draggable', 'Droppable', 'SortableList'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'kanban-board',
    name: 'KanbanBoard',
    category: 'interaction',
    status: 'complete',
    summary:
      'Multi-lane Kanban board with drag-and-drop, keyboard lane transfers, WIP limits, and inline card creation.',
    exports: ['KanbanBoard', 'KanbanColumn', 'KanbanCard'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'command-center',
    name: 'CommandCenter',
    category: 'interaction',
    status: 'complete',
    summary:
      'Scoped command palette and preview workspace with Cmd/Ctrl+K modal dialog and keyboard scope switching.',
    exports: ['CommandCenter', 'CommandCenterDialog'],
    rscCompatible: false,
    motionPreset: 'dialogContent',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'multi-step-wizard',
    name: 'MultiStepWizard',
    category: 'interaction',
    status: 'complete',
    summary:
      'Composable multi-step workflow stepper supporting linear async validation and responsive orientation.',
    exports: ['Wizard', 'WizardStepper', 'WizardStep', 'WizardContent', 'WizardFooter'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'timeline',
    name: 'Timeline',
    category: 'interaction',
    status: 'complete',
    summary:
      'Semantic ordered event timeline in vertical, alternating, and horizontal layouts with expandable details.',
    exports: ['Timeline', 'TimelineItem', 'TimelineMarker', 'TimelineTime', 'TimelineContent'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'file-manager',
    name: 'FileManager',
    category: 'interaction',
    status: 'complete',
    summary:
      'Directory browser with breadcrumb trail, list/grid modes, search, sorting, multi-select, and detail inspector.',
    exports: ['FileManager', 'FileManagerEntry', 'FileManagerProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'multi-select',
    name: 'MultiSelect & AdvancedCombobox',
    category: 'interaction',
    status: 'complete',
    summary:
      'Chip-based MultiSelect and async debounced, creatable AdvancedCombobox with keyboard navigation.',
    exports: ['MultiSelect', 'AdvancedCombobox'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'nested-navigation',
    name: 'NestedNavigation',
    category: 'interaction',
    status: 'complete',
    summary: 'Recursive multi-level tree navigation with automatic active ancestor expansion.',
    exports: ['NestedNavigation', 'NestedNavGroup', 'NestedNavItem'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'split-view',
    name: 'SplitView',
    category: 'interaction',
    status: 'complete',
    summary:
      'Collapsible dual-pane master-detail view with draggable/keyboard splitter and mobile pane switching.',
    exports: ['SplitView', 'SplitViewProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'comparison-slider',
    name: 'ComparisonSlider',
    category: 'interaction',
    status: 'complete',
    summary:
      'Horizontal and vertical before/after comparison slider with ARIA slider semantics and keyboard steps.',
    exports: ['ComparisonSlider', 'ComparisonSliderProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },

  // Data Visualization (8)
  {
    id: 'chart',
    name: 'Chart & ChartContainer',
    category: 'chart',
    status: 'complete',
    summary:
      'Unified token-driven chart container with optional external adapter, InteractiveLegend, DataTooltip, and HTML table toggle.',
    exports: [
      'Chart',
      'ChartContainer',
      'InteractiveLegend',
      'DataTooltip',
      'AccessibleChartTable',
    ],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'line-chart',
    name: 'LineChart',
    category: 'chart',
    status: 'complete',
    summary:
      'Responsive multi-series SVG line chart with focusable data points, tooltips, and accessible data table view.',
    exports: ['LineChart', 'LineChartProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'area-chart',
    name: 'AreaChart',
    category: 'chart',
    status: 'complete',
    summary:
      'Stacked and overlapping area chart driven strictly by semantic design token gradients.',
    exports: ['AreaChart', 'AreaChartProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'bar-chart',
    name: 'BarChart',
    category: 'chart',
    status: 'complete',
    summary:
      'Grouped and stacked SVG bar chart with keyboard-focusable bars and interactive legend filtering.',
    exports: ['BarChart', 'BarChartProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'pie-donut-chart',
    name: 'PieChart & DonutChart',
    category: 'chart',
    status: 'complete',
    summary:
      'Accessible radial pie and donut charts with center KPI summary, share tooltips, and table alternative.',
    exports: ['PieChart', 'DonutChart'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    category: 'chart',
    status: 'complete',
    summary: 'Compact inline SVG trend indicator in line, area, and bar modes.',
    exports: ['Sparkline', 'SparklineProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },
  {
    id: 'metric-card',
    name: 'MetricCard',
    category: 'chart',
    status: 'complete',
    summary:
      'KPI summary tile pairing tabular figures, directional trend delta, and optional inline sparkline.',
    exports: ['MetricCard', 'MetricCardProps'],
    rscCompatible: false,
    verification: FULL_VERIFICATION(false),
  },

  // Signature Visual Experiences (11)
  {
    id: 'spotlight-card',
    name: 'SpotlightCard',
    category: 'signature',
    status: 'complete',
    summary:
      'Cursor-reactive radial spotlight surface using rAF CSS custom property updates and reduced-motion fallback.',
    exports: ['SpotlightCard', 'SpotlightCardProps'],
    rscCompatible: false,
    motionPreset: 'smooth',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'magnetic-button',
    name: 'MagneticButton',
    category: 'signature',
    status: 'complete',
    summary: 'Tactile action trigger with pointer magnetic pull and spring release.',
    exports: ['MagneticButton', 'MagneticButtonProps'],
    rscCompatible: false,
    motionPreset: 'spring',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'animated-gradient-border',
    name: 'AnimatedGradientBorder',
    category: 'signature',
    status: 'complete',
    summary:
      'Token-tinted animated gradient perimeter with pause control and static reduced-motion fallback.',
    exports: ['AnimatedGradientBorder', 'AnimatedGradientBorderProps'],
    rscCompatible: false,
    motionPreset: 'smooth',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'interactive-glass-panel',
    name: 'InteractiveGlassPanel',
    category: 'signature',
    status: 'complete',
    summary: 'Frosted glass surface with pointer-following specular sheen.',
    exports: ['InteractiveGlassPanel', 'InteractiveGlassPanelProps'],
    rscCompatible: false,
    motionPreset: 'smooth',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'morphing-container',
    name: 'MorphingContainer',
    category: 'signature',
    status: 'complete',
    summary: 'Layout-animated geometry and state-transitioning container powered by Motion.',
    exports: ['MorphingContainer', 'MorphingContainerProps'],
    rscCompatible: false,
    motionPreset: 'spring',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'animated-text',
    name: 'AnimatedText',
    category: 'signature',
    status: 'complete',
    summary:
      'Word reveal, blur-in, split-rise, and tabular number-ticker typography keeping screen-reader labels intact.',
    exports: ['AnimatedText', 'AnimatedTextProps'],
    rscCompatible: false,
    motionPreset: 'expressive',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'scroll-storytelling',
    name: 'ScrollStorytelling',
    category: 'signature',
    status: 'complete',
    summary:
      'Sticky narrative stage synced via IntersectionObserver and accessible keyboard step tabs.',
    exports: ['ScrollStorytelling', 'useScrollStory'],
    rscCompatible: false,
    motionPreset: 'smooth',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'interactive-background',
    name: 'InteractiveBackground',
    category: 'signature',
    status: 'complete',
    summary: 'Grid, dot-matrix, and aurora ambient surfaces with subtle pointer aura.',
    exports: ['InteractiveBackground', 'InteractiveBackgroundProps'],
    rscCompatible: false,
    motionPreset: 'subtle',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'particle-canvas',
    name: 'ParticleCanvas',
    category: 'signature',
    status: 'complete',
    summary:
      'Token-colored HTML5 canvas constellation with Visibility API pause, ResizeObserver scaling, and rAF cleanup.',
    exports: ['ParticleCanvas', 'ParticleCanvasProps'],
    rscCompatible: false,
    motionPreset: 'cinematic',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'perspective-card',
    name: 'PerspectiveCard',
    category: 'signature',
    status: 'complete',
    summary: 'Multi-depth 3D tilt container with nested PerspectiveLayer parallax offsets.',
    exports: ['PerspectiveCard', 'PerspectiveLayer'],
    rscCompatible: false,
    motionPreset: 'spring',
    verification: FULL_VERIFICATION(true),
  },
  {
    id: 'animated-nav-indicator',
    name: 'AnimatedNavIndicator',
    category: 'signature',
    status: 'complete',
    summary: 'Roving-focus navigation bar with underline, pill, and dock sliding indicators.',
    exports: ['AnimatedNav', 'AnimatedNavItem'],
    rscCompatible: false,
    motionPreset: 'spring',
    verification: FULL_VERIFICATION(true),
  },
] as const;

export const ALL_COMPONENT_INVENTORY = [
  ...COMPONENT_INVENTORY,
  ...ADVANCED_COMPONENT_INVENTORY,
] as const;

export function getAdvancedComponentsByCategory(
  category: AdvancedComponentCategory,
): AdvancedComponentInventoryEntry[] {
  return ADVANCED_COMPONENT_INVENTORY.filter((item) => item.category === category);
}
