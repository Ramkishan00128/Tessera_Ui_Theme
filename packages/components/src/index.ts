// Actions & Basic
export { Button, type ButtonFeedbackState, type ButtonProps } from './actions/Button.tsx';
export { IconButton, type IconButtonProps } from './actions/IconButton.tsx';
export { Badge, type BadgeProps } from './display/Badge.tsx';
export {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  type AvatarFallbackProps,
  type AvatarGroupProps,
  type AvatarImageProps,
  type AvatarProps,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
} from './display/Avatar.tsx';
export { Separator, type SeparatorProps } from './display/Separator.tsx';
export {
  Skeleton,
  SkeletonCard,
  SkeletonCircle,
  SkeletonText,
  type SkeletonProps,
  type SkeletonTextProps,
} from './display/Skeleton.tsx';
export { Spinner, type SpinnerProps } from './feedback/Spinner.tsx';
export { Progress, type ProgressProps } from './feedback/Progress.tsx';
export {
  Card,
  CardContent,
  CardDescription,
  CardExpandableContent,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardExpandableContentProps,
  type CardProps,
} from './surfaces/Card.tsx';
export {
  Blockquote,
  Code,
  Heading,
  Kbd,
  Numeric,
  Text,
  type BlockquoteProps,
  type CodeProps,
  type HeadingProps,
  type KbdProps,
  type NumericProps,
  type TextElement,
  type TextProps,
  type TextRole,
  type TextSize,
  type TextTone,
} from './typography/Text.tsx';

// Layout
export { Box, HStack, Stack, VStack, type StackProps } from './layout/Stack.tsx';
export { Container, type ContainerProps } from './layout/Container.tsx';
export {
  Grid,
  GridItem,
  type GridItemProps,
  type GridProps,
  type ResponsiveColumns,
} from './layout/Grid.tsx';
export { Flex, Spacer, type FlexProps } from './layout/Flex.tsx';
export { AspectRatio, type AspectRatioProps } from './layout/AspectRatio.tsx';
export {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizableHandleProps,
  type ResizablePanelGroupProps,
  type ResizablePanelProps,
} from './layout/ResizablePanels.tsx';
export { ScrollArea, type ScrollAreaProps } from './layout/ScrollArea.tsx';
export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  type CollapsibleContentProps,
  type CollapsibleProps,
  type CollapsibleTriggerProps,
} from './layout/Collapsible.tsx';
export {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  type AccordionContentProps,
  type AccordionHeaderProps,
  type AccordionItemProps,
  type AccordionProps,
  type AccordionTriggerProps,
  type StyledAccordionProps,
} from './layout/Accordion.tsx';

// Forms & RHF/Zod
export {
  FormFieldContext,
  getFormFieldDescribedBy,
  useFormFieldContext,
  type FormFieldContextValue,
} from './forms/context.ts';
export { Label, type LabelProps } from './forms/Label.tsx';
export { FormActions, FormField, FormSection, type FormFieldProps } from './forms/FormField.tsx';
export { Input, type InputProps } from './forms/Input.tsx';
export { Textarea, type TextareaProps } from './forms/Textarea.tsx';
export { Checkbox, type CheckboxProps } from './forms/Checkbox.tsx';
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupItemProps,
  type RadioGroupProps,
} from './forms/RadioGroup.tsx';
export { Switch, type SwitchProps } from './forms/Switch.tsx';
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectContentProps,
  type SelectItemProps,
  type SelectProps,
  type SelectTriggerProps,
  type StyledSelectTriggerProps,
} from './forms/Select.tsx';
export {
  Combobox,
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  type ComboboxContentProps,
  type ComboboxInputProps,
  type ComboboxItemProps,
  type ComboboxProps,
  type StyledComboboxInputProps,
} from './forms/Combobox.tsx';
export { SearchInput, type SearchInputProps } from './forms/SearchInput.tsx';
export { PasswordInput, type PasswordInputProps } from './forms/PasswordInput.tsx';
export { InputOTP, type InputOTPProps } from './forms/InputOTP.tsx';
export { Slider, type SliderMark, type SliderProps } from './forms/Slider.tsx';
export {
  Calendar,
  DatePicker,
  type CalendarProps,
  type DatePickerProps,
} from './forms/DatePicker.tsx';
export { FileUpload, type FileUploadProps } from './forms/FileUpload.tsx';
export {
  createZodResolver,
  type TesseraFieldError,
  type TesseraResolver,
  type TesseraResolverResult,
  type ZodSafeParseLike,
} from './forms/zod-resolver.ts';

// Navigation
export {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type StyledTabsListProps,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
} from './navigation/Tabs.tsx';
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  type BreadcrumbLinkProps,
  type BreadcrumbProps,
} from './navigation/Breadcrumb.tsx';
export {
  Pagination,
  type PaginationProps,
  type PaginationSize,
  type PaginationVariant,
} from './navigation/Pagination.tsx';
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  MobileNav,
  MorphingMenu,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  type MobileNavItem,
  type MobileNavProps,
  type MorphingMenuItem,
  type MorphingMenuProps,
  type NavigationMenuItemProps,
  type NavigationMenuLinkProps,
  type NavigationMenuProps,
} from './navigation/NavigationMenu.tsx';
export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarToggle,
  useSidebar,
  type SidebarItemProps,
  type SidebarProps,
} from './navigation/Sidebar.tsx';
export {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarLink,
  NavbarLinks,
  type NavbarLinkProps,
  type NavbarProps,
  type NavbarVariant,
} from './navigation/Navbar.tsx';
export {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  type MenubarItemProps,
  type MenubarMenuProps,
  type MenubarProps,
} from './navigation/Menubar.tsx';
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  type CommandDialogProps,
  type CommandGroupProps,
  type CommandItemProps,
  type CommandProps,
} from './navigation/CommandPalette.tsx';
export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  type ContextMenuItemProps,
  type ContextMenuProps,
} from './navigation/ContextMenu.tsx';

// Feedback & Overlays
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './overlays/Dialog.tsx';
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './overlays/AlertDialog.tsx';
export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
} from './overlays/Drawer.tsx';
export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from './overlays/Popover.tsx';
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './overlays/Tooltip.tsx';
export {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  type AlertProps,
  type AlertTone,
  type AlertVariant,
} from './feedback/Alert.tsx';
export {
  Notification,
  NotificationCenter,
  type NotificationCenterProps,
  type NotificationProps,
  type NotificationTone,
} from './feedback/Notification.tsx';
export {
  Toaster,
  ToastProvider,
  useToast,
  type ToasterProps,
  type ToastItem,
  type ToastOptions,
  type ToastPosition,
  type ToastProviderProps,
  type ToastTone,
} from './feedback/Toast.tsx';
export {
  EmptyState,
  ErrorState,
  LoadingState,
  type EmptyStateProps,
  type ErrorStateProps,
  type LoadingStateProps,
} from './feedback/StateViews.tsx';

// Phase 6: Advanced Data, Interactions, Charts & Signature Experiences
export * from './data/index.ts';
export * from './interactions/index.ts';
export * from './charts/index.ts';
export * from './signature/index.ts';

// Inventory
export {
  ADVANCED_COMPONENT_INVENTORY,
  ALL_COMPONENT_INVENTORY,
  COMPONENT_INVENTORY,
  getAdvancedComponentsByCategory,
  getComponentsByCategory,
  type AdvancedComponentCategory,
  type AdvancedComponentInventoryEntry,
  type ComponentCategory,
  type ComponentInventoryEntry,
  type ComponentStatus,
} from './inventory.ts';
