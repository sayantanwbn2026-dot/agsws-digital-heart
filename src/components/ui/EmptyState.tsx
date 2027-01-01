import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** What a list page shows while its CMS list is still empty. */
const EmptyState = ({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children?: ReactNode }) => (
  <div className="mx-auto max-w-[460px] px-4 py-14 text-center">
    <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--teal-light)]">
      <Icon size={24} className="text-[var(--teal)]" aria-hidden="true" />
    </span>
    <h2 className="text-[20px] font-[700] text-[var(--dark)]">{title}</h2>
    {text && <p className="mt-2 text-[14px] leading-[1.7] text-[var(--mid)]">{text}</p>}
    {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
  </div>
);

export default EmptyState;
