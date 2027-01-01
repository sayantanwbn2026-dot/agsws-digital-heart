import { motion } from "framer-motion";
import { HeartHandshake } from "lucide-react";

interface Tier { value: number; impact: string }

/** What an amount can help with: the largest tier from the CMS that it covers. */
const ImpactVisualiser = ({ amount, tiers, accent }: { amount: number; tiers: Tier[]; accent: string }) => {
  const match = tiers.filter((t) => t.value <= amount && t.impact).sort((a, b) => b.value - a.value)[0];
  if (!match) return null;

  return (
    <motion.div
      key={match.value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex items-center gap-4 rounded-xl border border-dashed p-4"
      style={{ borderColor: accent }}
    >
      <HeartHandshake size={26} className="flex-shrink-0" style={{ color: accent }} aria-hidden="true" />
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--mid)]">What your gift can do</p>
        <p className="mt-0.5 text-[14px] font-[600] text-[var(--dark)]">{match.impact}</p>
      </div>
    </motion.div>
  );
};

export default ImpactVisualiser;
