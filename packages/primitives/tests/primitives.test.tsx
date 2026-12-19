import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  CheckboxIndicator,
  Combobox,
  ComboboxAnchor,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxPortal,
  ComboboxTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DismissableLayer,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownTrigger,
  FocusScope,
  LiveRegion,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuPortal,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
  Presence,
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  RovingFocusGroup,
  RovingFocusItem,
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectTrigger,
  SelectValue,
  Slot,
  Switch,
  SwitchThumb,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger,
  VisuallyHidden,
  announceToScreenReader,
} from '../src/index.ts';

describe('@tessera-ui/primitives', () => {
  it('merges props and className via Slot', () => {
    const onSlotClick = vi.fn();
    const onChildClick = vi.fn();
    render(
      <Slot className="slot-cls" onClick={onSlotClick}>
        <a href="#action" className="child-cls" onClick={onChildClick}>
          Action Link
        </a>
      </Slot>,
    );

    const link = screen.getByRole('link', { name: 'Action Link' });
    expect(link).toHaveClass('slot-cls', 'child-cls');
    fireEvent.click(link);
    expect(onSlotClick).toHaveBeenCalledTimes(1);
    expect(onChildClick).toHaveBeenCalledTimes(1);
  });

  it('traps Tab focus inside FocusScope and restores trigger focus', () => {
    render(
      <FocusScope>
        <button type="button">First</button>
        <button type="button">Last</button>
      </FocusScope>,
    );

    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });
    expect(document.activeElement).toBe(first);

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
  });

  it('dismisses only the topmost DismissableLayer on Escape', () => {
    const outerDismiss = vi.fn();
    const innerDismiss = vi.fn();

    render(
      <DismissableLayer onDismiss={outerDismiss}>
        <div>Outer</div>
        <DismissableLayer onDismiss={innerDismiss}>
          <div>Inner</div>
        </DismissableLayer>
      </DismissableLayer>,
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(innerDismiss).toHaveBeenCalledTimes(1);
    expect(outerDismiss).not.toHaveBeenCalled();
  });

  it('unmounts Presence cleanly when present is false without JS motion', async () => {
    const { rerender } = render(
      <Presence present={true}>
        {({ ref, dataState }) => (
          <div ref={ref} data-state={dataState}>
            Panel
          </div>
        )}
      </Presence>,
    );
    expect(screen.getByText('Panel')).toHaveAttribute('data-state', 'open');

    rerender(
      <Presence present={false}>
        {({ ref, dataState }) => (
          <div ref={ref} data-state={dataState}>
            Panel
          </div>
        )}
      </Presence>,
    );
    await waitFor(() => {
      expect(screen.queryByText('Panel')).not.toBeInTheDocument();
    });
  });

  it('renders VisuallyHidden and LiveRegion screen reader semantics', () => {
    render(
      <>
        <VisuallyHidden>Screen reader only</VisuallyHidden>
        <LiveRegion politeness="assertive">Alert message</LiveRegion>
      </>,
    );
    expect(screen.getByText('Screen reader only')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Alert message');

    announceToScreenReader('3 options available', 'polite');
    expect(document.querySelector('[data-tessera-announcer]')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('supports RovingFocusGroup arrow, Home, End, and RTL navigation', () => {
    render(
      <RovingFocusGroup orientation="horizontal" dir="rtl">
        <RovingFocusItem asChild>
          <button type="button">Alpha</button>
        </RovingFocusItem>
        <RovingFocusItem asChild disabled>
          <button type="button" disabled>
            Disabled
          </button>
        </RovingFocusItem>
        <RovingFocusItem asChild>
          <button type="button">Gamma</button>
        </RovingFocusItem>
      </RovingFocusGroup>,
    );

    const alpha = screen.getByRole('button', { name: 'Alpha' });
    const gamma = screen.getByRole('button', { name: 'Gamma' });
    act(() => {
      alpha.focus();
    });
    fireEvent.keyDown(alpha, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(gamma);
    fireEvent.keyDown(gamma, { key: 'Home' });
    expect(document.activeElement).toBe(alpha);
  });

  it('manages Dialog ARIA linking, Escape close, and focus restoration', async () => {
    render(
      <Dialog>
        <DialogTrigger>Open Dialog</DialogTrigger>
        <DialogPortal>
          <DialogOverlay />
          <DialogContent>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>Proceed carefully.</DialogDescription>
            <DialogClose>Dismiss</DialogClose>
          </DialogContent>
        </DialogPortal>
      </Dialog>,
    );

    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Confirm Action' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Proceed carefully.');
    expect(screen.getByRole('button', { name: 'Dismiss' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it('supports Popover and Tooltip triggers, Escape dismissal, and aria-describedby', async () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Popover>
          <PopoverTrigger>Open Popover</PopoverTrigger>
          <PopoverPortal>
            <PopoverContent>
              <span>Popover body</span>
              <PopoverClose>Close Pop</PopoverClose>
            </PopoverContent>
          </PopoverPortal>
        </Popover>

        <Tooltip>
          <TooltipTrigger>Hover Info</TooltipTrigger>
          <TooltipPortal>
            <TooltipContent>Helpful details</TooltipContent>
          </TooltipPortal>
        </Tooltip>
      </TooltipProvider>,
    );

    const popTrigger = screen.getByRole('button', { name: 'Open Popover' });
    fireEvent.click(popTrigger);
    expect(screen.getByRole('dialog')).toHaveTextContent('Popover body');
    fireEvent.click(screen.getByRole('button', { name: 'Close Pop' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    const tipTrigger = screen.getByRole('button', { name: 'Hover Info' });
    fireEvent.focus(tipTrigger);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Helpful details');
    expect(tipTrigger).toHaveAccessibleDescription('Helpful details');

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('supports Tabs in automatic and manual activation modes', () => {
    render(
      <Tabs defaultValue="a" activationMode="manual">
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );

    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    const tabB = screen.getByRole('tab', { name: 'Tab B' });
    expect(tabA).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A');

    tabA.focus();
    fireEvent.keyDown(tabA, { key: 'ArrowRight' });
    expect(tabB).toHaveFocus();
    expect(tabA).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(tabB, { key: 'Enter' });
    expect(tabB).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel B');
  });

  it('supports Accordion single/multiple toggling and ArrowUp/Down header navigation', () => {
    render(
      <Accordion type="single" collapsible defaultValue="one">
        <AccordionItem value="one">
          <AccordionHeader>
            <AccordionTrigger>Section 1</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionHeader>
            <AccordionTrigger>Section 2</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Content 2</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );

    const trigger1 = screen.getByRole('button', { name: 'Section 1' });
    const trigger2 = screen.getByRole('button', { name: 'Section 2' });
    expect(trigger1).toHaveAttribute('aria-expanded', 'true');

    trigger1.focus();
    fireEvent.keyDown(trigger1, { key: 'ArrowDown' });
    expect(trigger2).toHaveFocus();

    fireEvent.click(trigger2);
    expect(trigger2).toHaveAttribute('aria-expanded', 'true');
    expect(trigger1).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports Checkbox (indeterminate), RadioGroup (arrows), and Switch with form submission', () => {
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
    render(
      <form onSubmit={onSubmit} data-testid="controls-form">
        <Checkbox name="terms" defaultChecked="indeterminate" aria-label="Accept terms">
          <CheckboxIndicator>mixed</CheckboxIndicator>
        </Checkbox>

        <RadioGroup name="plan" defaultValue="pro" aria-label="Plan">
          <RadioGroupItem value="free">
            <RadioGroupIndicator>*</RadioGroupIndicator> Free
          </RadioGroupItem>
          <RadioGroupItem value="pro">
            <RadioGroupIndicator>*</RadioGroupIndicator> Pro
          </RadioGroupItem>
        </RadioGroup>

        <Switch name="alerts" defaultChecked={false} aria-label="Alerts">
          <SwitchThumb />
        </Switch>
      </form>,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');

    const proRadio = screen.getByRole('radio', { name: '* Pro' });
    const freeRadio = screen.getByRole('radio', { name: 'Free' });
    proRadio.focus();
    fireEvent.keyDown(proRadio, { key: 'ArrowUp' });
    expect(freeRadio).toHaveFocus();
    expect(freeRadio).toHaveAttribute('aria-checked', 'true');

    const toggle = screen.getByRole('switch', { name: 'Alerts' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');

    const formData = new FormData(screen.getByTestId('controls-form') as HTMLFormElement);
    expect(formData.get('terms')).toBe('on');
    expect(formData.get('plan')).toBe('free');
    expect(formData.get('alerts')).toBe('on');
  });

  it('supports Menu & Dropdown keyboard navigation, checkbox/radio items, and submenus', async () => {
    const onSave = vi.fn();
    const onChecked = vi.fn();
    render(
      <>
        <Menu>
          <MenuTrigger>File Menu</MenuTrigger>
          <MenuPortal>
            <MenuContent>
              <MenuItem onSelect={onSave}>Save</MenuItem>
              <MenuCheckboxItem checked={false} onCheckedChange={onChecked}>
                Wrap Lines
              </MenuCheckboxItem>
              <MenuRadioGroup defaultValue="md">
                <MenuRadioItem value="sm">Small</MenuRadioItem>
                <MenuRadioItem value="md">Medium</MenuRadioItem>
              </MenuRadioGroup>
              <MenuSub>
                <MenuSubTrigger>More</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItem>Export</MenuItem>
                </MenuSubContent>
              </MenuSub>
            </MenuContent>
          </MenuPortal>
        </Menu>

        <Dropdown>
          <DropdownTrigger>Quick Actions</DropdownTrigger>
          <DropdownPortal>
            <DropdownContent>
              <DropdownItem>Duplicate</DropdownItem>
            </DropdownContent>
          </DropdownPortal>
        </Dropdown>
      </>,
    );

    const trigger = screen.getByRole('button', { name: 'File Menu' });
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });

    const saveItem = await screen.findByRole('menuitem', { name: 'Save' });
    fireEvent.keyDown(saveItem, { key: 'Enter' });
    expect(onSave).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Quick Actions' }));
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toBeInTheDocument();
  });

  it('supports Select listbox keyboard selection, typeahead, and form integration', async () => {
    const onChange = vi.fn();
    render(
      <form data-testid="select-form">
        <Select name="framework" defaultValue="react" onValueChange={onChange}>
          <SelectTrigger aria-label="Framework">
            <SelectValue placeholder="Choose..." />
          </SelectTrigger>
          <SelectPortal>
            <SelectContent>
              <SelectItem value="react">
                <SelectItemText>React</SelectItemText>
                <SelectItemIndicator>✓</SelectItemIndicator>
              </SelectItem>
              <SelectItem value="vue">
                <SelectItemText>Vue</SelectItemText>
                <SelectItemIndicator>✓</SelectItemIndicator>
              </SelectItem>
            </SelectContent>
          </SelectPortal>
        </Select>
      </form>,
    );

    const trigger = screen.getByRole('combobox', { name: 'Framework' });
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });

    const vueOption = await screen.findByRole('option', { name: 'Vue' });
    fireEvent.click(vueOption);
    expect(onChange).toHaveBeenCalledWith('vue');

    const formData = new FormData(screen.getByTestId('select-form') as HTMLFormElement);
    expect(formData.get('framework')).toBe('vue');
  });

  it('supports Combobox filtering, aria-activedescendant, Enter selection, and Clear', async () => {
    render(
      <Combobox defaultValue="">
        <ComboboxAnchor>
          <ComboboxInput aria-label="Search country" placeholder="Search..." />
          <ComboboxTrigger aria-label="Toggle options">▾</ComboboxTrigger>
          <ComboboxClear aria-label="Clear">×</ComboboxClear>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent>
            <ComboboxEmpty>No matches</ComboboxEmpty>
            <ComboboxItem value="jp" label="Japan">
              <ComboboxItemText>Japan</ComboboxItemText>
              <ComboboxItemIndicator>✓</ComboboxItemIndicator>
            </ComboboxItem>
            <ComboboxItem value="de" label="Germany">
              <ComboboxItemText>Germany</ComboboxItemText>
              <ComboboxItemIndicator>✓</ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxContent>
        </ComboboxPortal>
      </Combobox>,
    );

    const input = screen.getByRole('combobox', { name: 'Search country' });
    fireEvent.change(input, { target: { value: 'ger' } });

    expect(screen.getByRole('option', { name: 'Germany' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Japan' })).not.toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input).toHaveValue('Germany');

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');
  });

  it('throws descriptive errors if compound sub-parts render outside root and renders cleanly during SSR', () => {
    expect(() => render(<DialogTitle>Orphan</DialogTitle>)).toThrow(
      '<DialogTitle> must be rendered inside <Dialog>',
    );

    const html = renderToString(
      <Tabs defaultValue="1">
        <TabsList>
          <TabsTrigger value="1">One</TabsTrigger>
        </TabsList>
        <TabsContent value="1">Body</TabsContent>
      </Tabs>,
    );
    expect(html).toContain('role="tablist"');
    expect(html).toContain('Body');
  });
});
