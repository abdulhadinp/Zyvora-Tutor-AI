import type { HTMLAttributes } from 'react';
import { cx } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger';

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700'
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cx('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold', variantStyles[variant], className)}
      {...props}
    />
  );
}