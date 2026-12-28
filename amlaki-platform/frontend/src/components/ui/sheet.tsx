import type { ComponentProps } from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetTitle = SheetPrimitive.Title;
export const SheetClose = SheetPrimitive.Close;

export function SheetContent({
  className,
  children,
  ...props
}: ComponentProps<typeof SheetPrimitive.Content>) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-40 bg-zinc-950/40" />
      <SheetPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-[min(88vw,22rem)] overflow-y-auto border-l bg-background p-5 shadow-lg",
          className,
        )}
        {...props}
      >
        {children}
        <SheetClose
          aria-label="Close navigation"
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-md transition-colors hover:bg-muted"
        >
          <X size={20} />
        </SheetClose>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
