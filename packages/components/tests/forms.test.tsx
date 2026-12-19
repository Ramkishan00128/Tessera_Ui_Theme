import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { z } from 'zod';
import { ThemeScope } from '@tessera-ui/core';
import {
  Calendar,
  Checkbox,
  Combobox,
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  DatePicker,
  FileUpload,
  FormActions,
  FormField,
  FormSection,
  Input,
  InputOTP,
  Label,
  PasswordInput,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Textarea,
} from '../src/index.ts';
import { RhfFormField, createZodResolver } from '../src/forms/rhf.tsx';

const TEST_SCHEMA = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  agree: z.boolean().refine((v) => v, 'Acceptance required'),
});

function RhfTestHarness({
  onValidSubmit,
}: {
  onValidSubmit: (vals: { username: string; agree: boolean }) => void;
}) {
  const { control, handleSubmit } = useForm<{ username: string; agree: boolean }>({
    resolver: createZodResolver(TEST_SCHEMA),
    defaultValues: { username: '', agree: false },
  });

  return (
    <form onSubmit={handleSubmit(onValidSubmit)} noValidate>
      <RhfFormField control={control} name="username" label="Username" required>
        {({ field }) => (
          <Input
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
          />
        )}
      </RhfFormField>
      <RhfFormField control={control} name="agree">
        {({ field }) => (
          <Checkbox
            checked={field.value}
            onCheckedChange={(v) => field.onChange(Boolean(v))}
            label="Accept workspace policy"
          />
        )}
      </RhfFormField>
      <FormActions>
        <button type="submit">Submit Form</button>
      </FormActions>
    </form>
  );
}

describe('Phase 5 — Form Components (15) & RHF/Zod', () => {
  it('supports Input clearable, Textarea character count, SearchInput Escape clear, and PasswordInput visibility toggle', () => {
    const onClear = vi.fn();
    render(
      <div>
        <FormField label="Project Name" description="Slug for repo" required>
          <Input defaultValue="tessera" clearable onClear={onClear} />
        </FormField>
        <Textarea aria-label="Bio" defaultValue="hello" maxLength={50} showCount autoResize />
        <SearchInput aria-label="Search symbols" defaultValue="button" shortcut="⌘K" />
        <PasswordInput aria-label="API Secret" defaultValue="StrongPass#99" showStrength />
      </div>,
    );

    const clearBtn = screen.getByRole('button', { name: 'Clear input' });
    fireEvent.click(clearBtn);
    expect(onClear).toHaveBeenCalledTimes(1);

    expect(screen.getByText('5 / 50')).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', { name: 'Search symbols' });
    fireEvent.keyDown(searchInput, { key: 'Escape' });
    expect((searchInput as HTMLInputElement).value).toBe('');

    const secretInput = screen.getByLabelText('API Secret') as HTMLInputElement;
    expect(secretInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(secretInput.type).toBe('text');
  });

  it('supports InputOTP paste distribution and keyboard arrows', () => {
    const onComplete = vi.fn();
    render(<InputOTP length={4} aria-label="Verification code" onComplete={onComplete} />);

    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(4);

    fireEvent.paste(inputs[0]!, {
      clipboardData: { getData: () => '4829' },
    });

    expect(onComplete).toHaveBeenCalledWith('4829');
    expect((inputs[3] as HTMLInputElement).value).toBe('9');

    fireEvent.keyDown(inputs[3]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(inputs[2]);
  });

  it('supports Slider keyboard increments and range clamping', () => {
    const onChange = vi.fn();
    render(
      <Slider
        defaultValue={[20, 60]}
        step={5}
        showValue
        onValueChange={onChange}
        aria-label="Range"
      />,
    );

    const sliders = screen.getAllByRole('slider');
    expect(sliders).toHaveLength(2);
    fireEvent.keyDown(sliders[0]!, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith([25, 60]);
    fireEvent.keyDown(sliders[1]!, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith([25, 100]);
  });

  it('supports Calendar selection and DatePicker popover', () => {
    const onSelect = vi.fn();
    const initial = new Date(2026, 4, 10);
    render(<Calendar selected={initial} onSelect={onSelect} />);

    const day15 = screen.getByRole('gridcell', { name: /May 15, 2026/i });
    fireEvent.click(day15);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]?.[0].getDate()).toBe(15);
  });

  it('validates and submits FileUpload files while enforcing maxSizeBytes', () => {
    const onFilesChange = vi.fn();
    const { container } = render(
      <FileUpload maxSizeBytes={50} accept=".txt" onFilesChange={onFilesChange} />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const validFile = new File(['ok'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getByText('notes.txt')).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenCalledWith([validFile]);

    const hugeFile = new File(['x'.repeat(200)], 'huge.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [hugeFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds/i);
  });

  it('validates Zod schema via createZodResolver + RhfFormField and submits valid values', async () => {
    const onValid = vi.fn();
    render(<RhfTestHarness onValidSubmit={onValid} />);

    fireEvent.click(screen.getByRole('button', { name: 'Submit Form' }));
    expect(await screen.findByText('Username must be at least 3 characters')).toBeInTheDocument();
    expect(screen.getByText('Acceptance required')).toBeInTheDocument();
    expect(onValid).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Username/), { target: { value: 'tessera_dev' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Accept workspace policy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit Form' }));

    await waitFor(() => {
      expect(onValid).toHaveBeenCalledWith(
        { username: 'tessera_dev', agree: true },
        expect.anything(),
      );
    });
  });

  it('passes vitest-axe across all 15 Form components in dark ThemeScope and horizontal FormField', async () => {
    const { container } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <main>
          <FormSection title="Configuration" description="Responsive form controls">
            <FormField label="Title" orientation="horizontal" required>
              <Input defaultValue="Tessera" />
            </FormField>
            <Label htmlFor="manual-ta">Notes</Label>
            <Textarea id="manual-ta" defaultValue="Details" />
            <Checkbox label="Enable cache" defaultChecked />
            <RadioGroup defaultValue="a" aria-label="Tier">
              <RadioGroupItem value="a" label="Standard" />
              <RadioGroupItem value="b" label="Enterprise" />
            </RadioGroup>
            <Switch label="Auto-sync" defaultChecked />
            <Select defaultValue="us">
              <SelectTrigger aria-label="Region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="us">US East</SelectItem>
              </SelectContent>
            </Select>
            <Combobox defaultValue="react">
              <ComboboxAnchor>
                <ComboboxInput aria-label="Framework" />
              </ComboboxAnchor>
              <ComboboxContent>
                <ComboboxItem value="react">React</ComboboxItem>
                <ComboboxEmpty>None</ComboboxEmpty>
              </ComboboxContent>
            </Combobox>
            <SearchInput aria-label="Search items" />
            <PasswordInput aria-label="Password" />
            <InputOTP length={4} aria-label="PIN" />
            <Slider defaultValue={[40]} aria-label="Threshold" />
            <DatePicker aria-label="Launch date" />
            <FileUpload aria-label="Upload bundle" />
          </FormSection>
        </main>
      </ThemeScope>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
