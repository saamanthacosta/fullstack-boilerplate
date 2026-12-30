import { describe, expect, it } from 'vitest';
import * as ui from '@/components/ui';

const COMPONENTS = [
  'BaseAccordion',
  'BaseAlert',
  'BaseBadge',
  'BaseButton',
  'BaseCard',
  'BaseCardBody',
  'BaseCardFooter',
  'BaseCardHeader',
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

describe('UI barrel', () => {
  it('exports every base component and icon registry type surface', () => {
    for (const name of COMPONENTS) {
      expect(ui[name], `${name} should be exported`).toBeTruthy();
    }
  });
});
