import { useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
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
  Kbd,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  MorphingMenu,
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarLink,
  NavbarLinks,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Pagination,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarToggle,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  useToast,
} from '@tessera-ui/components';
import {
  CommandIcon,
  PanelLeftIcon,
  SlidersIcon,
  SparkIcon,
  TesseraMarkIcon,
} from '@tessera-ui/icons';
import { ComponentDocCard } from './ShowcaseShell.tsx';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const matchesFilter = (q: string, name: string, summary: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return name.toLowerCase().includes(needle) || summary.toLowerCase().includes(needle);
};

export function NavigationShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const { toast } = useToast();
  const [page, setPage] = useState(4);
  const [morphId, setMorphId] = useState('overview');
  const [sidebarActive, setSidebarActive] = useState('tokens');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [sortOrder, setSortOrder] = useState('updated');
  const [cmdOpen, setCmdOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {matchesFilter(filterQuery, 'Tabs', 'sliding indicator underline pill roving focus') && (
        <ComponentDocCard
          id="tabs"
          name="Tabs"
          category="Navigation"
          description="Roving-focus tab switcher with smooth shared layout indicator in pill and underline variants."
          motionPreset="tabIndicator"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Tabs defaultValue="a">
              <TabsList>
                <TabsTrigger value="a">Overview</TabsTrigger>
                <TabsTrigger value="b">Tokens</TabsTrigger>
              </TabsList>
              <TabsContent value="a">Overview panel</TabsContent>
              <TabsContent value="b">Tokens panel</TabsContent>
            </Tabs>
          }
          variantsView={
            <Tabs defaultValue="u1">
              <TabsList indicatorVariant="underline">
                <TabsTrigger value="u1">Specs</TabsTrigger>
                <TabsTrigger value="u2">Accessibility</TabsTrigger>
                <TabsTrigger value="u3">Changelog</TabsTrigger>
              </TabsList>
              <TabsContent value="u1">Token specifications</TabsContent>
              <TabsContent value="u2">WCAG AA verified</TabsContent>
              <TabsContent value="u3">v0.1.0 initial release</TabsContent>
            </Tabs>
          }
          interactiveView={
            <Tabs defaultValue="tab-motion">
              <TabsList>
                <TabsTrigger value="tab-motion">Motion</TabsTrigger>
                <TabsTrigger value="tab-layout">Layout</TabsTrigger>
                <TabsTrigger value="tab-a11y">A11y</TabsTrigger>
              </TabsList>
              <TabsContent value="tab-motion">
                <Text size="sm" tone="secondary">
                  Shared layout indicator transitions on transform and width.
                </Text>
              </TabsContent>
              <TabsContent value="tab-layout">
                <Text size="sm" tone="secondary">
                  Supports horizontal and vertical keyboard arrow navigation.
                </Text>
              </TabsContent>
              <TabsContent value="tab-a11y">
                <Text size="sm" tone="secondary">
                  Automatically manages aria-selected and panel aria-labelledby links.
                </Text>
              </TabsContent>
            </Tabs>
          }
          tsCode={`import { Tabs, TabsList, TabsTrigger, TabsContent } from '@tessera-ui/components';\n\n<Tabs defaultValue="overview">\n  <TabsList variant="underline"><TabsTrigger value="overview">Overview</TabsTrigger></TabsList>\n  <TabsContent value="overview">...</TabsContent>\n</Tabs>`}
        />
      )}

      {matchesFilter(filterQuery, 'Breadcrumb', 'hierarchy separator ellipsis link') && (
        <ComponentDocCard
          id="breadcrumb"
          name="Breadcrumb"
          category="Navigation"
          description="Hierarchical trail supporting custom separators, ellipsis overflow, and Slot link composition."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#home" onClick={(e) => e.preventDefault()}>
                    Workspace
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Components</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          }
          variantsView={
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#root" onClick={(e) => e.preventDefault()}>
                    Tessera
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbEllipsis />
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage>Pagination</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          }
          interactiveView={
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#docs" onClick={(e) => e.preventDefault()}>
                    Design System
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#nav" onClick={(e) => e.preventDefault()}>
                    Navigation
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          }
          tsCode={`import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Pagination', 'pages ellipsis compact minimal outline') && (
        <ComponentDocCard
          id="pagination"
          name="Pagination"
          category="Navigation"
          description="Windowed pagination with automatic ellipsis collapse and outline, minimal, and compact modes."
          surfaceVariant={surfaceVariant}
          defaultView={<Pagination page={2} totalPages={8} onPageChange={() => {}} />}
          variantsView={
            <Stack gap="md">
              <Pagination page={3} totalPages={10} variant="minimal" onPageChange={() => {}} />
              <Pagination page={3} totalPages={10} variant="compact" onPageChange={() => {}} />
            </Stack>
          }
          interactiveView={
            <Stack gap="sm">
              <Pagination page={page} totalPages={14} showFirstLast onPageChange={setPage} />
              <Text role="caption">Viewing page {page} of 14</Text>
            </Stack>
          }
          tsCode={`import { Pagination } from '@tessera-ui/components';\n\n<Pagination page={page} totalPages={14} onPageChange={setPage} />`}
        />
      )}

      {matchesFilter(filterQuery, 'NavigationMenu', 'MorphingMenu MobileNav panels links') && (
        <ComponentDocCard
          id="navigation-menu"
          name="NavigationMenu"
          category="Navigation"
          description="Structured multi-panel NavigationMenu alongside sliding MorphingMenu and responsive MobileNav."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem value="foundations">
                  <NavigationMenuTrigger>Foundations</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <NavigationMenuLink href="#tokens" onClick={(e) => e.preventDefault()}>
                      OKLCH Color Tokens
                    </NavigationMenuLink>
                    <NavigationMenuLink href="#motion" onClick={(e) => e.preventDefault()}>
                      Signature Motion Presets
                    </NavigationMenuLink>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem value="guides">
                  <NavigationMenuLink href="#guides" onClick={(e) => e.preventDefault()}>
                    Guides
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          }
          interactiveView={
            <MorphingMenu
              activeId={morphId}
              onSelect={setMorphId}
              items={[
                {
                  id: 'overview',
                  label: 'Overview',
                  description: 'Shared token architecture across all 55 components.',
                },
                {
                  id: 'primitives',
                  label: 'Primitives',
                  description: 'Zero-dependency FocusScope and DismissableLayer.',
                },
                {
                  id: 'motion',
                  label: 'Motion',
                  description: 'Interruptible springs honoring reduced motion.',
                },
              ]}
            />
          }
          tsCode={`import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Sidebar', 'rail collapsed drawer navigation') && (
        <ComponentDocCard
          id="sidebar"
          name="Sidebar"
          category="Navigation"
          description="Collapsible application sidebar with rail mode, grouped sections, and automatic mobile drawer."
          motionPreset="drawerSlide"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Sidebar showMobileTrigger={false}>
              <SidebarHeader>
                <Text role="label" size="sm">
                  Workspace
                </Text>
                <SidebarToggle />
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Core</SidebarGroupLabel>
                  <SidebarItem active icon={<TesseraMarkIcon size={15} />}>
                    Components
                  </SidebarItem>
                  <SidebarItem icon={<SlidersIcon size={15} />}>Tokens</SidebarItem>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
          }
          interactiveView={
            <div className="flex items-start gap-4">
              <Sidebar
                collapsed={sidebarCollapsed}
                onCollapsedChange={setSidebarCollapsed}
                showMobileTrigger={false}
              >
                <SidebarHeader>
                  {!sidebarCollapsed && (
                    <Text role="label" size="sm">
                      Tessera
                    </Text>
                  )}
                  <SidebarToggle />
                </SidebarHeader>
                <SidebarContent>
                  <SidebarGroup>
                    <SidebarGroupLabel>Modules</SidebarGroupLabel>
                    <SidebarItem
                      active={sidebarActive === 'tokens'}
                      icon={<SlidersIcon size={15} />}
                      onClick={() => setSidebarActive('tokens')}
                    >
                      Tokens
                    </SidebarItem>
                    <SidebarItem
                      active={sidebarActive === 'motion'}
                      icon={<SparkIcon size={15} />}
                      onClick={() => setSidebarActive('motion')}
                    >
                      Motion
                    </SidebarItem>
                    <SidebarItem
                      active={sidebarActive === 'layout'}
                      icon={<PanelLeftIcon size={15} />}
                      onClick={() => setSidebarActive('layout')}
                    >
                      Layout
                    </SidebarItem>
                  </SidebarGroup>
                </SidebarContent>
                <SidebarFooter>
                  <Text role="caption">{sidebarCollapsed ? 'v1' : 'Core v0.1.0'}</Text>
                </SidebarFooter>
              </Sidebar>
              <Text role="caption">
                Click the panel toggle button to collapse into icon rail mode.
              </Text>
            </div>
          }
          tsCode={`import { Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarItem, SidebarToggle } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Navbar', 'header sticky glass responsive mobile drawer') && (
        <ComponentDocCard
          id="navbar"
          name="Navbar"
          category="Navigation"
          description="Responsive 3-zone header bar with bordered, glass, and elevated treatments plus mobile drawer trigger."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Navbar sticky={false}>
              <NavbarBrand>
                <TesseraMarkIcon size={18} />
                <span>Acme Cloud</span>
              </NavbarBrand>
              <NavbarLinks>
                <NavbarLink href="#overview" active onClick={(e) => e.preventDefault()}>
                  Overview
                </NavbarLink>
                <NavbarLink href="#deployments" onClick={(e) => e.preventDefault()}>
                  Deployments
                </NavbarLink>
              </NavbarLinks>
              <NavbarActions>
                <Button size="sm" variant="solid">
                  New App
                </Button>
              </NavbarActions>
            </Navbar>
          }
          interactiveView={
            <Navbar
              sticky={false}
              variant="glass"
              mobileDrawerContent={
                <Stack gap="sm" className="mt-4">
                  <NavbarLink href="#a" active onClick={(e) => e.preventDefault()}>
                    Overview
                  </NavbarLink>
                  <NavbarLink href="#b" onClick={(e) => e.preventDefault()}>
                    Metrics
                  </NavbarLink>
                </Stack>
              }
            >
              <NavbarBrand>
                <TesseraMarkIcon size={18} />
                <span>Tessera Console</span>
              </NavbarBrand>
              <NavbarLinks>
                <NavbarLink href="#a" active onClick={(e) => e.preventDefault()}>
                  Overview
                </NavbarLink>
                <NavbarLink href="#b" onClick={(e) => e.preventDefault()}>
                  Metrics
                </NavbarLink>
              </NavbarLinks>
              <NavbarActions>
                <Button size="sm" variant="outline">
                  Docs
                </Button>
              </NavbarActions>
            </Navbar>
          }
          tsCode={`import { Navbar, NavbarBrand, NavbarLinks, NavbarLink, NavbarActions } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Menubar', 'desktop application menu arrows') && (
        <ComponentDocCard
          id="menubar"
          name="Menubar"
          category="Navigation"
          description="Application menu bar supporting ArrowLeft/ArrowRight trigger switching and nested shortcuts."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Menubar>
              <MenubarMenu value="file">
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => toast({ title: 'New file created' })}>
                    New Workspace <MenubarShortcut>⌘N</MenubarShortcut>
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onSelect={() => toast({ title: 'Exported tokens' })}>
                    Export CSS <MenubarShortcut>⌘E</MenubarShortcut>
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
              <MenubarMenu value="view">
                <MenubarTrigger>View</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => toast({ title: 'Zoom reset' })}>
                    Reset Zoom <MenubarShortcut>⌘0</MenubarShortcut>
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          }
          interactiveView={
            <Menubar>
              <MenubarMenu value="edit">
                <MenubarTrigger>Edit</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => toast({ title: 'Undo action' })}>
                    Undo <MenubarShortcut>⌘Z</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem onSelect={() => toast({ title: 'Redo action' })}>
                    Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut>
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
              <MenubarMenu value="help">
                <MenubarTrigger>Help</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => toast({ title: 'Docs opened' })}>
                    Keyboard Shortcuts <MenubarShortcut>?</MenubarShortcut>
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          }
          tsCode={`import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarShortcut } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'CommandPalette', 'command dialog search shortcut') && (
        <ComponentDocCard
          id="command-palette"
          name="CommandPalette"
          category="Navigation"
          description="Searchable command palette surface and modal CommandDialog bound to ⌘K / Ctrl+K."
          motionPreset="dialogContent"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Command onSelect={(v) => toast({ title: `Executed ${v}` })}>
              <CommandInput placeholder="Search commands..." />
              <CommandList>
                <CommandGroup heading="Suggestions">
                  <CommandItem value="theme">
                    Switch Theme <CommandShortcut>⌘T</CommandShortcut>
                  </CommandItem>
                  <CommandItem value="tokens">
                    Inspect Tokens <CommandShortcut>⌘I</CommandShortcut>
                  </CommandItem>
                </CommandGroup>
                <CommandEmpty />
              </CommandList>
            </Command>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  leadingIcon={<CommandIcon size={14} />}
                  onClick={() => setCmdOpen(true)}
                >
                  Open Command Dialog
                </Button>
                <Text role="caption">
                  Or press <Kbd>⌘K</Kbd> / <Kbd>Ctrl+K</Kbd>
                </Text>
              </div>
              <CommandDialog
                open={cmdOpen}
                onOpenChange={setCmdOpen}
                onSelect={(v) => toast({ tone: 'info', title: 'Command executed', description: v })}
              >
                <CommandInput placeholder="Jump to any component or action..." />
                <CommandList>
                  <CommandGroup heading="Actions">
                    <CommandItem value="new-component" keywords={['create', 'scaffold']}>
                      Scaffold New Component <CommandShortcut>⌘N</CommandShortcut>
                    </CommandItem>
                    <CommandItem value="run-audit" keywords={['a11y', 'contrast']}>
                      Run Contrast Audit <CommandShortcut>⌘A</CommandShortcut>
                    </CommandItem>
                  </CommandGroup>
                  <CommandEmpty />
                </CommandList>
              </CommandDialog>
            </Stack>
          }
          tsCode={`import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'DropdownMenu', 'checkbox radio shortcut portal') && (
        <ComponentDocCard
          id="dropdown-menu"
          name="DropdownMenu"
          category="Navigation"
          description="Floating action menu supporting checkbox items, radio groups, labels, separators, and shortcuts."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <DropdownMenu>
              <DropdownMenuTrigger className="ts-button ts-button--outline ts-button--sm">
                Quick Actions
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => toast({ title: 'Duplicated' })}>
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => toast({ title: 'Archived' })}>
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
          interactiveView={
            <DropdownMenu>
              <DropdownMenuTrigger className="ts-button ts-button--solid ts-button--sm">
                View Options
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Canvas</DropdownMenuLabel>
                <DropdownMenuCheckboxItem checked={showMinimap} onCheckedChange={setShowMinimap}>
                  Show Minimap <DropdownMenuShortcut>⌘M</DropdownMenuShortcut>
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Sort Order</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sortOrder} onValueChange={setSortOrder}>
                  <DropdownMenuRadioItem value="updated">Last Updated</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="name">Alphabetical</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          }
          tsCode={`import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'ContextMenu', 'right click shift f10 pointer menu') && (
        <ComponentDocCard
          id="context-menu"
          name="ContextMenu"
          category="Navigation"
          description="Right-click and Shift+F10 context menu anchored at cursor coordinates."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <ContextMenu>
              <ContextMenuTrigger className="rounded-[var(--ts-radius-control)] border border-dashed border-border-default p-6 text-center text-sm text-ink-secondary">
                Right-click or press Shift+F10 here
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuLabel>Layer</ContextMenuLabel>
                <ContextMenuItem onSelect={() => toast({ title: 'Copied token path' })}>
                  Copy Token Path <ContextMenuShortcut>⌘C</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem onSelect={() => toast({ tone: 'danger', title: 'Layer removed' })}>
                  Delete Layer <ContextMenuShortcut>⌫</ContextMenuShortcut>
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          }
          interactiveView={
            <ContextMenu>
              <ContextMenuTrigger className="rounded-[var(--ts-radius-control)] border border-dashed border-border-default p-6 text-center text-sm text-ink-secondary">
                Right-click (or focus + Shift+F10) on this inspection region
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onSelect={() => toast({ title: 'Inspecting element' })}>
                  Inspect Contrast <ContextMenuShortcut>I</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => toast({ title: 'Snapshot saved' })}>
                  Save Snapshot <ContextMenuShortcut>S</ContextMenuShortcut>
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          }
          tsCode={`import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@tessera-ui/components';`}
        />
      )}
    </div>
  );
}
