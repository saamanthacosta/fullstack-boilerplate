import { useEffect, useState } from 'react';
import {
  BaseButton,
  BaseCard,
  BaseCheckbox,
  BaseForm,
  BaseInput,
  BaseLink,
  BaseRadioGroup,
  BaseSelect,
  BaseSeparator,
  BaseSwitch,
  BaseTextarea,
  BaseTypography,
} from '@/components/ui';
import { ShowcaseSection } from './ShowcaseSection';

const FRAMEWORK_OPTIONS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'solid', label: 'Solid' },
];

function DemoForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [loading, setLoading] = useState(false);

  const nameError = attempted && !name.trim() ? 'Enter your name.' : undefined;
  const emailError = attempted
    ? !email.trim()
      ? 'Enter your email.'
      : !email.includes('@')
        ? 'Enter a valid email address.'
        : undefined
    : undefined;
  const errors = [
    ...(nameError ? [{ fieldId: 'demo-name', message: nameError }] : []),
    ...(emailError ? [{ fieldId: 'demo-email', message: emailError }] : []),
  ];

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setAttempted(false);
      setName('');
      setEmail('');
    }, 800);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <BaseForm
      errors={errors}
      errorSummaryTitle="Fix the following fields"
      submitLabel="Create account"
      loading={loading}
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (!name.trim() || !email.includes('@')) return;
        setLoading(true);
      }}
      actions={
        <BaseButton
          type="button"
          variant="ghost"
          disabled={loading}
          onClick={() => {
            setName('');
            setEmail('');
            setAttempted(false);
          }}
        >
          Reset
        </BaseButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <BaseInput
          id="demo-name"
          label="Full name"
          placeholder="Ada Lovelace"
          autoComplete="name"
          leadingIcon="Type"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={nameError}
          hint={nameError ? undefined : 'Use the name shown on your profile.'}
        />
        <BaseInput
          id="demo-email"
          type="email"
          label="Email address"
          placeholder="ada@example.com"
          autoComplete="email"
          leadingIcon="Mail"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
        />
      </div>
    </BaseForm>
  );
}

export function ControlsSection() {
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return;
    const timer = window.setTimeout(() => setSaving(false), 1100);
    return () => window.clearTimeout(timer);
  }, [saving]);

  return (
    <ShowcaseSection
      id="controls"
      index="02"
      eyebrow="Actions & inputs"
      title="Controls with complete states, not just happy paths"
      description="Buttons, links, and every form control share focus rings, loading behavior, error wiring, and coarse-pointer hit areas."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <BaseCard header={<BaseTypography variant="eyebrow">Buttons</BaseTypography>}>
          <div className="flex flex-wrap gap-2">
            <BaseButton>Primary</BaseButton>
            <BaseButton variant="secondary">Secondary</BaseButton>
            <BaseButton variant="outline">Outline</BaseButton>
            <BaseButton variant="ghost">Ghost</BaseButton>
            <BaseButton variant="destructive" leadingIcon="Trash2">
              Delete
            </BaseButton>
          </div>

          <BaseSeparator className="my-5" />

          <div className="flex flex-wrap items-center gap-2">
            <BaseButton size="sm" variant="outline">
              Small
            </BaseButton>
            <BaseButton size="md" variant="outline">
              Medium
            </BaseButton>
            <BaseButton size="lg" variant="outline">
              Large
            </BaseButton>
            <BaseButton leadingIcon="Check" loading={saving} onClick={() => setSaving(true)}>
              {saving ? 'Saving…' : 'Save changes'}
            </BaseButton>
            <BaseButton disabled>Disabled</BaseButton>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <BaseButton icon="Search" aria-label="Search projects" variant="outline" />
            <BaseButton icon="Plus" aria-label="Add project" variant="outline" size="touch" />
            <BaseButton icon="X" aria-label="Dismiss notification" variant="ghost" />
            <BaseTypography variant="caption">
              Icon-only buttons require an accessible name at compile time.
            </BaseTypography>
          </div>
        </BaseCard>

        <BaseCard header={<BaseTypography variant="eyebrow">Links</BaseTypography>}>
          <div className="space-y-5">
            <BaseTypography variant="body">
              Inline links like <BaseLink href="#foundations">the foundations section</BaseLink>{' '}
              keep the underline and inherit surrounding text flow.
            </BaseTypography>

            <div className="flex flex-wrap items-center gap-3">
              <BaseLink
                href="#surfaces"
                variant="standalone"
                leadingIcon="Layers"
                trailingIcon="ArrowRight"
              >
                Standalone link
              </BaseLink>
              <BaseLink
                href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
                newTab
                newTabLabel="(opens in a new tab)"
                trailingIcon="ArrowRight"
              >
                WCAG contrast guidance
              </BaseLink>
            </div>

            <div className="rounded-lg border border-dashed border-border p-3">
              <BaseLink href="#overlays" variant="block" trailingIcon="ArrowRight">
                Block link — fills the available width
              </BaseLink>
            </div>

            <BaseTypography variant="caption">
              New-tab links require <code className="font-mono">newTabLabel</code> and receive safe{' '}
              <code className="font-mono">rel</code> attributes automatically.
            </BaseTypography>
          </div>
        </BaseCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <BaseCard
          header={
            <div className="space-y-1">
              <BaseTypography variant="eyebrow">Form pattern</BaseTypography>
              <BaseTypography variant="caption">
                Submit empty to see the error summary, focus management, and field errors.
              </BaseTypography>
            </div>
          }
        >
          <DemoForm />
        </BaseCard>

        <div className="space-y-6">
          <BaseCard header={<BaseTypography variant="eyebrow">Selection controls</BaseTypography>}>
            <div className="space-y-5">
              <BaseSwitch
                label="Email notifications"
                description="Product updates and release notes."
                defaultChecked
              />
              <BaseSwitch label="Weekly digest" description="A short summary every Friday." />
              <BaseSeparator />
              <BaseCheckbox
                label="Remember this device"
                description="Skip the verification step for 30 days."
                defaultChecked
              />
              <BaseCheckbox label="Disabled option" disabled />
              <BaseSeparator />
              <BaseRadioGroup
                label="Workspace visibility"
                options={[
                  {
                    value: 'private',
                    label: 'Private',
                    description: 'Only invited members can access projects.',
                  },
                  {
                    value: 'team',
                    label: 'Team',
                    description: 'Everyone in your organization can join.',
                  },
                  {
                    value: 'public',
                    label: 'Public',
                    description: 'Anyone with the link can view.',
                    disabled: true,
                  },
                ]}
                defaultValue="team"
              />
            </div>
          </BaseCard>

          <BaseCard header={<BaseTypography variant="eyebrow">Select & textarea</BaseTypography>}>
            <div className="space-y-4">
              <BaseSelect
                label="Framework"
                placeholder="Choose a framework"
                options={FRAMEWORK_OPTIONS}
                defaultValue="react"
                hint="Used to tailor the generated project files."
              />
              <BaseTextarea
                label="Project notes"
                placeholder="What are you building?"
                rows={3}
                hint="Optional. You can edit this later."
              />
            </div>
          </BaseCard>
        </div>
      </div>
    </ShowcaseSection>
  );
}
