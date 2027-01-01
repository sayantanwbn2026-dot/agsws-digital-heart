import { useState } from "react";
import { useSEO } from "@/hooks/useSEO";
import FadeInUp from "@/components/ui/FadeInUp";
import { faqs as staticFaqs } from "@/data/faqs";
import { useCMSList } from "@/hooks/useCMSList";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { StaggerContainer } from "@/components/ui/StaggerContainer";
import { useVisibleContent } from "@/hooks/useFeatureFlags";
import PageHero from "@/components/layout/PageHero";

const FAQ = () => {
  const fallbackFaqs = useVisibleContent(staticFaqs);
  const [picked, setActiveCategory] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { data: cmsFaqs } = useCMSList<any>('cms_faqs', [], { orderBy: { column: 'sort_order' } });
  const faqs = cmsFaqs.length ? cmsFaqs.map((f: any) => ({ question: f.question, answer: f.answer, category: f.category })) : fallbackFaqs;
  // Taken from the questions themselves, so a category added in the CMS appears
  // here and one left empty disappears.
  const categories = [...new Set(faqs.map((f) => f.category).filter(Boolean))] as string[];
  const activeCategory = picked && categories.includes(picked) ? picked : categories[0];

  const filtered = faqs.filter((f) => f.category === activeCategory);

  useSEO(
    "FAQ",
    "Frequently asked questions about AGSWS donations and services.",
    {
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.slice(0, 30).map((f: any) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    }
  );

  return (
    <main id="main-content">
      <PageHero title="Frequently Asked Questions" size="sm" breadcrumb={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />

      <section className="bg-card py-16">
        <div className="max-w-[800px] mx-auto px-6">
          {/* Category toggle */}
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setOpenIndex(null); }}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeCategory === cat ? "bg-teal text-primary-foreground" : "bg-background text-text-mid border border-border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <StaggerContainer staggerDelay={0.05} className="space-y-3">
            {filtered.map((faq, i) => (
                <div key={faq.question} className="bg-white rounded-[var(--radius-lg)] border border-[var(--border-color)] mb-[8px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={openIndex === i}
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    className="w-full flex items-center justify-between p-[18px_24px] text-left hover:bg-[var(--bg)] transition-colors"
                  >
                    <span className={`font-['Inter'] font-[600] text-[15px] transition-colors ${openIndex === i ? "text-[var(--teal)]" : "text-[var(--dark)]"}`}>
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[var(--light)] transition-transform duration-250 flex-shrink-0 ml-4 ${openIndex === i ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence>
                    {openIndex === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <p className="px-[24px] pb-[18px] pt-0 text-[14px] text-[var(--mid)] leading-[1.75] font-['Inter'] font-[400]">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </main>
  );
};

export default FAQ;
