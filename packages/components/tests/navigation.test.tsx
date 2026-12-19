import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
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
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarToggle,
} from '../src/index.ts';

describe('Phase 5 — Navigation Components (10)', () => {
  it('renders Breadcrumb hierarchy and Pagination windowed page controls', () => {
    const onPageChange = vi.fn();
    render(
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Settings</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Pagination page={5} totalPages={12} showFirstLast onPageChange={onPageChange} />
      </div>,
    );

    expect(screen.getByText('Settings')).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(6);
    fireEvent.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('supports Sidebar collapse rail toggle and responsive Navbar mobile drawer', () => {
    render(
      <div>
        <Navbar
          sticky={false}
          mobileDrawerContent={
            <NavbarLink href="/mobile-docs" active>
              Mobile Docs
            </NavbarLink>
          }
        >
          <NavbarBrand>Tessera</NavbarBrand>
          <NavbarLinks>
            <NavbarLink href="/docs" active>
              Docs
            </NavbarLink>
          </NavbarLinks>
          <NavbarActions>
            <button type="button">Login</button>
          </NavbarActions>
        </Navbar>

        <Sidebar showMobileTrigger={false}>
          <SidebarHeader>
            <span>Nav</span>
            <SidebarToggle />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Core</SidebarGroupLabel>
              <SidebarItem active>Tokens</SidebarItem>
              <SidebarItem>Motion</SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </div>,
    );

    const toggleBtn = screen.getByRole('button', { name: 'Toggle sidebar' });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole('complementary')).toHaveAttribute('data-collapsed', 'true');

    const mobileBtn = screen.getByRole('button', { name: 'Open Menu' });
    fireEvent.click(mobileBtn);
    expect(screen.getByRole('link', { name: 'Mobile Docs' })).toBeInTheDocument();
  });

  it('supports Menubar keyboard switching, CommandPalette search filtering, and ContextMenu Shift+F10', () => {
    const onSelectCmd = vi.fn();
    const onCtxSelect = vi.fn();

    render(
      <div>
        <Menubar>
          <MenubarMenu value="file">
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                New <MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="edit">
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Copy</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <Command onSelect={onSelectCmd}>
          <CommandInput placeholder="Filter commands..." />
          <CommandList>
            <CommandGroup heading="General">
              <CommandItem value="theme" keywords={['dark', 'light']}>
                Switch Theme
              </CommandItem>
              <CommandItem value="tokens">Inspect Tokens</CommandItem>
            </CommandGroup>
            <CommandEmpty />
          </CommandList>
        </Command>

        <ContextMenu>
          <ContextMenuTrigger data-testid="ctx-target">Target Region</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onSelect={onCtxSelect}>Inspect Node</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );

    const fileTrigger = screen.getByRole('menuitem', { name: 'File' });
    fireEvent.click(fileTrigger);
    expect(screen.getByRole('menuitem', { name: /New/ })).toBeInTheDocument();
    fireEvent.keyDown(fileTrigger, { key: 'ArrowRight' });
    expect(screen.getByRole('menuitem', { name: 'Copy' })).toBeInTheDocument();

    const cmdInput = screen.getByRole('combobox');
    fireEvent.change(cmdInput, { target: { value: 'dark' } });
    expect(screen.getByRole('option', { name: 'Switch Theme' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Inspect Tokens' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'Switch Theme' }));
    expect(onSelectCmd).toHaveBeenCalledWith('theme');

    const ctxTarget = screen.getByTestId('ctx-target');
    fireEvent.keyDown(ctxTarget, { key: 'F10', shiftKey: true });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Inspect Node' }));
    expect(onCtxSelect).toHaveBeenCalledTimes(1);
  });

  it('supports DropdownMenu checkbox/radio items, NavigationMenu panels, and CommandDialog in dark mode with axe pass', async () => {
    const onCheck = vi.fn();
    const { container } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <main>
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem value="docs">
                <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="/docs">Guides</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Options</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuCheckboxItem checked onCheckedChange={onCheck}>
                Minimap
              </DropdownMenuCheckboxItem>
              <DropdownMenuRadioGroup value="a">
                <DropdownMenuRadioItem value="a">Grid</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="b">List</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <CommandDialog open={false} onOpenChange={() => {}}>
            <CommandInput placeholder="Search..." />
            <CommandList>
              <CommandItem value="home">Home</CommandItem>
            </CommandList>
          </CommandDialog>
        </main>
      </ThemeScope>,
    );

    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Minimap' }));
    expect(onCheck).toHaveBeenCalledWith(false);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
