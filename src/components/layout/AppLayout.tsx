import { NavLink, Outlet } from 'react-router-dom';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseContainer } from '@/components/ui/BaseContainer';
import { cn } from '@/lib/cn';
import { t } from '@/lib/i18n';
import { useUiStore } from '@/stores/uiStore';

const linkClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'inline-flex min-h-9 items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    isActive ? 'bg-surface-muted text-foreground' : 'text-muted-foreground',
  );

/** App shell header: router links plus a mobile nav toggle stored in Zustand. */
export function AppHeader() {
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const toggleMobileNav = useUiStore((state) => state.toggleMobileNav);
  const closeMobileNav = useUiStore((state) => state.closeMobileNav);

  return (
    <header className="border-b border-border bg-surface">
      <BaseContainer
        size="xl"
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
      >
        <NavLink
          to="/"
          end
          className="rounded-md font-display text-lg font-medium text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Frontend Boilerplate
        </NavLink>
        <BaseButton
          variant="ghost"
          size="sm"
          className="md:hidden"
          aria-expanded={mobileNavOpen}
          aria-controls="app-nav"
          onClick={toggleMobileNav}
        >
          {t('nav.toggle')}
        </BaseButton>
        <nav
          id="app-nav"
          aria-label={t('nav.label')}
          className={cn(
            'w-full flex-col items-start gap-1 md:flex md:w-auto md:flex-row md:items-center',
            mobileNavOpen ? 'flex' : 'hidden',
          )}
        >
          <NavLink to="/" end className={linkClass} onClick={closeMobileNav}>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/projects" className={linkClass} onClick={closeMobileNav}>
            {t('nav.projects')}
          </NavLink>
        </nav>
      </BaseContainer>
    </header>
  );
}

/** Router layout: header + routed page content. */
export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
