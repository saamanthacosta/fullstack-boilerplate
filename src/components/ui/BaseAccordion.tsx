import * as Accordion from '@radix-ui/react-accordion';
import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';

export type BaseAccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface BaseAccordionItem {
  id: string;
  /** Caller-localized trigger content. */
  trigger: ReactNode;
  /** Caller-localized panel content. */
  content: ReactNode;
  disabled?: boolean;
}

type BaseAccordionCommonProps = {
  items: readonly BaseAccordionItem[];
  /** Heading element wrapping each trigger; defaults to h3. */
  headingLevel?: BaseAccordionHeadingLevel;
  className?: string;
};

type BaseAccordionSingleProps = BaseAccordionCommonProps & {
  type: 'single';
  collapsible?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

type BaseAccordionMultipleProps = BaseAccordionCommonProps & {
  type: 'multiple';
  collapsible?: never;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type BaseAccordionProps = BaseAccordionSingleProps | BaseAccordionMultipleProps;

const TRIGGER_CLASSES = [
  'group flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-foreground',
  'transition-colors hover:bg-surface-muted motion-reduce:transition-none',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
  'disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent',
].join(' ');

const HEADING_TAGS: Record<BaseAccordionHeadingLevel, 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
};

/**
 * Accessible accordion backed by Radix Accordion.
 *
 * Supports single (optionally collapsible) and multiple modes with controlled
 * or uncontrolled values. Triggers are real buttons inside configurable
 * semantic headings with aria-expanded/aria-controls and Arrow/Home/End
 * keyboard behavior. The decorative chevron rotates on open and animates only
 * when reduced motion is not requested.
 */
export const BaseAccordion = forwardRef<HTMLDivElement, BaseAccordionProps>(
  function BaseAccordion(props, ref) {
    const { items, headingLevel = 3, className } = props;
    const baseId = useId();
    const HeadingTag = HEADING_TAGS[headingLevel];
    const rootClasses = cn(
      'w-full min-w-0 overflow-hidden rounded-xl border border-border bg-surface text-foreground',
      className,
    );

    const renderedItems = items.map((item, index) => {
      const triggerId = `${baseId}-trigger-${index}`;
      const contentId = `${baseId}-content-${index}`;
      return (
        <Accordion.Item
          key={item.id}
          value={item.id}
          disabled={item.disabled}
          className="border-b border-border last:border-b-0"
        >
          <Accordion.Header asChild>
            <HeadingTag className="m-0">
              <Accordion.Trigger
                id={triggerId}
                aria-controls={contentId}
                className={TRIGGER_CLASSES}
              >
                <span className="min-w-0 flex-1 whitespace-normal break-words">{item.trigger}</span>
                <BaseIcon
                  name="ChevronDown"
                  size="sm"
                  className="shrink-0 transition-transform duration-200 motion-reduce:transition-none group-data-[state=open]:rotate-180"
                />
              </Accordion.Trigger>
            </HeadingTag>
          </Accordion.Header>
          <Accordion.Content
            id={contentId}
            aria-labelledby={triggerId}
            className="overflow-hidden text-sm text-foreground"
          >
            <div className="whitespace-normal break-words px-4 pb-4 pt-0 leading-relaxed">
              {item.content}
            </div>
          </Accordion.Content>
        </Accordion.Item>
      );
    });

    if (props.type === 'single') {
      return (
        <Accordion.Root
          ref={ref}
          type="single"
          collapsible={props.collapsible ?? false}
          value={props.value}
          defaultValue={props.defaultValue}
          onValueChange={props.onValueChange}
          className={rootClasses}
        >
          {renderedItems}
        </Accordion.Root>
      );
    }

    return (
      <Accordion.Root
        ref={ref}
        type="multiple"
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={props.onValueChange}
        className={rootClasses}
      >
        {renderedItems}
      </Accordion.Root>
    );
  },
);
