import type { ReactNode } from 'react';
import { BaseContainer, BaseTypography } from '@/components/ui';

export function ShowcaseSection({
  id,
  index,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 border-b border-border py-14 sm:py-16 lg:py-20"
    >
      <BaseContainer>
        <div className="mb-8 max-w-2xl sm:mb-10">
          <div className="flex items-center gap-2">
            <BaseTypography variant="eyebrow" className="text-primary">
              {index}
            </BaseTypography>
            <span aria-hidden="true" className="h-px w-6 bg-border" />
            <BaseTypography variant="eyebrow">{eyebrow}</BaseTypography>
          </div>
          <BaseTypography variant="title" level={2} id={`${id}-title`} className="mt-3">
            {title}
          </BaseTypography>
          <BaseTypography variant="lead" className="mt-3">
            {description}
          </BaseTypography>
        </div>
        {children}
      </BaseContainer>
    </section>
  );
}
