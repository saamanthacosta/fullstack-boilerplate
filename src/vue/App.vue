<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { cn } from '@/lib/cn';
import { t } from '@/lib/i18n';
import ErrorBoundary from './components/ErrorBoundary.vue';
import { BaseButton, BaseContainer } from './components/ui';
import ThemeProvider from './providers/ThemeProvider.vue';
import { useUiStore } from './stores/ui';

const route = useRoute();
const ui = useUiStore();

function linkClass(path: string): string {
  const active = route.path === path;
  return cn(
    'inline-flex min-h-9 items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    active ? 'bg-surface-muted text-foreground' : 'text-muted-foreground',
  );
}
</script>

<template>
  <ThemeProvider>
    <ErrorBoundary>
      <div class="min-h-screen bg-background text-foreground">
        <header class="border-b border-border bg-surface">
          <BaseContainer
            size="xl"
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
          >
            <RouterLink
              to="/"
              class="rounded-md font-display text-lg font-medium text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Frontend Boilerplate
            </RouterLink>
            <BaseButton
              variant="ghost"
              size="sm"
              class="md:hidden"
              :aria-expanded="ui.mobileNavOpen"
              aria-controls="vue-app-nav"
              @click="ui.toggleMobileNav()"
            >
              {{ t('nav.toggle') }}
            </BaseButton>
            <nav
              id="vue-app-nav"
              :aria-label="t('nav.label')"
              :class="[
                'w-full flex-col items-start gap-1 md:flex md:w-auto md:flex-row md:items-center',
                ui.mobileNavOpen ? 'flex' : 'hidden',
              ]"
            >
              <RouterLink to="/" :class="linkClass('/')" @click="ui.closeMobileNav()">
                {{ t('nav.home') }}
              </RouterLink>
              <RouterLink
                to="/projects"
                :class="linkClass('/projects')"
                @click="ui.closeMobileNav()"
              >
                {{ t('nav.projects') }}
              </RouterLink>
            </nav>
          </BaseContainer>
        </header>
        <main>
          <RouterView />
        </main>
      </div>
    </ErrorBoundary>
  </ThemeProvider>
</template>
