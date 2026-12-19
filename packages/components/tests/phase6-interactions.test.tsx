import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import {
  AdvancedCombobox,
  CommandCenter,
  CommandCenterDialog,
  ComparisonSlider,
  DndProvider,
  Draggable,
  Droppable,
  FileManager,
  KanbanBoard,
  MultiSelect,
  NestedNavigation,
  SortableList,
  SplitView,
  Timeline,
  TimelineContent,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  Wizard,
  WizardContent,
  WizardFooter,
  WizardStep,
  WizardStepper,
} from '../src/interactions/index.ts';

describe('Phase 6 — Advanced Interaction Components', () => {
  it('supports SortableList keyboard reordering and DndProvider drag-drop', () => {
    const onReorder = vi.fn();
    const onDragEnd = vi.fn();

    render(
      <div>
        <SortableList
          items={[
            { id: 'a', label: 'Alpha' },
            { id: 'b', label: 'Beta' },
          ]}
          onReorder={onReorder}
          renderItem={(item) => <span>{item.label}</span>}
        />

        <DndProvider onDragEnd={onDragEnd}>
          <Draggable id="card-1" containerId="col-a">
            Drag me
          </Draggable>
          <Droppable id="col-b">Drop zone</Droppable>
        </DndProvider>
      </div>,
    );

    const handles = screen.getAllByRole('button', { name: /Reorder item/i });
    fireEvent.keyDown(handles[0]!, { key: ' ' });
    expect(handles[0]).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(handles[0]!, { key: 'ArrowDown' });
    expect(onReorder).toHaveBeenCalledWith([
      { id: 'b', label: 'Beta' },
      { id: 'a', label: 'Alpha' },
    ]);

    const draggable = screen.getByText('Drag me').closest('[draggable="true"]')!;
    const droppable = screen.getByText('Drop zone');
    fireEvent.dragStart(draggable);
    fireEvent.dragOver(droppable);
    fireEvent.drop(droppable);
    expect(onDragEnd).toHaveBeenCalledWith(
      expect.objectContaining({ activeId: 'card-1', targetContainerId: 'col-b' }),
    );
  });

  it('supports KanbanBoard lane transfers and inline card creation', () => {
    const onColumnsChange = vi.fn();
    const onAddCard = vi.fn();

    render(
      <KanbanBoard
        columns={[
          { id: 'todo', title: 'Todo', wipLimit: 3, items: [{ id: 'c1', title: 'Write specs' }] },
          { id: 'done', title: 'Done', items: [] },
        ]}
        onColumnsChange={onColumnsChange}
        onAddCard={onAddCard}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Move Write specs forward to Done' }));
    expect(onColumnsChange).toHaveBeenCalledWith([
      { id: 'todo', title: 'Todo', wipLimit: 3, items: [] },
      { id: 'done', title: 'Done', items: [{ id: 'c1', title: 'Write specs' }] },
    ]);

    fireEvent.click(screen.getAllByRole('button', { name: /Add item/i })[0]!);
    fireEvent.change(screen.getByRole('textbox', { name: 'New card title in Todo' }), {
      target: { value: 'Ship Phase 6' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAddCard).toHaveBeenCalledWith('todo', 'Ship Phase 6');
  });

  it('supports CommandCenter scopes, Backspace scope pop, and CommandCenterDialog', () => {
    const onSelect = vi.fn();
    const actions = [
      { id: 'a1', title: 'Deploy', scope: 'ops', preview: <div>Deploy details</div>, onSelect },
      { id: 'a2', title: 'Tokens', scope: 'docs', preview: <div>Tokens details</div> },
    ];
    const scopes = [
      { id: 'all', label: 'All' },
      { id: 'ops', label: 'Ops' },
      { id: 'docs', label: 'Docs' },
    ];

    render(
      <div>
        <CommandCenter actions={actions} scopes={scopes} />
        <CommandCenterDialog open onOpenChange={() => {}} actions={actions} scopes={scopes} />
      </div>,
    );

    const opsTabs = screen.getAllByRole('tab', { name: 'Ops' });
    fireEvent.click(opsTabs[0]!);
    expect(screen.getAllByRole('option', { name: /Deploy/ })[0]).toBeInTheDocument();

    const inputs = screen.getAllByRole('combobox');
    fireEvent.keyDown(inputs[0]!, { key: 'Backspace' });
    expect(screen.getAllByRole('tab', { name: 'All' })[0]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(inputs[0]!, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('supports Wizard linear validation, Timeline details, and FileManager navigation', async () => {
    const onComplete = vi.fn();
    const onCreateFolder = vi.fn();
    const onDelete = vi.fn();
    let allowNext = false;

    const { container, rerender } = render(
      <div>
        <Wizard
          steps={[
            { id: 's1', title: 'Account' },
            { id: 's2', title: 'Confirm' },
          ]}
          onValidateStep={() => allowNext}
          onComplete={onComplete}
        >
          <WizardStepper />
          <WizardContent>
            <WizardStep stepId="s1">Step 1 Body</WizardStep>
            <WizardStep stepId="s2">Step 2 Body</WizardStep>
          </WizardContent>
          <WizardFooter />
        </Wizard>

        <Timeline>
          <TimelineItem tone="success">
            <TimelineMarker />
            <TimelineTime>10:00</TimelineTime>
            <TimelineContent title="Deployed" details="Digest sha256:abc" />
          </TimelineItem>
        </Timeline>

        <FileManager
          entries={[
            { id: 'dir-1', name: 'specs', type: 'folder', parentId: null, updatedAt: '2026-12-15' },
            {
              id: 'file-1',
              name: 'readme.md',
              type: 'file',
              parentId: null,
              sizeBytes: 2048,
              updatedAt: '2026-12-15',
            },
            {
              id: 'file-2',
              name: 'arch.md',
              type: 'file',
              parentId: 'dir-1',
              sizeBytes: 1024,
              updatedAt: '2026-12-15',
            },
          ]}
          onCreateFolder={onCreateFolder}
          onDeleteEntries={onDelete}
        />
      </div>,
    );

    // Wizard blocks progression until valid
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() =>
      expect(container.querySelector('.ts-wizard-step-item--error')).toBeInTheDocument(),
    );
    expect(screen.getByText('Step 1 Body')).toBeInTheDocument();
    allowNext = true;
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(screen.getByText('Step 2 Body')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Complete' }));
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));

    // Timeline details expansion
    fireEvent.click(screen.getByRole('button', { name: /details/i }));
    expect(screen.getByText('Digest sha256:abc')).toBeInTheDocument();

    // FileManager folder creation & navigation
    fireEvent.click(screen.getByRole('button', { name: /New folder/i }));
    fireEvent.change(screen.getByRole('textbox', { name: 'New folder name' }), {
      target: { value: 'assets' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onCreateFolder).toHaveBeenCalledWith(null, 'assets');

    // Navigate into specs folder
    fireEvent.click(screen.getByRole('button', { name: 'specs' }));
    expect(screen.getByText('arch.md')).toBeInTheDocument();

    rerender(<div />);
  });

  it('supports MultiSelect, AdvancedCombobox (creatable/async), NestedNavigation, SplitView, ComparisonSlider, dark ThemeScope a11y, and SSR', async () => {
    const onMulti = vi.fn();
    const onCombo = vi.fn();
    const onRatio = vi.fn();
    const onSlider = vi.fn();

    const { container } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <div>
          <MultiSelect
            options={[
              { value: 'a', label: 'Alpha' },
              { value: 'b', label: 'Beta' },
            ]}
            defaultValue={['a']}
            onValueChange={onMulti}
          />
          <AdvancedCombobox
            options={[{ value: 'react', label: 'React' }]}
            creatable
            onValueChange={onCombo}
          />
          <SplitView
            primary={
              <NestedNavigation
                items={[
                  {
                    id: 'root',
                    label: 'Platform',
                    children: [{ id: 'leaf', label: 'Tokens' }],
                  },
                ]}
                activeId="leaf"
              />
            }
            secondary={
              <ComparisonSlider
                before={<div>Before</div>}
                after={<div>After</div>}
                onValueChange={onSlider}
              />
            }
            onRatioChange={onRatio}
          />
        </div>
      </ThemeScope>,
    );

    // NestedNavigation auto-expands ancestor of activeId="leaf"
    expect(screen.getByText('Tokens')).toBeInTheDocument();

    // MultiSelect toggle option
    fireEvent.click(screen.getByRole('combobox', { name: 'Select options...' }));
    fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
    expect(onMulti).toHaveBeenCalledWith(['a', 'b']);

    // AdvancedCombobox creatable
    const comboInput = screen.getByRole('combobox', { name: 'Search or create option...' });
    fireEvent.focus(comboInput);
    fireEvent.change(comboInput, { target: { value: 'Svelte' } });
    fireEvent.click(screen.getByRole('button', { name: /Create “Svelte”/ }));
    expect(onCombo).toHaveBeenCalledWith('svelte');

    // SplitView collapse + mobile pane tab switch
    fireEvent.click(screen.getByRole('button', { name: 'Collapse Index panel' }));
    expect(screen.getByRole('button', { name: 'Expand Index panel' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand Index panel' }));

    const splitter = screen.getByRole('separator', { name: 'Resize split panels' });
    fireEvent.keyDown(splitter, { key: 'ArrowRight' });
    expect(onRatio).toHaveBeenCalledWith(40);

    // ComparisonSlider keyboard control
    const slider = screen.getByRole('slider', { name: 'Comparison split position' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onSlider).toHaveBeenCalledWith(52);
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(onSlider).toHaveBeenCalledWith(0);
    fireEvent.keyDown(slider, { key: 'End' });
    expect(onSlider).toHaveBeenCalledWith(100);

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const ssrHtml = renderToString(
      <Timeline>
        <TimelineItem>
          <TimelineMarker />
          <TimelineTime>Now</TimelineTime>
          <TimelineContent title="SSR Timeline" />
        </TimelineItem>
      </Timeline>,
    );
    expect(ssrHtml).toContain('SSR Timeline');
  });
});
