import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie } from "lucide-react";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("agsws_cookies")) {
        const timer = setTimeout(() => setVisible(true), 2000);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  const handle = (value: string) => {
    try { localStorage.setItem("agsws_cookies", value); } catch {}
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="region"
          aria-label="Cookie preferences"
          // Kept small so it never covers the organisation's name in the home
          // hero on a first visit: a slim bar resting on MobileBottomNav (64px +
          // safe area), or on desktop a corner card that clears
          // StickyDonationRibbon (60px, appears after ~30% scroll).
          className="fixed z-[998] inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] flex items-center justify-between gap-3 px-4 py-2 bg-[var(--white)] border-t border-[var(--border-color)] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] lg:inset-x-auto lg:left-6 lg:bottom-[84px] lg:w-[232px] xl:w-[330px] lg:flex-col lg:items-start lg:gap-3.5 lg:p-4 lg:border lg:rounded-[14px] lg:shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="flex items-start gap-2.5">
            <Cookie size={18} className="text-text-mid flex-shrink-0 mt-px hidden sm:block" />
            <p className="text-[12px] lg:text-[13px] leading-[1.45] text-text-mid">
              We use cookies to improve your experience
              <span className="hidden lg:inline"> and understand how you use our site</span>.
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => handle("accepted")}
              className="bg-teal text-primary-foreground text-[13px] font-medium px-4 h-10 lg:h-9 rounded-full hover:bg-teal-dark transition-colors"
            >
              Accept
            </button>
            <button
              onClick={() => handle("rejected")}
              aria-label="Reject non-essential cookies"
              className="border border-teal text-teal text-[13px] font-medium px-4 h-10 lg:h-9 rounded-full hover:bg-teal-light transition-colors whitespace-nowrap"
            >
              Reject<span className="hidden xl:inline"> non-essential</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
