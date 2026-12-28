import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode;
}

export function Table({ className, ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-right text-[13px]', className)} {...props} />
    </div>
  );
}

export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

export function TableHeader({ className, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn('border-b border-slate-200/80 bg-slate-50/75', className)}
      {...props}
    />
  );
}

export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

export function TableBody({ className, ...props }: TableBodyProps) {
  return (
    <tbody
      className={cn('divide-y divide-slate-100 bg-white', className)}
      {...props}
    />
  );
}

export interface TableFooterProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

export function TableFooter({ className, ...props }: TableFooterProps) {
  return (
    <tfoot
      className={cn('border-t border-slate-200/80 bg-slate-50/75 font-medium text-slate-600', className)}
      {...props}
    />
  );
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children?: React.ReactNode;
}

export function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        'transition-colors duration-100 hover:bg-slate-50/80 data-[state=selected]:bg-indigo-50/40',
        className,
      )}
      {...props}
    />
  );
}

export interface TableHeadProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
}

export function TableHead({ className, ...props }: TableHeadProps) {
  return (
    <th
      className={cn(
        'h-10 px-4 text-right align-middle text-[11px] font-semibold tracking-wide text-slate-500 whitespace-nowrap',
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
  colSpan?: number;
}

export function TableCell({ className, ...props }: TableCellProps) {
  return (
    <td
      className={cn('px-4 py-3.5 align-middle text-[13px] text-slate-700', className)}
      {...props}
    />
  );
}

export interface TableCaptionProps extends React.HTMLAttributes<HTMLTableCaptionElement> {
  children?: React.ReactNode;
}

export function TableCaption({ className, ...props }: TableCaptionProps) {
  return (
    <caption className={cn('mt-4 text-xs text-slate-500', className)} {...props} />
  );
}
