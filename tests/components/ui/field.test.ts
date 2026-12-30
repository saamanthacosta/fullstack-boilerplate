import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '@/test/axe';
import {
  FieldLabel,
  FieldMessages,
  buildDescribedBy,
  fieldStateClasses,
  useFieldIds,
} from '@/components/ui/field';

const h = createElement as (...args: any[]) => any;

function IdProbe({ provided }: { provided?: string }) {
  const ids = useFieldIds(provided, 'input');
  return h('output', { 'data-testid': 'ids' }, JSON.stringify(ids));
}

describe('field helpers', () => {
  it('builds describedby tokens from only provided entries', () => {
    const ids = { hintId: 'hint', errorId: 'error' };
    expect(buildDescribedBy(undefined, undefined, undefined, ids)).toBeUndefined();
    expect(buildDescribedBy('external', 'hint', 'error', ids)).toBe('external hint error');
    expect(buildDescribedBy(undefined, 'hint', undefined, ids)).toBe('hint');
    expect(buildDescribedBy(undefined, undefined, 'error', ids)).toBe('error');
  });

  it('returns selected state classes for each field state', () => {
    expect(fieldStateClasses({ disabled: true })).toContain('cursor-not-allowed');
    expect(fieldStateClasses({ readOnly: true })).toContain('cursor-default');
    expect(fieldStateClasses({ error: true })).toContain('border-destructive');
    expect(fieldStateClasses({})).toContain('border-input');
  });

  it('generates stable ids and honours provided control ids', () => {
    const { rerender } = render(h(IdProbe, { provided: 'custom' }));
    const ids = JSON.parse(screen.getByTestId('ids').textContent ?? '{}') as Record<string, string>;
    expect(ids.controlId).toBe('custom');
    expect(ids.hintId).toContain('-hint');

    rerender(h(IdProbe));
    const generated = JSON.parse(screen.getByTestId('ids').textContent ?? '{}') as Record<
      string,
      string
    >;
    expect(generated.controlId).toContain('-input');
  });

  it('renders FieldLabel with hidden and visible modes and null without a label', () => {
    const { rerender, container } = render(
      h(FieldLabel, { htmlFor: 'email', label: 'Email', hideLabel: true }),
    );
    const label = screen.getByText('Email');
    expect(label.className).toContain('sr-only');
    expect(label).toHaveAttribute('for', 'email');

    rerender(h(FieldLabel, { htmlFor: 'email', label: 'Email', id: 'lbl', className: 'extra' }));
    expect(screen.getByText('Email')).toHaveAttribute('id', 'lbl');
    rerender(h(FieldLabel, { htmlFor: 'email' }));
    expect(container).toBeEmptyDOMElement();
  });

  it('renders FieldMessages hint/error combinations and nothing when empty', async () => {
    const { rerender, container } = render(
      h(FieldMessages, { hintId: 'h', errorId: 'e', hint: 'Hint', error: 'Error' }),
    );
    expect(screen.getByText('Hint')).toHaveAttribute('id', 'h');
    expect(screen.getByText('Error')).toHaveAttribute('id', 'e');

    rerender(h(FieldMessages, { hintId: 'h', errorId: 'e', hint: 'Only hint' }));
    expect(screen.getByText('Only hint')).toBeInTheDocument();
    rerender(h(FieldMessages, { hintId: 'h', errorId: 'e', error: 'Only error' }));
    expect(screen.getByText('Only error')).toBeInTheDocument();
    rerender(h(FieldMessages, { hintId: 'h', errorId: 'e' }));
    expect(container).toBeEmptyDOMElement();
    const { container: axeContainer } = render(
      h('div', null, h(FieldLabel, { htmlFor: 'x', label: 'Field' }), h('input', { id: 'x' })),
    );
    await expectNoAxeViolations(axeContainer);
  });
});
