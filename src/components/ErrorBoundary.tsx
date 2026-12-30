import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BaseAlert } from '@/components/ui/BaseAlert';
import { BaseButton } from '@/components/ui/BaseButton';
import { t } from '@/lib/i18n';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional custom fallback; receives a reset callback. */
  fallback?: (reset: () => void) => ReactNode;
  /** Optional hook for logging (for example Sentry). */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/** Catches render errors below it and shows a recoverable fallback. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.reset);
      return (
        <div className="p-6">
          <BaseAlert
            tone="danger"
            title={t('errors.title')}
            action={
              <BaseButton variant="outline" size="sm" onClick={this.reset}>
                {t('errors.retry')}
              </BaseButton>
            }
          >
            {t('errors.body')}
          </BaseAlert>
        </div>
      );
    }
    return this.props.children;
  }
}
