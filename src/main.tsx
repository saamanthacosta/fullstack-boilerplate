import '@fontsource-variable/manrope';
import '@fontsource-variable/fraunces';
import './styles/theme.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { maybeEnableMocks } from './mocks/enable';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root was not found.');
}

void maybeEnableMocks();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
