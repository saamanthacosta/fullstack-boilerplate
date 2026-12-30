import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { enableAutoUnmount } from '@vue/test-utils';
import { toHaveNoViolations } from 'jest-axe';
import { afterEach, expect } from 'vitest';

expect.extend(toHaveNoViolations);
if (typeof window !== 'undefined') {
  enableAutoUnmount(afterEach);

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-palette');
    document.documentElement.style.colorScheme = '';
  });

  function createMatchMedia(query: string): MediaQueryList {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    };
  }

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => createMatchMedia(query),
  });

  class ResizeObserverMock implements ResizeObserver {
    observe() {
      return undefined;
    }
    unobserve() {
      return undefined;
    }
    disconnect() {
      return undefined;
    }
  }

  class IntersectionObserverMock implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin = '0px';
    readonly scrollMargin = '0px';
    readonly thresholds: ReadonlyArray<number> = [0];
    observe() {
      return undefined;
    }
    unobserve() {
      return undefined;
    }
    disconnect() {
      return undefined;
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: ResizeObserverMock,
  });

  Object.defineProperty(globalThis, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: IntersectionObserverMock,
  });

  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    writable: true,
    configurable: true,
    value: () => undefined,
  });

  Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', {
    writable: true,
    configurable: true,
    value: () => false,
  });

  Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', {
    writable: true,
    configurable: true,
    value: () => undefined,
  });

  Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', {
    writable: true,
    configurable: true,
    value: () => undefined,
  });

  Object.defineProperty(window, 'scrollTo', {
    writable: true,
    configurable: true,
    value: () => undefined,
  });
}
