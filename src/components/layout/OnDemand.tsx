import { lazy, Suspense, useEffect, useState } from "react";
import { useDonateOverlay } from "@/contexts/DonateOverlayContext";
import { OPEN_COMMAND_PALETTE } from "@/lib/command-palette";

/**
 * The donate pop-up and the search palette are on every page but opened by few
 * visitors. Each one's code loads on first use (or once the page is idle), and
 * stays mounted after that so its closing animation still plays.
 */
const loadOverlay = () => import("@/components/ui/DonateChoiceOverlay");
const loadPalette = () => import("@/components/ui/CommandPalette");
const Overlay = lazy(loadOverlay);
const Palette = lazy(loadPalette);

/** Fetch the code quietly once the page has settled, so the first open is instant. */
function useWarm(load: () => Promise<unknown>) {
  useEffect(() => {
    const id = window.setTimeout(() => load().catch(() => {}), 3000);
    return () => window.clearTimeout(id);
  }, [load]);
}

export const DonateChoiceOverlay = () => {
  const { isOpen } = useDonateOverlay();
  const [needed, setNeeded] = useState(false);
  useWarm(loadOverlay);
  useEffect(() => { if (isOpen) setNeeded(true); }, [isOpen]);
  return needed ? <Suspense fallback={null}><Overlay /></Suspense> : null;
};

export const CommandPalette = () => {
  const [needed, setNeeded] = useState(false);
  useWarm(loadPalette);

  // Only the very first open is caught here; the palette listens for itself
  // from then on.
  useEffect(() => {
    if (needed) return;
    const open = () => setNeeded(true);
    const onKey = (e: KeyboardEvent) => {
      const combo = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
      const el = document.activeElement as HTMLElement | null;
      const typing = !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
      if (!combo && (e.key !== "/" || typing)) return;
      e.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_PALETTE, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_PALETTE, open);
    };
  }, [needed]);

  return needed ? <Suspense fallback={null}><Palette defaultOpen /></Suspense> : null;
};
