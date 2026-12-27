import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, BookOpen, ArrowRight, Shield, Sparkles, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useDonateOverlay } from "@/contexts/DonateOverlayContext";
import { useGoldenAgeEnabled } from '@/hooks/useFeatureFlags';

const DonateChoiceOverlay = () => {
  const { isOpen, closeOverlay } = useDonateOverlay();
  const goldenAgeEnabled = useGoldenAgeEnabled();
  const navigate = useNavigate();

  const handleChoice = (path: string) => {
    closeOverlay();
    navigate(path);
  };

  // Esc to close + lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeOverlay(); };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeOverlay]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[9998] bg-[#0D1B1C]/80 backdrop-blur-md"
            onClick={closeOverlay}
          />

          {/* Modal — outer container is scrollable on tall content / short viewports */}
          <div
            className="fixed inset-0 z-[9999] overflow-y-auto overscroll-contain"
            onClick={closeOverlay}
          >
            <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[620px] w-full my-auto"
            >
              {/* Close button — positioned outside the overflow-hidden card so it never gets clipped */}
              <button
                onClick={closeOverlay}
                className="absolute -top-3 -right-3 sm:top-4 sm:right-4 w-10 h-10 rounded-full bg-white shadow-lg ring-1 ring-black/5 flex items-center justify-center transition-all duration-200 hover:rotate-90 z-20"
                aria-label="Close"
              >
                <X size={16} className="text-[var(--mid)]" />
              </button>

              {/* Card with gradient border effect */}
              <div className="relative bg-white rounded-[16px] shadow-[0_32px_80px_rgba(0,0,0,0.3),0_0_0_1px_rgba(31,154,168,0.08)] overflow-hidden">
                {/* Top accent gradient */}
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--teal)] via-[var(--yellow)] to-[var(--purple)] rounded-t-[16px]" />

                {/* Content */}
                <div className="px-5 pt-6 pb-7 sm:px-10 sm:pt-10 sm:pb-8">
                  {/* Header */}
                  <div className="text-center mb-6 sm:mb-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 20 }}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-[0_8px_24px_rgba(31,154,168,0.3)]"
                    >
                      <Sparkles size={22} className="text-white" />
                    </motion.div>
                    <h2 className="text-[22px] sm:text-[28px] font-[800] text-[var(--dark)] tracking-[-0.03em] leading-[1.15]">
                      Choose Your Impact
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-[var(--mid)] mt-2 sm:mt-2.5 max-w-[360px] mx-auto leading-relaxed">
                      100% of your donation directly reaches those who need it most.
                    </p>
                  </div>

                  {/* Choice Cards */}
                  <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{
                      hidden: {},
                      show: { transition: { staggerChildren: 0.08, delayChildren: 0.22 } },
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
                  >
                    {/* Medical */}
                    <motion.button
                      onClick={() => handleChoice("/donate/medical")}
                      variants={{
                        hidden: { opacity: 0, y: 24, scale: 0.94 },
                        show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 320, damping: 26 } },
                      }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="group relative bg-gradient-to-br from-white to-[#F0F9FA] rounded-[12px] border-[1.5px] border-[var(--border-color)] p-5 sm:p-6 text-left cursor-pointer hover:border-[var(--teal)] hover:shadow-[0_12px_32px_rgba(31,154,168,0.12)] transition-[border-color,box-shadow] duration-300 overflow-hidden"
                    >
                      {/* Background glow */}
                      <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-[var(--teal)]/[0.06] blur-2xl group-hover:bg-[var(--teal)]/[0.12] transition-colors duration-500" />

                      <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] flex items-center justify-center mb-4 shadow-[0_4px_12px_rgba(31,154,168,0.25)]">
                          <Heart size={22} className="text-white" />
                        </div>
                        <h3 className="font-[700] text-[17px] text-[var(--dark)] mb-1.5">Medical Aid</h3>
                        <p className="text-[13px] text-[var(--mid)] leading-relaxed mb-4">Hospital, surgery & emergency care for families in need</p>

                        <div className="flex flex-wrap gap-2 mb-5">
                          {["₹500+", "Stripe Secure", "Instant Receipt"].map(tag => (
                            <span key={tag} className="text-[10px] font-[600] uppercase tracking-[0.05em] text-[var(--teal)] bg-[var(--teal-light)] px-2.5 py-1 rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <span className="flex items-center gap-1.5 text-[13px] font-[700] text-[var(--teal)]">
                          Donate Now
                          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </div>
                    </motion.button>

                    {/* Education */}
                    <motion.button
                      onClick={() => handleChoice("/donate/education")}
                      variants={{
                        hidden: { opacity: 0, y: 24, scale: 0.94 },
                        show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 320, damping: 26 } },
                      }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="group relative bg-gradient-to-br from-white to-[#F5F4FB] rounded-[12px] border-[1.5px] border-[var(--border-color)] p-5 sm:p-6 text-left cursor-pointer hover:border-[var(--purple)] hover:shadow-[0_12px_32px_rgba(92,90,166,0.12)] transition-[border-color,box-shadow] duration-300 overflow-hidden"
                    >
                      <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-[var(--purple)]/[0.06] blur-2xl group-hover:bg-[var(--purple)]/[0.12] transition-colors duration-500" />

                      <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--purple)] to-[#4A48A0] flex items-center justify-center mb-4 shadow-[0_4px_12px_rgba(92,90,166,0.25)]">
                          <BookOpen size={22} className="text-white" />
                        </div>
                        <h3 className="font-[700] text-[17px] text-[var(--dark)] mb-1.5">Education</h3>
                        <p className="text-[13px] text-[var(--mid)] leading-relaxed mb-4">School fees, books & meals for children's futures</p>

                        <div className="flex flex-wrap gap-2 mb-5">
                          {["₹1,500+", "Sponsor", "Stripe Secure"].map(tag => (
                            <span key={tag} className="text-[10px] font-[600] uppercase tracking-[0.05em] text-[var(--purple)] bg-[var(--purple-light)] px-2.5 py-1 rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <span className="flex items-center gap-1.5 text-[13px] font-[700] text-[var(--purple)]">
                          Donate Now
                          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </div>
                    </motion.button>
                  </motion.div>

                  {/* Separator + GoldenAge Care — only while the programme is on */}
                  {goldenAgeEnabled && (
                    <div className="mt-6 pt-5 border-t border-[var(--border-color)]">
                      <button
                        onClick={() => handleChoice("/register-parent")}
                        className="group w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-[var(--bg)] transition-colors duration-200 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--beige)] to-[var(--teal)] flex items-center justify-center flex-shrink-0">
                          <Users size={18} className="text-white" />
                        </div>
                        <div className="text-left flex-1">
                          <p className="text-[14px] font-[600] text-[var(--dark)]">GoldenAge Care — Enroll your parent</p>
                          <p className="text-[12px] text-[var(--mid)]">24/7 helpline & hospital coordination</p>
                        </div>
                        <ArrowRight size={16} className="text-[var(--light)] group-hover:text-[var(--teal)] group-hover:translate-x-1 transition-all" />
                      </button>
                    </div>
                  )}

                  {/* Trust strip */}
                  <div className="flex justify-center gap-6 mt-5">
                    {[
                      { icon: Shield, text: "SSL Encrypted" },
                      { icon: Heart, text: "Stripe Powered" },
                    ].map(({ icon: Icon, text }) => (
                      <span key={text} className="flex items-center gap-1.5 text-[11px] text-[var(--light)] font-[500]">
                        <Icon size={12} className="text-[var(--teal)]" />
                        {text}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DonateChoiceOverlay;
