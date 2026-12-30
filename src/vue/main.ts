import '@fontsource-variable/manrope';
import '@fontsource-variable/fraunces';
import '../styles/theme.css';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { queryClientOptions } from '@/lib/queryClient';
import { maybeEnableMocks } from '@/mocks/enable';
import App from './App.vue';
import { router } from './router';

const rootElement = document.getElementById('app');
if (!rootElement) {
  throw new Error('Root element #app was not found.');
}

void maybeEnableMocks();

const queryClient = new QueryClient({ defaultOptions: queryClientOptions });

createApp(App)
  .use(createPinia())
  .use(router)
  .use(VueQueryPlugin, { queryClient })
  .mount(rootElement);
