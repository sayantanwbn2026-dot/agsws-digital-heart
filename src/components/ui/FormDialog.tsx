import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import type { LucideIcon } from "lucide-react";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: LucideIcon;
  /** CSS colour of the icon tile. */
  accent?: string;
  children: ReactNode;
}

/** A form in a dialog: keeps focus inside, closes on Escape, and scrolls on small screens. */
const FormDialog = ({ open, onClose, title, icon: Icon, accent = "var(--teal)", children }: Props) => (
  <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/45 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <Dialog.Content
        aria-describedby={undefined}
        data-lenis-prevent
        className="fixed left-1/2 top-1/2 z-[91] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-[14px] bg-[var(--white)] p-6 shadow-2xl sm:p-8 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      >
        <div className="mb-6 flex items-center gap-3 pr-10">
          {Icon && (
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl" style={{ background: accent }}>
              <Icon size={18} className="text-white" aria-hidden="true" />
            </span>
          )}
          <Dialog.Title className="text-[20px] font-[700] leading-tight text-[var(--dark)] before:hidden">{title}</Dialog.Title>
        </div>
        {children}
        <Dialog.Close
          aria-label="Close"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-[var(--mid)] hover:bg-[var(--bg)]"
        >
          <X size={18} />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

export default FormDialog;
