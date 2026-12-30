import * as Dialog from '@radix-ui/react-dialog';
import { forwardRef, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseButton } from './BaseButton';
import { BaseLoader } from './BaseLoader';
import { BaseTypography } from './BaseTypography';

export type BaseModalSize = 'sm' | 'md' | 'lg';

type BaseModalLoadingProps =
  | { loading?: false; loadingLabel?: undefined }
  | {
      loading: true;
      /** Required caller-localized loading status announced via BaseLoader. */
      loadingLabel: string;
    };

export type BaseModalProps = BaseModalLoadingProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Required dialog title; always the accessible name. */
  title: string;
  /** Optional description wired to aria-describedby only when provided. */
  description?: string;
  /** Required accessible name for the close button (localize in the host app). */
  closeLabel: string;
  /** Optional extra header content rendered under the title/description. */
  header?: ReactNode;
  /** Optional footer; stays outside the scrolling body. */
  footer?: ReactNode;
  children?: ReactNode;
  /** Desktop dialog width (at lg+). Below lg the modal is a full-height drawer. */
  size?: BaseModalSize;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
};

const OVERLAY_CLASSES = 'modal-overlay fixed inset-0 z-40 bg-overlay';

const CONTENT_BASE_CLASSES = [
  'modal-content fixed z-50 flex flex-col border-border bg-surface text-foreground shadow-2xl outline-none',
  // Mobile + tablet: full-height right-side drawer.
  'inset-y-0 right-0 h-dvh w-full max-w-md border-l',
  // Desktop (lg+): centered, viewport-bounded dialog.
  'lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-auto lg:max-h-[calc(100dvh-2rem)] lg:w-[calc(100%-2rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-xl lg:border',
].join(' ');

const SIZE_CLASSES: Record<BaseModalSize, string> = {
  sm: 'lg:max-w-md',
  md: 'lg:max-w-xl',
  lg: 'lg:max-w-3xl',
};

/**
 * Accessible responsive modal backed by Radix Dialog.
 *
 * Below `lg` (mobile + tablet) it renders as a full-height right-side drawer;
 * at `lg` and up (desktop) it renders as a centered, viewport-bounded dialog.
 * Radix traps focus inside, Escape and overlay clicks close it (blocked while
 * `loading`), and focus returns to the opener on close. Title, description,
 * close button, header, and footer stay outside the scrolling body region;
 * closed state renders no portal DOM. No built-in copy is rendered — pass a
 * localized `title` and `closeLabel`.
 */
export const BaseModal = forwardRef<HTMLDivElement, BaseModalProps>(function BaseModal(
  {
    open,
    onOpenChange,
    title,
    description,
    closeLabel,
    header,
    footer,
    children,
    size = 'md',
    className,
    headerClassName,
    bodyClassName,
    footerClassName,
    loading = false,
    loadingLabel,
  },
  ref,
) {
  const openerRef = useRef<HTMLElement | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (loading && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange} modal>
      <Dialog.Portal>
        <Dialog.Overlay className={OVERLAY_CLASSES} />
        <Dialog.Content
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-busy={loading ? true : undefined}
          className={cn(CONTENT_BASE_CLASSES, SIZE_CLASSES[size], className)}
          onOpenAutoFocus={() => {
            openerRef.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            const opener = openerRef.current;
            openerRef.current = null;
            if (opener && opener.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
          onEscapeKeyDown={(event) => {
            if (loading) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (loading) event.preventDefault();
          }}
          onInteractOutside={(event) => {
            if (loading) event.preventDefault();
          }}
        >
          <div
            className={cn(
              'flex shrink-0 items-start justify-between gap-3 border-b border-border p-4 sm:p-5',
              headerClassName,
            )}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <Dialog.Title asChild>
                <BaseTypography
                  variant="heading"
                  level={2}
                  className="whitespace-normal break-words"
                >
                  {title}
                </BaseTypography>
              </Dialog.Title>
              {description ? (
                <Dialog.Description asChild>
                  <BaseTypography
                    variant="body"
                    className="whitespace-normal break-words text-muted-foreground"
                  >
                    {description}
                  </BaseTypography>
                </Dialog.Description>
              ) : null}
              {header}
            </div>
            <BaseButton
              icon="X"
              aria-label={closeLabel}
              variant="ghost"
              size="compact"
              loading={loading}
              onClick={() => handleOpenChange(false)}
              className="-mr-1 mt-0.5 shrink-0"
            />
          </div>

          <div className={cn('min-h-0 flex-1 overflow-y-auto p-4 sm:p-5', bodyClassName)}>
            {loading && loadingLabel ? (
              <BaseLoader label={loadingLabel} mode="block" className="mb-4" />
            ) : null}
            {children}
          </div>

          {footer !== undefined ? (
            <div
              className={cn(
                'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border p-4 sm:p-5',
                footerClassName,
              )}
            >
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
});
