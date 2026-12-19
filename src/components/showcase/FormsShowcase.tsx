import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  Stack,
  Switch,
  Text,
  Textarea,
  useToast,
} from '@tessera-ui/components';
import { RhfFormField, createZodResolver } from '@tessera-ui/components/rhf';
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

const RHF_SCHEMA = z.object({
  fullName: z.string().min(2, 'Enter at least 2 characters'),
  email: z.string().email('Enter a valid work email'),
  role: z.string().min(1, 'Select a team role'),
  acceptTerms: z.boolean().refine((v) => v, 'You must accept the workspace terms'),
});

type RhfValues = z.infer<typeof RHF_SCHEMA>;

const FRAMEWORK_OPTIONS = ['React 19', 'Next.js 15', 'Vite 8', 'Remix', 'Astro', 'TanStack Start'];

export function FormsShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const { toast } = useToast();
  const [inputVal, setInputVal] = useState('tessera-production');
  const [notesVal, setNotesVal] = useState('Supports autoResize and tabular character counts.');
  const [checkState, setCheckState] = useState<boolean | 'indeterminate'>('indeterminate');
  const [plan, setPlan] = useState('pro');
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [region, setRegion] = useState('us-east');
  const [framework, setFramework] = useState('React 19');
  const [searchVal, setSearchVal] = useState('');
  const [passwordVal, setPasswordVal] = useState('Tessera#2026');
  const [otpVal, setOtpVal] = useState('429');
  const [sliderSingle, setSliderSingle] = useState<number[]>([45]);
  const [sliderRange, setSliderRange] = useState<number[]>([20, 75]);
  const [pickedDate, setPickedDate] = useState<Date | null>(() => new Date());
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<RhfValues>({
    resolver: createZodResolver(RHF_SCHEMA),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'engineer',
      acceptTerms: false,
    },
  });

  const onRhfSubmit = (values: RhfValues) => {
    toast({
      tone: 'success',
      title: 'Workspace Member Invited',
      description: `${values.fullName} (${values.email}) added as ${values.role}.`,
    });
  };

  return (
    <Stack gap="lg">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {matchesFilter(
          filterQuery,
          'Input',
          'text control addons clearable outline filled underline',
        ) && (
          <ComponentDocCard
            id="input"
            name="Input"
            category="Form"
            description="Single-line input supporting outline/filled/underline variants, leading/trailing addons, and clearable state."
            surfaceVariant={surfaceVariant}
            defaultView={<Input placeholder="Workspace slug" />}
            variantsView={
              <Stack gap="sm">
                <Input variant="outline" placeholder="Outline variant" />
                <Input variant="filled" placeholder="Filled variant" />
                <Input variant="underline" placeholder="Underline variant" />
                <Input invalid defaultValue="invalid@domain" aria-label="Invalid input demo" />
              </Stack>
            }
            interactiveView={
              <Input
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                leadingAddon="https://"
                trailingAddon=".tessera.dev"
                clearable
                onClear={() => setInputVal('')}
                aria-label="Workspace domain"
              />
            }
            tsCode={`import { Input } from '@tessera-ui/components';\n\n<Input leadingAddon="https://" trailingAddon=".tessera.dev" clearable />`}
          />
        )}

        {matchesFilter(filterQuery, 'Textarea', 'multiline autoResize character counter') && (
          <ComponentDocCard
            id="textarea"
            name="Textarea"
            category="Form"
            description="Multi-line text field with automatic height adjustment and tabular character counter."
            surfaceVariant={surfaceVariant}
            defaultView={<Textarea placeholder="Release summary..." />}
            variantsView={
              <Stack gap="sm">
                <Textarea variant="filled" placeholder="Filled textarea..." rows={2} />
                <Textarea invalid defaultValue="Exceeded limit" rows={2} />
              </Stack>
            }
            interactiveView={
              <Textarea
                value={notesVal}
                onChange={(e) => setNotesVal(e.target.value)}
                autoResize
                showCount
                maxLength={180}
                aria-label="Release notes"
              />
            }
            tsCode={`import { Textarea } from '@tessera-ui/components';\n\n<Textarea autoResize showCount maxLength={180} />`}
          />
        )}

        {matchesFilter(filterQuery, 'Label', 'required optional form label') && (
          <ComponentDocCard
            id="label"
            name="Label"
            category="Form"
            description="Accessible label with required indicator, optional badge text, and disabled state."
            surfaceVariant={surfaceVariant}
            defaultView={<Label htmlFor="demo-lbl-1">Project Name</Label>}
            variantsView={
              <Stack gap="sm">
                <Label required>API Key</Label>
                <Label optional>Webhook URL</Label>
                <Label disabled>Locked Field</Label>
              </Stack>
            }
            interactiveView={
              <Stack gap="xs">
                <Label htmlFor="demo-lbl-input" required>
                  Environment Slug
                </Label>
                <Input id="demo-lbl-input" defaultValue="staging-eu-1" />
              </Stack>
            }
            tsCode={`import { Label } from '@tessera-ui/components';\n\n<Label htmlFor="api-key" required>API Key</Label>`}
          />
        )}

        {matchesFilter(filterQuery, 'Checkbox', 'tri-state indeterminate card') && (
          <ComponentDocCard
            id="checkbox"
            name="Checkbox"
            category="Form"
            description="Accessible tri-state checkbox supporting checked, unchecked, mixed/indeterminate, and card presentation."
            surfaceVariant={surfaceVariant}
            defaultView={<Checkbox label="Enable audit trail" defaultChecked />}
            variantsView={
              <Stack gap="sm">
                <Checkbox size="sm" label="Small checkbox" defaultChecked />
                <Checkbox size="lg" label="Large checkbox" defaultChecked />
                <Checkbox
                  variant="card"
                  label="Zero-downtime rollouts"
                  description="Drain active connections before swapping container revisions."
                  defaultChecked
                />
              </Stack>
            }
            interactiveView={
              <Stack gap="sm">
                <Checkbox
                  checked={checkState}
                  onCheckedChange={setCheckState}
                  label={`Select all packages (${String(checkState)})`}
                  description="Click to cycle from indeterminate to checked/unchecked."
                />
              </Stack>
            }
            tsCode={`import { Checkbox } from '@tessera-ui/components';\n\n<Checkbox checked="indeterminate" onCheckedChange={setState} label="Select all" />`}
          />
        )}

        {matchesFilter(filterQuery, 'RadioGroup', 'choice segmented card roving focus') && (
          <ComponentDocCard
            id="radio-group"
            name="RadioGroup"
            category="Form"
            description="Roving-focus single selection group supporting default, card, and segmented layouts."
            surfaceVariant={surfaceVariant}
            defaultView={
              <RadioGroup defaultValue="monthly" aria-label="Billing cycle">
                <RadioGroupItem value="monthly" label="Monthly" />
                <RadioGroupItem value="annual" label="Annual" />
              </RadioGroup>
            }
            variantsView={
              <RadioGroup defaultValue="edge" variant="card" aria-label="Runtime target">
                <RadioGroupItem
                  value="edge"
                  label="Edge Runtime"
                  description="Sub-15ms global cold start."
                />
                <RadioGroupItem
                  value="node"
                  label="Node.js 22"
                  description="Full native addon compatibility."
                />
              </RadioGroup>
            }
            interactiveView={
              <Stack gap="sm">
                <RadioGroup
                  value={plan}
                  onValueChange={setPlan}
                  variant="segmented"
                  aria-label="Tier"
                >
                  <RadioGroupItem value="starter" label="Starter" />
                  <RadioGroupItem value="pro" label="Pro" />
                  <RadioGroupItem value="enterprise" label="Enterprise" />
                </RadioGroup>
                <Text role="caption">Selected tier: {plan}</Text>
              </Stack>
            }
            tsCode={`import { RadioGroup, RadioGroupItem } from '@tessera-ui/components';\n\n<RadioGroup value={plan} onValueChange={setPlan} variant="segmented">\n  <RadioGroupItem value="pro" label="Pro" />\n</RadioGroup>`}
          />
        )}

        {matchesFilter(filterQuery, 'Switch', 'toggle boolean control') && (
          <ComponentDocCard
            id="switch"
            name="Switch"
            category="Form"
            description="Immediate toggle control with accessible label/description pairing across sm/md/lg sizes."
            surfaceVariant={surfaceVariant}
            defaultView={<Switch label="Auto-sync tokens" defaultChecked />}
            variantsView={
              <Stack gap="sm">
                <Switch size="sm" label="Compact switch" defaultChecked />
                <Switch size="lg" label="Large switch" defaultChecked />
                <Switch size="md" label="Disabled" disabled />
              </Stack>
            }
            interactiveView={
              <Switch
                checked={notificationsOn}
                onCheckedChange={setNotificationsOn}
                label="Realtime build alerts"
                description={notificationsOn ? 'Receiving deployment webhooks' : 'Muted'}
              />
            }
            tsCode={`import { Switch } from '@tessera-ui/components';\n\n<Switch checked={enabled} onCheckedChange={setEnabled} label="Realtime alerts" />`}
          />
        )}

        {matchesFilter(filterQuery, 'Select', 'dropdown listbox portal typeahead') && (
          <ComponentDocCard
            id="select"
            name="Select"
            category="Form"
            description="Keyboard-accessible dropdown listbox with typeahead and Floating UI positioning."
            motionPreset="popoverOrigin"
            surfaceVariant={surfaceVariant}
            defaultView={
              <Select defaultValue="minimal">
                <SelectTrigger aria-label="Theme preset">
                  <SelectValue placeholder="Choose preset" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal">Minimal</SelectItem>
                  <SelectItem value="editorial">Editorial</SelectItem>
                  <SelectItem value="glass">Glass</SelectItem>
                </SelectContent>
              </Select>
            }
            variantsView={
              <Stack gap="sm">
                <Select defaultValue="sm">
                  <SelectTrigger size="sm" aria-label="Small select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sm">Compact control</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="err">
                  <SelectTrigger invalid aria-label="Invalid select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="err">Invalid state</SelectItem>
                  </SelectContent>
                </Select>
              </Stack>
            }
            interactiveView={
              <Stack gap="xs">
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger aria-label="Deployment region">
                    <SelectValue placeholder="Select cloud region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us-east">US East (N. Virginia)</SelectItem>
                    <SelectItem value="eu-west">EU West (Dublin)</SelectItem>
                    <SelectItem value="ap-northeast">Asia Pacific (Tokyo)</SelectItem>
                  </SelectContent>
                </Select>
                <Text role="caption">Active region: {region}</Text>
              </Stack>
            }
            tsCode={`import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@tessera-ui/components';\n\n<Select value={region} onValueChange={setRegion}>\n  <SelectTrigger><SelectValue /></SelectTrigger>\n  <SelectContent><SelectItem value="us-east">US East</SelectItem></SelectContent>\n</Select>`}
          />
        )}

        {matchesFilter(filterQuery, 'Combobox', 'autocomplete searchable filterable') && (
          <ComponentDocCard
            id="combobox"
            name="Combobox"
            category="Form"
            description="Searchable autocomplete combobox with instant client filtering, clear button, and empty state."
            motionPreset="popoverOrigin"
            surfaceVariant={surfaceVariant}
            defaultView={
              <Combobox defaultValue="React 19">
                <ComboboxAnchor>
                  <ComboboxInput placeholder="Search framework..." aria-label="Framework" />
                </ComboboxAnchor>
                <ComboboxContent>
                  {FRAMEWORK_OPTIONS.map((fw) => (
                    <ComboboxItem key={fw} value={fw}>
                      {fw}
                    </ComboboxItem>
                  ))}
                  <ComboboxEmpty>No framework found</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            }
            interactiveView={
              <Stack gap="xs">
                <Combobox value={framework} onValueChange={setFramework}>
                  <ComboboxAnchor>
                    <ComboboxInput
                      placeholder="Filter runtime..."
                      clearable
                      aria-label="Target runtime"
                    />
                  </ComboboxAnchor>
                  <ComboboxContent>
                    {FRAMEWORK_OPTIONS.map((fw) => (
                      <ComboboxItem key={fw} value={fw}>
                        {fw}
                      </ComboboxItem>
                    ))}
                    <ComboboxEmpty>No matching framework</ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
                <Text role="caption">Selected: {framework || 'None'}</Text>
              </Stack>
            }
            tsCode={`import { Combobox, ComboboxAnchor, ComboboxInput, ComboboxContent, ComboboxItem } from '@tessera-ui/components';\n\n<Combobox value={fw} onValueChange={setFw}>\n  <ComboboxAnchor><ComboboxInput placeholder="Search..." /></ComboboxAnchor>\n  <ComboboxContent><ComboboxItem value="React 19">React 19</ComboboxItem></ComboboxContent>\n</Combobox>`}
          />
        )}

        {matchesFilter(filterQuery, 'SearchInput', 'search escape clear shortcut loading') && (
          <ComponentDocCard
            id="search-input"
            name="SearchInput"
            category="Form"
            description="Search field supporting Escape-to-clear, shortcut badge hint, and async loading spinner."
            surfaceVariant={surfaceVariant}
            defaultView={<SearchInput placeholder="Search tokens..." aria-label="Search tokens" />}
            variantsView={
              <Stack gap="sm">
                <SearchInput shortcut="⌘K" placeholder="Jump to symbol..." aria-label="Jump" />
                <SearchInput loading placeholder="Querying index..." aria-label="Querying" />
              </Stack>
            }
            interactiveView={
              <Stack gap="xs">
                <SearchInput
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  onClear={() => setSearchVal('')}
                  shortcut="/"
                  placeholder="Type then press Esc to clear..."
                  aria-label="Interactive search"
                />
                <Text role="caption">Query: {searchVal || '(empty)'}</Text>
              </Stack>
            }
            tsCode={`import { SearchInput } from '@tessera-ui/components';\n\n<SearchInput shortcut="⌘K" loading={isFetching} />`}
          />
        )}

        {matchesFilter(filterQuery, 'PasswordInput', 'secret visibility toggle strength meter') && (
          <ComponentDocCard
            id="password-input"
            name="PasswordInput"
            category="Form"
            description="Secret input with reveal/hide toggle and live 4-segment password strength indicator."
            surfaceVariant={surfaceVariant}
            defaultView={<PasswordInput placeholder="Enter password" aria-label="Password" />}
            interactiveView={
              <PasswordInput
                value={passwordVal}
                onChange={(e) => setPasswordVal(e.target.value)}
                showStrength
                aria-label="Interactive password"
              />
            }
            tsCode={`import { PasswordInput } from '@tessera-ui/components';\n\n<PasswordInput showStrength value={password} onChange={...} />`}
          />
        )}

        {matchesFilter(filterQuery, 'InputOTP', 'verification code paste numeric slots') && (
          <ComponentDocCard
            id="input-otp"
            name="InputOTP"
            category="Form"
            description="Segmented one-time verification code input with paste distribution and arrow key focus movement."
            surfaceVariant={surfaceVariant}
            defaultView={<InputOTP length={4} defaultValue="12" aria-label="4-digit PIN" />}
            variantsView={
              <Stack gap="sm">
                <InputOTP length={6} size="sm" defaultValue="940" aria-label="Small OTP" />
                <InputOTP length={4} mask defaultValue="88" aria-label="Masked OTP" />
              </Stack>
            }
            interactiveView={
              <Stack gap="xs">
                <InputOTP
                  length={6}
                  value={otpVal}
                  onValueChange={setOtpVal}
                  onComplete={(code) =>
                    toast({
                      tone: 'info',
                      title: 'OTP Verified',
                      description: `Code ${code} entered.`,
                    })
                  }
                  aria-label="2FA code"
                />
                <Text role="caption">Value: {otpVal || 'empty'}</Text>
              </Stack>
            }
            tsCode={`import { InputOTP } from '@tessera-ui/components';\n\n<InputOTP length={6} onComplete={(code) => verify(code)} />`}
          />
        )}

        {matchesFilter(filterQuery, 'Slider', 'range thumb marks pointer keyboard') && (
          <ComponentDocCard
            id="slider"
            name="Slider"
            category="Form"
            description="Single and dual-thumb range slider with step marks, pointer drag, and keyboard stepping."
            surfaceVariant={surfaceVariant}
            defaultView={<Slider defaultValue={[50]} aria-label="Volume" />}
            variantsView={
              <Slider
                defaultValue={[60]}
                marks={[
                  { value: 0, label: '0%' },
                  { value: 50, label: '50%' },
                  { value: 100, label: '100%' },
                ]}
                showValue
                aria-label="Marked slider"
              />
            }
            interactiveView={
              <Stack gap="md">
                <Slider
                  value={sliderSingle}
                  onValueChange={setSliderSingle}
                  showValue
                  aria-label="Concurrency"
                />
                <Slider
                  value={sliderRange}
                  onValueChange={setSliderRange}
                  showValue
                  aria-label="Latency window"
                />
              </Stack>
            }
            tsCode={`import { Slider } from '@tessera-ui/components';\n\n<Slider value={[20, 75]} onValueChange={setRange} showValue />`}
          />
        )}

        {matchesFilter(filterQuery, 'DatePicker', 'calendar intl popover minDate maxDate') && (
          <ComponentDocCard
            id="date-picker"
            name="DatePicker"
            category="Form"
            description="Intl-formatted Calendar grid and floating DatePicker with keyboard grid navigation."
            motionPreset="popoverOrigin"
            surfaceVariant={surfaceVariant}
            defaultView={<DatePicker placeholder="Choose launch date" />}
            variantsView={<Calendar selected={pickedDate} onSelect={(d) => setPickedDate(d)} />}
            interactiveView={
              <Stack gap="xs">
                <DatePicker value={pickedDate} onValueChange={setPickedDate} clearable />
                <Text role="caption">
                  Selected: {pickedDate ? pickedDate.toDateString() : 'None'}
                </Text>
              </Stack>
            }
            tsCode={`import { DatePicker, Calendar } from '@tessera-ui/components';\n\n<DatePicker value={date} onValueChange={setDate} clearable />`}
          />
        )}

        {matchesFilter(filterQuery, 'FormField', 'aria-describedby error section actions') && (
          <ComponentDocCard
            id="form-field"
            name="FormField"
            category="Form"
            description="Automatic aria-describedby/aria-invalid field wrapper paired with FormSection and FormActions."
            surfaceVariant={surfaceVariant}
            defaultView={
              <FormField label="Cluster Name" description="Lowercase alphanumeric slug" required>
                <Input defaultValue="prod-west-2" />
              </FormField>
            }
            variantsView={
              <FormField label="Webhook Secret" error="Secret must be at least 32 characters">
                <Input defaultValue="short" />
              </FormField>
            }
            interactiveView={
              <FormField
                label="Horizontal Layout"
                orientation="horizontal"
                description="Adapts cleanly to stacked layout on small viewports."
              >
                <Input defaultValue="auto-responsive" />
              </FormField>
            }
            tsCode={`import { FormField, Input } from '@tessera-ui/components';\n\n<FormField label="Email" error={errors.email?.message} required>\n  <Input />\n</FormField>`}
          />
        )}

        {matchesFilter(
          filterQuery,
          'FileUpload',
          'dropzone drag drop validation accept maxSize',
        ) && (
          <ComponentDocCard
            id="file-upload"
            name="FileUpload"
            category="Form"
            description="Drag-and-drop file dropzone enforcing MIME accept filters, file count limits, and max size validation."
            surfaceVariant={surfaceVariant}
            defaultView={<FileUpload variant="compact" />}
            interactiveView={
              <FileUpload
                files={uploadedFiles}
                onFilesChange={setUploadedFiles}
                accept=".json,.css,.png,.svg"
                maxFiles={3}
                maxSizeBytes={2 * 1024 * 1024}
              />
            }
            tsCode={`import { FileUpload } from '@tessera-ui/components';\n\n<FileUpload accept=".json,.css" maxFiles={3} onFilesChange={setFiles} />`}
          />
        )}
      </div>

      {matchesFilter(filterQuery, 'React Hook Form Zod FormField', 'validation resolver') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>React Hook Form &amp; Zod Validation Adapter</CardTitle>
            <CardDescription>
              Live schema-validated form powered by{' '}
              <code className="ts-text--code">createZodResolver</code> and{' '}
              <code className="ts-text--code">RhfFormField</code> without extra resolver wrappers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onRhfSubmit)} noValidate>
              <FormSection
                title="Invite Workspace Member"
                description="Submit empty or invalid values to inspect accessible field-level error announcements."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RhfFormField control={control} name="fullName" label="Full Name" required>
                    {({ field }) => (
                      <Input
                        placeholder="Ada Lovelace"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    )}
                  </RhfFormField>

                  <RhfFormField control={control} name="email" label="Work Email" required>
                    {({ field }) => (
                      <Input
                        type="email"
                        placeholder="ada@tessera.dev"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    )}
                  </RhfFormField>
                </div>

                <RhfFormField control={control} name="role" label="Workspace Role" required>
                  {({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger aria-label="Workspace role">
                        <SelectValue placeholder="Choose role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="engineer">Design Engineer</SelectItem>
                        <SelectItem value="lead">Design Systems Lead</SelectItem>
                        <SelectItem value="viewer">Reviewer</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </RhfFormField>

                <RhfFormField control={control} name="acceptTerms">
                  {({ field }) => (
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(next) => field.onChange(Boolean(next))}
                      label="I confirm this invitation complies with workspace security policy"
                    />
                  )}
                </RhfFormField>

                <FormActions>
                  <Button type="button" variant="outline" onClick={() => reset()}>
                    Reset
                  </Button>
                  <Button type="submit" variant="solid" loading={isSubmitting}>
                    Send Invitation
                  </Button>
                </FormActions>
              </FormSection>
            </form>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
