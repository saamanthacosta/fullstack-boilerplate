import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '@/test/axe';
import { buildDescribedBy, fieldStateClasses, useVueFieldIds } from '@/vue/components/ui/field';

describe('Vue field helpers', () => {
  it('builds describedby tokens and field state classes', () => {
    const ids = { hintId: 'hint', errorId: 'error' };
    expect(buildDescribedBy(undefined, undefined, undefined, ids)).toBeUndefined();
    expect(buildDescribedBy('external', 'hint', 'error', ids)).toBe('external hint error');
    expect(buildDescribedBy(undefined, 'hint', undefined, ids)).toBe('hint');
    expect(buildDescribedBy(undefined, undefined, 'error', ids)).toBe('error');
    expect(fieldStateClasses({ disabled: true })).toContain('cursor-not-allowed');
    expect(fieldStateClasses({ readOnly: true })).toContain('cursor-default');
    expect(fieldStateClasses({ error: true })).toContain('border-destructive');
    expect(fieldStateClasses({})).toContain('border-input');
  });

  it('generates ids when none are provided and honours explicit ids', async () => {
    const generated = defineComponent({
      setup() {
        const ids = useVueFieldIds(() => undefined, 'input');
        return () => h('output', JSON.stringify(ids));
      },
    });
    const provided = defineComponent({
      setup() {
        const ids = useVueFieldIds(() => 'custom', 'input');
        return () => h('output', JSON.stringify(ids));
      },
    });
    expect(mount(generated).text()).toContain('-input');
    const parsed = JSON.parse(mount(provided).text()) as { controlId: string; hintId: string };
    expect(parsed.controlId).toBe('custom');
    expect(parsed.hintId).toContain('-hint');
    const wrapper = mount({ render: () => h('label', { for: 'x' }, 'Field') });
    await expectNoAxeViolations(wrapper.element);
  });
});
