import { motion } from "framer-motion";
import { Heart, BookOpen, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "../ui/SectionHeader";
import { sample } from "@/lib/sample-content";
import { useCMSList } from "@/hooks/useCMSList";
import { useGoldenAgeEnabled, isGoldenAgePath } from '@/hooks/useFeatureFlags';

const defaultCards = [
  {
    icon: Heart,
    title: "Medical Aid & Hospital Support",
    desc: "Help with emergency care, hospital admissions, medicines and health camps for families across Kolkata who cannot afford them.",
    link: "/initiatives/medical",
    linkText: "Explore",
    chip: "₹500 onwards",
    gradient: "from-[var(--teal)] to-[var(--teal-dark)]",
    lightBg: "bg-[var(--teal-light)]",
    textColor: "text-[var(--teal)]",
    chipBg: "bg-[var(--teal-light)] text-[var(--teal)]",
    imgCategory: "hospital" as const,
    svgElement: (
      <svg className="absolute inset-0 w-full h-full opacity-[0.12] -rotate-6 scale-110" viewBox="0 0 180 180">
        <line x1="90" y1="20" x2="90" y2="160" stroke="white" strokeWidth="14" strokeLinecap="round" />
        <line x1="20" y1="90" x2="160" y2="90" stroke="white" strokeWidth="14" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    icon: BookOpen,
    title: "Education Support",
    desc: "Scholarships, school supplies, community libraries, and after-school programs for children from low-income families.",
    link: "/initiatives/education",
    linkText: "Sponsor a Child",
    chip: "From ₹1,500",
    gradient: "from-[var(--purple)] to-[#4A48A0]",
    lightBg: "bg-[var(--purple-light)]",
    textColor: "text-[var(--purple)]",
    chipBg: "bg-[var(--purple-light)] text-[var(--purple)]",
    imgCategory: "classroom" as const,
    featured: sample(true, false),
  },
  {
    icon: Users,
    title: "GoldenAge Care",
    desc: "Enroll your elderly parents in Kolkata for emergency medical response. We become their local emergency contact.",
    link: "/register-parent",
    linkText: "Enroll Now",
    chip: "₹100 Platform Fee",
    gradient: "from-[var(--beige)] to-[var(--teal)]",
    lightBg: "bg-[var(--yellow-light)]",
    textColor: "text-[var(--beige)]",
    chipBg: "bg-[var(--yellow-light)] text-[var(--dark)]",
    imgCategory: "elderly" as const,
  },
];

const iconMap: Record<string, typeof Heart> = { Heart, BookOpen, Users };
const gradients = [
  "from-[var(--teal)] to-[var(--teal-dark)]",
  "from-[var(--purple)] to-[#4A48A0]",
  "from-[var(--beige)] to-[var(--teal)]",
];
const imgCategories: Array<"hospital" | "classroom" | "elderly"> = ["hospital", "classroom", "elderly"];

const InitiativeCards = () => {
  const { data: cmsInitiatives } = useCMSList<any>('cms_initiatives', [], {
    orderBy: { column: 'sort_order' }
  });
  const goldenAgeEnabled = useGoldenAgeEnabled();

  const cards = cmsInitiatives.length
    ? cmsInitiatives.map((item: any, i: number) => {
        const base = defaultCards[i] || defaultCards[0];
        return {
          ...base,
          title: item.title,
          desc: item.description,
          icon: iconMap[item.icon] || base.icon,
          link: item.link || base.link,
          image: item.image || null,
          gradient: gradients[i % gradients.length],
          imgCategory: imgCategories[i % imgCategories.length],
        };
      })
    : defaultCards;

  // Hide the GoldenAge Care card while the programme is switched off, whether
  // the row came from cms_initiatives or from the defaults above.
  const visibleCards = goldenAgeEnabled
    ? cards
    : cards.filter((c: any) => !isGoldenAgePath(c.link));

  return (
    <section className="bg-[var(--bg)] section">
      <div className="container">
        <SectionHeader
          label="What We Do"
          title={`${["", "One Way", "Two Ways", "Three Ways", "Four Ways", "Five Ways", "Six Ways"][visibleCards.length] ?? "How"} We Create Impact`}
          subtitle="Each programme supports families in Kolkata directly."
        />

        <div className={`grid grid-cols-1 gap-6 ${visibleCards.length === 2 || visibleCards.length === 4 ? "md:grid-cols-2 max-w-[960px] mx-auto" : "lg:grid-cols-3"}`}>
          {visibleCards.map((card: any, i: number) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              <motion.div
                data-spotlight
                className="group relative bg-white rounded-[12px] overflow-hidden border border-[var(--border-color)] shadow-[var(--shadow-card)] flex flex-col h-full transition-[box-shadow,border-color] duration-300 hover:shadow-[var(--shadow-lg)] hover:border-[rgba(31,154,168,0.22)]"
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <div className={`h-[3px] bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                {card.featured && (
                  <div className="absolute top-4 right-4 z-10 bg-[var(--yellow)] text-[var(--dark)] text-[10px] font-[700] px-3 py-1 rounded-full -rotate-2 shadow-sm uppercase tracking-[0.04em]">
                    Most Supported
                  </div>
                )}

                <div className={`relative h-[160px] lg:h-[180px] w-full bg-gradient-to-br ${card.gradient} flex items-center justify-center overflow-hidden flex-shrink-0`}>
                  {card.image && (
                    <img src={card.image} alt={card.title} className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" />
                  )}
                  {!card.image && card.svgElement}
                  <div className="relative z-10 w-14 h-14 rounded-2xl bg-white/[0.15] backdrop-blur-sm flex items-center justify-center border border-white/[0.2]">
                    <card.icon size={28} className="text-white" />
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-[18px] font-[700] text-[var(--dark)] mb-2 tracking-[-0.01em]">{card.title}</h3>
                  <p className="text-[13px] text-[var(--mid)] mb-5 flex-1 leading-[1.65]">{card.desc}</p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--border-color)]">
                    <Link to={card.link} className={`flex items-center gap-1.5 ${card.textColor} font-[700] text-[13px] group-hover:gap-2.5 transition-all`}>
                      {card.linkText} <ArrowRight size={14} />
                    </Link>
                    <span className={`inline-block text-[11px] font-[600] px-3 py-1.5 rounded-full ${card.chipBg}`}>
                      {card.chip}
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InitiativeCards;
