import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info';
}

const badgeVariants: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
  secondary: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/15',
  destructive: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  outline: 'bg-white text-slate-700 ring-1 ring-inset ring-slate-200',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap transition-colors',
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
