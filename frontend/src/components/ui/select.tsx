import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;
const SelectTrigger = SelectPrimitive.Trigger;
const SelectContent = SelectPrimitive.Content;
const SelectLabel = SelectPrimitive.Label;
const SelectItem = SelectPrimitive.Item;
const SelectItemIndicator = SelectPrimitive.ItemIndicator;
const SelectSeparator = SelectPrimitive.Separator;
const SelectScrollUpButton = SelectPrimitive.ScrollUpButton;
const SelectScrollDownButton = SelectPrimitive.ScrollDownButton;

interface SelectProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root> {
  children?: React.ReactNode;
  className?: string;
}

const SelectForwardRef = React.forwardRef<HTMLDivElement, SelectProps>(
  ({ className, children, dir = 'rtl', ...props }, ref) => (
    <div ref={ref} className={cn('inline-flex w-full', className)}>
      <Select dir={dir} {...props}>
        {children}
      </Select>
    </div>
  ),
);
SelectForwardRef.displayName = SelectPrimitive.Root.displayName;

const SelectValueForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Value>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>(({ className, children, ...props }, ref) => (
  <SelectValue
    ref={ref}
    className={cn(
      'flex w-full items-center gap-2 overflow-hidden text-ellipsis text-right',
      className,
    )}
    {...props}
  >
    {children}
  </SelectValue>
));
SelectValueForwardRef.displayName = SelectPrimitive.Value.displayName;

const SelectTriggerForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectTrigger
    ref={ref}
    className={cn(
      'flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-150 placeholder:text-slate-400 hover:border-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50 data-[placeholder]:text-slate-400',
      className,
    )}
    {...props}
  >
    <span className="truncate">{children}</span>
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150" />
    </SelectPrimitive.Icon>
  </SelectTrigger>
));
SelectTriggerForwardRef.displayName = SelectPrimitive.Trigger.displayName;

function SelectPortal({ children }: { children: React.ReactNode }) {
  return <SelectPrimitive.Portal>{children}</SelectPrimitive.Portal>;
}

const SelectContentForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPortal>
    <SelectContent
      ref={ref}
      position={position}
      className={cn(
        'z-[60] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-slate-200/90 bg-white text-slate-900 shadow-lg shadow-slate-900/10 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
        position === 'popper' && 'translate-y-1',
        className,
      )}
      {...props}
    >
      <SelectScrollUpButton className="flex h-6 cursor-default items-center justify-center bg-white text-slate-400">
        <ChevronUp className="h-3.5 w-3.5" />
      </SelectScrollUpButton>
      <SelectPrimitive.Viewport className="p-1.5">
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton className="flex h-6 cursor-default items-center justify-center bg-white text-slate-400">
        <ChevronDown className="h-3.5 w-3.5" />
      </SelectScrollDownButton>
    </SelectContent>
  </SelectPortal>
));
SelectContentForwardRef.displayName = SelectPrimitive.Content.displayName;

const SelectItemForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectItem
    ref={ref}
    className={cn(
      'relative flex w-full cursor-pointer select-none items-center rounded-lg py-2 pr-3 pl-8 text-[13px] text-slate-700 outline-none transition-colors focus:bg-indigo-50/80 focus:text-indigo-700 data-[state=checked]:font-medium data-[state=checked]:text-indigo-700 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center text-indigo-600">
      <SelectItemIndicator>
        <Check className="h-3.5 w-3.5" />
      </SelectItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectItem>
));
SelectItemForwardRef.displayName = SelectPrimitive.Item.displayName;

const SelectSeparatorForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectSeparator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-slate-100', className)}
    {...props}
  />
));
SelectSeparatorForwardRef.displayName = SelectPrimitive.Separator.displayName;

const SelectLabelForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectLabel
    ref={ref}
    className={cn('px-3 py-1.5 text-[11px] font-semibold text-slate-400', className)}
    {...props}
  />
));
SelectLabelForwardRef.displayName = SelectPrimitive.Label.displayName;

export {
  SelectForwardRef as Select,
  SelectGroup,
  SelectValueForwardRef as SelectValue,
  SelectTriggerForwardRef as SelectTrigger,
  SelectContentForwardRef as SelectContent,
  SelectLabelForwardRef as SelectLabel,
  SelectItemForwardRef as SelectItem,
  SelectItemIndicator,
  SelectSeparatorForwardRef as SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
