import { describe, expect, it } from 'vitest';
import * as ui from '@/vue/components/ui';

const NAMES = [
  'BaseAccordion',
  'BaseAlert',
  'BaseBadge',
  'BaseButton',
  'BaseCard',
  'BaseCheckbox',
  'BaseContainer',
  'BaseDropdown',
  'BaseForm',
  'BaseIcon',
  'BaseImage',
  'BaseInput',
  'BaseLink',
  'BaseLoader',
  'BaseModal',
  'BaseRadioGroup',
  'BaseSelect',
  'BaseSeparator',
  'BaseSkeleton',
  'BaseSwitch',
  'BaseTable',
  'BaseTab',
  'BaseTextarea',
  'BaseTooltip',
  'BaseTypography',
] as const;

describe('Vue UI barrel', () => {
  it('exports every Base* component', () => {
    for (const name of NAMES) expect(ui[name], name).toBeTruthy();
  });
});
