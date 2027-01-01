import { ShieldCheck, FileText, Lock, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { sample } from "@/lib/sample-content";
import { useCMSSection } from "@/hooks/useCMSSection";

const iconMap: Record<string, any> = { ShieldCheck, FileText, Lock, BarChart3 };

const defaultData = {
  items: [
    { icon: "ShieldCheck", title: sample("Verified NGO", "Local Organisation"), desc: sample("Registered under the West Bengal Societies Registration Act.", "The Ascension Group Social Welfare Society, based in Kolkata.") },
    { icon: "FileText", title: "Focused Giving", desc: "Donations support medical aid and education for families in Kolkata." },
    { icon: "Lock", title: "Secure Payments", desc: "Donations go through Stripe's encrypted checkout." },
    { icon: "BarChart3", title: "Transparency", desc: "How we handle donations, and the reports we publish.", link: "/transparency" },
  ],
};

const TrustBand = () => {
  const { data } = useCMSSection<typeof defaultData>('trust_band', defaultData);

  return (
    <section className="relative bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] section">
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
        backgroundSize: '32px 32px'
      }} />

      <div className="max-w-[var(--container)] mx-auto px-[var(--container-px)] relative z-10">
        <h2 className="sr-only">Why you can trust us</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {data.items.map((item: any, i: number) => {
            const Icon = iconMap[item.icon] || ShieldCheck;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="text-center flex flex-col items-center px-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/[0.1] flex items-center justify-center mb-4">
                  <Icon size={24} className="text-[var(--yellow)]" />
                </div>
                <h3 className="font-[700] text-[14px] text-white mb-2">{item.title}</h3>
                <p className="text-[12px] text-white/70 leading-relaxed max-w-[200px]">{item.desc}</p>
                {item.link && (
                  <Link to={item.link} className="text-link text-[var(--yellow)] text-[11px] font-[600] mt-3 inline-block">
                    Learn more <span className="link-arrow">→</span>
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrustBand;
