import '@fontsource-variable/manrope';
import '@fontsource-variable/fraunces';
import '../src/styles/theme.css';
import type { Preview } from '@storybook/react-vite';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
  },
};

export default preview;
