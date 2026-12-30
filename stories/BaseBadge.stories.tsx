import type { Meta, StoryObj } from '@storybook/react-vite';
import { BaseBadge } from '@/components/ui/BaseBadge';

const meta = {
  title: 'Base/BaseBadge',
  component: BaseBadge,
  args: { children: 'Active', tone: 'success' },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'],
    },
    size: { control: 'select', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof BaseBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};

export const Info: Story = { args: { tone: 'info', children: 'Planning' } };

export const Neutral: Story = { args: { tone: 'neutral', children: 'Archived' } };
