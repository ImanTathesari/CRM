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

const drawerWidths: Record<NonNullable<DrawerProps['width']>, string> = {
  sm: 'w-full max-w-[400px]',
  md: 'w-full max-w-[500px]',
  lg: 'w-full max-w-[620px]',
  xl: 'w-full max-w-[760px]',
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
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] transition-opacity data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogContent
          dir="rtl"
          className={cn(
            'fixed left-0 top-0 z-50 flex h-full flex-col border-r border-slate-200/80 bg-white shadow-2xl outline-none transition-transform duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
            drawerWidths[width],
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
            <div className="space-y-1">
              <DialogTitle className="text-base font-semibold tracking-tight text-slate-900">
                {title}
              </DialogTitle>
              {description && (
                <DialogDescription className="text-[13px] text-slate-500">
                  {description}
                </DialogDescription>
              )}
            </div>
            <DialogClose
              aria-label="بستن"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30"
            >
              <X className="h-4 w-4" />
            </DialogClose>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        </DialogContent>
      </DialogPrimitive.Portal>
    </Dialog>
  );
}

export { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose };
