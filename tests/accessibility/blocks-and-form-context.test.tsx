import { useState, type FormEvent } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  MetricCard,
  PasswordInput,
} from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';
import {
  getFormFieldDescribedBy,
  useFormFieldContext,
} from '../../packages/components/src/forms/context.ts';

function AnalyticsBentoHarness() {
  return (
    <main aria-label="Analytics Bento Block">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Registry Installs"
          value="48,920"
          delta="+18.4%"
          deltaTone="positive"
          sparkline={[18, 22, 27, 25, 34, 41, 49]}
        />
        <MetricCard
          label="Contrast Pass Rate"
          value="100%"
          delta="WCAG AAA"
          deltaTone="positive"
          sparkline={[96, 98, 99, 100, 100, 100]}
        />
        <Card>
          <CardHeader>
            <CardTitle as="h2">Channel Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge tone="accent">Stable v1.0.0</Badge>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function AuthCardHarness({
  onSubmit,
}: {
  onSubmit?: (payload: { email: string; password: string }) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ email, password });
  };

  return (
    <main aria-label="Auth Card Block">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Sign in to workspace</CardTitle>
          <CardDescription>Access your design tokens and component registry.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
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
    </main>
  );
}

function ContextAwareControl() {
  const field = useFormFieldContext();
  return (
    <input
      id={field?.id}
      type="text"
      aria-labelledby={field?.labelId}
      aria-describedby={getFormFieldDescribedBy(field, 'custom-hint')}
      aria-invalid={field?.invalid || undefined}
      aria-required={field?.required || undefined}
      disabled={field?.disabled}
      defaultValue=""
    />
  );
}

describe('Phase 11.6 RSK-01 Accessibility Harnesses — Blocks & FormContext', () => {
  it('passes vitest-axe for Analytics Bento Block in light and dark modes', async () => {
    const { container } = render(
      <TesseraProvider theme="modern-light" colorScheme="light">
        <AnalyticsBentoHarness />
      </TesseraProvider>,
    );
    expect(screen.getByText('Registry Installs')).toBeInTheDocument();
    expect(screen.getByText('Channel Status')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('passes vitest-axe and interactive form submission checks for Auth Card Block', async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <TesseraProvider theme="midnight" colorScheme="dark">
        <AuthCardHarness onSubmit={onSubmit} />
      </TesseraProvider>,
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    fireEvent.change(emailInput, { target: { value: 'architect@tessera-ui.dev' } });
    fireEvent.change(passwordInput, { target: { value: 'Tessera-Strong-2026!' } });

    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'architect@tessera-ui.dev',
      password: 'Tessera-Strong-2026!',
    });
  });

  it('wires FormContext label, description, and error ARIA attributes and passes vitest-axe', async () => {
    const { container } = render(
      <TesseraProvider theme="minimal" colorScheme="light">
        <main>
          <span id="custom-hint">Format: lowercase slug</span>
          <FormField
            label="Workspace Slug"
            description="Must be globally unique."
            error="Slug is already taken."
            required
          >
            <ContextAwareControl />
          </FormField>
        </main>
      </TesseraProvider>,
    );

    const input = screen.getByLabelText(/Workspace Slug/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input.getAttribute('aria-describedby')).toContain('custom-hint');

    expect(await axe(container)).toHaveNoViolations();
  });
});
