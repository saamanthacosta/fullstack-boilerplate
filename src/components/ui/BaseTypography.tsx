import {
  forwardRef,
  type ElementType,
  type HTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cn } from '@/lib/cn';

export type BaseTypographyVariant =
  'display' | 'title' | 'heading' | 'lead' | 'body' | 'caption' | 'eyebrow' | 'label';

export type BaseTypographyHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const VARIANT_CLASSES: Record<BaseTypographyVariant, string> = {
  display:
    'font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl',
  title:
    'font-display text-2xl font-medium leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl',
  heading: 'font-display text-xl font-medium leading-snug text-foreground sm:text-2xl',
  lead: 'text-base leading-relaxed text-muted-foreground sm:text-lg',
  body: 'text-base leading-relaxed text-foreground',
  caption: 'text-xs leading-normal text-muted-foreground',
  eyebrow: 'text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground',
  label: 'text-sm font-medium text-foreground',
};

function omitProps<T extends object, K extends keyof T>(value: T, keys: readonly K[]): Omit<T, K> {
  const result = { ...value } as Record<string, unknown>;
  for (const key of keys) delete result[String(key)];
  return result as Omit<T, K>;
}

type TypographyCommonProps = {
  className?: string;
  children?: ReactNode;
};

export type BaseHeadingTypographyProps = TypographyCommonProps &
  Omit<HTMLAttributes<HTMLHeadingElement>, 'className' | 'children'> & {
    variant: 'display' | 'title' | 'heading';
    /** Selects the rendered `h1`–`h6` element. Keep one `h1` per page. */
    level: BaseTypographyHeadingLevel;
  };

export type BaseLeadTypographyProps = TypographyCommonProps &
  Omit<HTMLAttributes<HTMLParagraphElement>, 'className' | 'children'> & {
    variant: 'lead';
    as?: 'p' | 'div';
  };

export type BaseBodyTypographyProps = TypographyCommonProps &
  Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & {
    variant: 'body';
    as?: 'p' | 'div' | 'span';
  };

export type BaseCaptionTypographyProps = TypographyCommonProps &
  Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & {
    variant: 'caption';
    as?: 'p' | 'span';
  };

export type BaseEyebrowTypographyProps = TypographyCommonProps &
  Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & {
    variant: 'eyebrow';
    as?: 'p' | 'span';
  };

export type BaseLabelTypographyProps = TypographyCommonProps &
  Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children' | 'className' | 'htmlFor'> & {
    variant: 'label';
    /** Labels render a real `<label>` and must point at a form control. */
    htmlFor: string;
  };

export type BaseTypographyProps =
  | BaseHeadingTypographyProps
  | BaseLeadTypographyProps
  | BaseBodyTypographyProps
  | BaseCaptionTypographyProps
  | BaseEyebrowTypographyProps
  | BaseLabelTypographyProps;

function isLabel(props: BaseTypographyProps): props is BaseLabelTypographyProps {
  return props.variant === 'label';
}

function isHeading(props: BaseTypographyProps): props is BaseHeadingTypographyProps {
  return props.variant === 'display' || props.variant === 'title' || props.variant === 'heading';
}

/**
 * Semantic typography primitive.
 *
 * Heading variants require a `level` so visual size and document outline stay
 * independent. `label` renders a real `<label>` and requires `htmlFor`. Body
 * copy uses `text-wrap: pretty` and headings use `text-wrap: balance` globally.
 */
export const BaseTypography = forwardRef<HTMLElement, BaseTypographyProps>(
  function BaseTypography(props, ref) {
    const { variant, className, children } = props;
    const classes = cn(VARIANT_CLASSES[variant], className);

    if (isLabel(props)) {
      const rest = omitProps(props, ['variant', 'className', 'children', 'htmlFor'] as const);
      return (
        <label
          ref={ref as Ref<HTMLLabelElement>}
          htmlFor={props.htmlFor}
          className={classes}
          {...rest}
        >
          {children}
        </label>
      );
    }

    if (isHeading(props)) {
      const rest = omitProps(props, ['variant', 'className', 'children', 'level'] as const);
      const HeadingTag = `h${props.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return (
        <HeadingTag ref={ref as Ref<HTMLHeadingElement>} className={classes} {...rest}>
          {children}
        </HeadingTag>
      );
    }

    const rest = omitProps(props, ['variant', 'className', 'children', 'as'] as const);
    // Text variants default to a block paragraph; pass `as="span"` for inline use.
    const Tag = ((props as { as?: ElementType }).as ?? 'p') as ElementType;
    return (
      <Tag ref={ref} className={classes} {...rest}>
        {children}
      </Tag>
    );
  },
);
