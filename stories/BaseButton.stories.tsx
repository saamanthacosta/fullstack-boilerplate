import type { Meta, StoryObj } from '@storybook/react-vite';
import { BaseButton } from '@/components/ui/BaseButton';

const meta = {
  title: 'Base/BaseButton',
  component: BaseButton,
  args: {
    children: 'Save changes',
    variant: 'primary',
    size: 'md',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'destructive'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof BaseButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Destructive: Story = { args: { variant: 'destructive', children: 'Delete project' } };

export const Loading: Story = { args: { loading: true } };
