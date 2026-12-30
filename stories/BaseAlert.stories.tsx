import type { Meta, StoryObj } from '@storybook/react-vite';
import { BaseAlert } from '@/components/ui/BaseAlert';

const meta = {
  title: 'Base/BaseAlert',
  component: BaseAlert,
  args: {
    title: 'Heads up',
    children: 'Every palette passes the automated AA contrast check in both modes.',
    tone: 'info',
  },
  argTypes: {
    tone: { control: 'select', options: ['info', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof BaseAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Success: Story = {
  args: { tone: 'success', title: 'Project created', children: 'Aurora was saved successfully.' },
};

export const Danger: Story = {
  args: { tone: 'danger', title: 'Could not save', children: 'Check the form and try again.' },
};
