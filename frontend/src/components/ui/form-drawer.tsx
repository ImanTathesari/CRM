import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogContent = DialogPrimitive.Content;
const DialogTitle = DialogPrimitive.Title;
const DialogDescription = DialogPrimitive.Description;
const DialogClose = DialogPrimitive.Close;

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  width?: 'sm' | 'md' | 'lg' | 'xl';
}

const drawerWidths = {
  sm: 'w-[400px]',
  md: 'w-[520px]',
  lg: 'w-[640px]',
  xl: 'w-[800px]',
};

export function FormDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  width = 'md',
}: DrawerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'fixed right-0 top-0 h-full border-l bg-background p-6 shadow-2xl z-50',
          drawerWidths[width],
        )}
      >
        <div className="flex flex-col space-y-1.5">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex flex-col gap-4 py-4">{children}</div>
        <DialogClose className="absolute right-6 top-6 text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

export { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose };
