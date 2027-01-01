import { Link } from "react-router-dom";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useDonateOverlay } from "@/contexts/DonateOverlayContext";
import { useSEO } from "@/hooks/useSEO";
import { useGoldenAgeEnabled, isGoldenAgePath } from '@/hooks/useFeatureFlags';

const causes = [
  { title: "Medical Aid & Hospital Support", desc: "Fund emergency care, surgeries, and medicines for patients in Kolkata.", to: "/donate/medical", color: "teal" },
  { title: "Education Support", desc: "Sponsor a child's full school year — books, fees, and meals.", to: "/donate/education", color: "purple" },
  { title: "GoldenAge Care", desc: "Enable remote elderly care enrollment for NRK families.", to: "/register-parent", color: "yellow" },
];

const NotFound = () => {
  useSEO("Page Not Found", "The page you're looking for doesn't exist.", { noindex: true });
  const { openOverlay } = useDonateOverlay();
  const goldenAgeEnabled = useGoldenAgeEnabled();
  // Never suggest a programme that is switched off in Admin → GoldenAge Care On / Off.
  const visibleCauses = goldenAgeEnabled ? causes : causes.filter((c) => !isGoldenAgePath(c.to));
  const randomCause = useMemo(
    () => visibleCauses[Math.floor(Math.random() * visibleCauses.length)],
    // Re-roll once the flag arrives, so a hidden programme is never left on screen.
    [goldenAgeEnabled], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-dark via-teal to-teal-dark relative overflow-hidden">
      {/* Animated SVG circle */}
      <svg className="absolute w-[300px] h-[300px]" viewBox="0 0 300 300">
        <motion.circle
          cx="150" cy="150" r="140"
          stroke="hsl(187 52% 93%)"
          strokeWidth="2"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.3 }}
          transition={{ duration: 2, ease: "easeInOut" }}
          strokeDasharray="0 1"
        />
      </svg>
      <div className="relative text-center px-6 z-10 max-w-lg">
        <span className="text-[96px] font-extrabold text-primary-foreground/[0.08] leading-none block mb-[-40px]">404</span>
        <h1 className="text-3xl font-bold text-primary-foreground mb-3">Lost? Let&rsquo;s find you.</h1>
        <p className="text-base text-primary-foreground/70 max-w-sm mx-auto mb-8">
          Even when paths go missing, our mission stays clear.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          <Link to="/" className="bg-yellow text-text-dark font-semibold px-8 py-3 rounded-full shadow-yellow hover:scale-[1.02] transition-transform">
            Take Me Home
          </Link>
          <button onClick={openOverlay} className="border border-primary-foreground/40 text-primary-foreground font-semibold px-8 py-3 rounded-full hover:bg-primary-foreground/10 transition-all cursor-pointer">
            Donate Anyway
          </button>
        </div>

        {/* Random cause */}
        <div className="bg-card rounded-xl p-6 text-left shadow-brand-lg">
          <p className="text-xs font-medium text-text-light mb-2">While you're here — a cause that needs support:</p>
          <h2 className="font-bold text-text-dark mb-1">{randomCause.title}</h2>
          <p className="text-sm text-text-mid mb-4">{randomCause.desc}</p>
          <Link to={randomCause.to} className="flex w-full items-center justify-center rounded-full bg-yellow py-2.5 text-sm font-semibold text-text-dark">
            Donate to This Cause →
          </Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
