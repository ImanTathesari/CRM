import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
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

const SelectForwardRef = React.forwardRef<
  HTMLDivElement,
  SelectProps
>(({ className, children, ...props }) => (
  <div className={cn('inline-flex w-full', className)}>
    <Select {...props}>{children}</Select>
  </div>
));
SelectForwardRef.displayName = SelectPrimitive.Root.displayName;

const SelectValueForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Value>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>(({ className, children, ...props }, ref) => (
  <SelectValue
    ref={ref}
    className={cn(
      'flex w-full items-center gap-2 overflow-hidden text-ellipsis text-left',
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
      'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&[data-state=open]:bg-accent]',
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon className="ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180">
      <ChevronDown />
    </SelectPrimitive.Icon>
  </SelectTrigger>
));
SelectTriggerForwardRef.displayName = SelectPrimitive.Trigger.displayName;

const SelectContentForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPortal>
    <SelectContent
      ref={ref}
      position={position}
      className={cn(
        'select-content z-50 min-w-[8rem] overflow-hidden rounded-md border border-input bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'data-[side=bottom]:pb-1 data-[side=left]:pr-1 data-[side=right]:pl-1 data-[side=top]:pt-1',
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollUpButton className="select-scroll-up cursor-default h-5 w-full items-center justify-center select-scroll-down-hidden">
        <SelectPrimitive.Icon className="h-4 w-4">
          <svg height="4" width="4"><path fillRule="evenodd" d="M5.47 2.47a.75.75 0 0 1 0 1.06l-2 2a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47V2.25a.75.75 0 0 1 1.5 0v2.12l1.47-1.47a.75.75 0 0 1 1.06 0" clipRule="evenodd" /></svg>
        </SelectPrimitive.Icon>
      </SelectScrollUpButton>
      <SelectScrollDownButton className="select-scroll-down cursor-default h-5 w-full items-center justify-center select-scroll-up-hidden">
        <SelectPrimitive.Icon className="h-4 w-4">
          <svg height="4" width="4"><path fillRule="evenodd" d="M11.53 7.47a.75.75 0 0 1 0-1.06l2-2a.75.75 0 0 1 1.06 0l2 2a.75.75 0 0 1-1.06 1.06l-1.47-1.47V7.25a.75.75 0 0 1 1.5 0v2.12l-1.47 1.47a.75.75 0 0 1-1.06 0" clipRule="evenodd" /></svg>
        </SelectPrimitive.Icon>
      </SelectScrollDownButton>
    </SelectContent>
  </SelectPortal>
));
SelectContentForwardRef.displayName = SelectPrimitive.Content.displayName;

function SelectPortal({ children }: { children: React.ReactNode }) {
  return <SelectPrimitive.Portal>{children}</SelectPrimitive.Portal>;
}

const SelectItemForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectItem
    ref={ref}
    className={cn(
      'relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectItemIndicator>
        <Check className="h-4 w-4" />
      </SelectItemIndicator>
    </span>
    <div className="flex-1 pl-7">{children}</div>
  </SelectItem>
));
SelectItemForwardRef.displayName = SelectPrimitive.Item.displayName;

const SelectSeparatorForwardRef = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectSeparator
    ref={ref}
    className={cn('-mx-1 h-px bg-border', className)}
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
    className={cn('px-2 py-1.5 text-sm font-semibold', className)}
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
