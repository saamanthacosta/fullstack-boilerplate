import { forwardRef, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BaseImageRatio = 'auto' | 'square' | 'video' | '4/3' | '3/4' | '21/9';
export type BaseImageRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type BaseImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'alt' | 'className' | 'src'
> & {
  src: string;
  /** Required. Use an empty string for purely decorative images. */
  alt: string;
  ratio?: BaseImageRatio;
  fit?: 'cover' | 'contain';
  rounded?: BaseImageRounded;
  wrapperClassName?: string;
  className?: string;
};

const RATIO_CLASSES: Record<BaseImageRatio, string> = {
  auto: '',
  square: 'aspect-square',
  video: 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/4': 'aspect-[3/4]',
  '21/9': 'aspect-[21/9]',
};

const ROUNDED_CLASSES: Record<BaseImageRounded, string> = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

/**
 * Responsive image primitive.
 *
 * Set `ratio` to reserve space and prevent layout shift; the image then fills
 * the frame with `object-cover` (or `object-contain`). The hairline outline is
 * pure black at 10% in light mode and pure white at 10% in dark mode via the
 * `--image-outline` token. Always pass `alt` (empty for decorative images);
 * set `loading="eager"` and `fetchPriority="high"` for above-the-fold heroes.
 */
export const BaseImage = forwardRef<HTMLImageElement, BaseImageProps>(function BaseImage(
  {
    src,
    alt,
    ratio = 'auto',
    fit = 'cover',
    rounded = 'none',
    wrapperClassName,
    className,
    loading = 'lazy',
    decoding = 'async',
    ...rest
  },
  ref,
) {
  const roundedClass = ROUNDED_CLASSES[rounded];
  const image = (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={cn(
        'shadow-[0_0_0_1px_var(--image-outline)]',
        ratio === 'auto'
          ? 'block h-auto w-full'
          : cn('block size-full', fit === 'cover' ? 'object-cover' : 'object-contain'),
        ratio === 'auto' ? roundedClass : undefined,
        className,
      )}
      {...rest}
    />
  );

  if (ratio === 'auto') return image;

  return (
    <div className={cn('overflow-hidden', RATIO_CLASSES[ratio], roundedClass, wrapperClassName)}>
      {image}
    </div>
  );
});
