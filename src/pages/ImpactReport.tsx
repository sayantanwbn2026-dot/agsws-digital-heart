import { useSEO } from "@/hooks/useSEO";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ImagePlaceholder from "@/components/ui/ImagePlaceholder";
import { useDonateOverlay } from "@/contexts/DonateOverlayContext";
import { ArrowRight, Quote } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import { useGlobalStats } from "@/hooks/useGlobalStats";
import { IS_DEMO } from "@/lib/demo-mode";
import { sample, sampleList } from "@/lib/sample-content";
import { useCMSSection } from "@/hooks/useCMSSection";
import KPIStatCard from "@/components/ui/KPIStatCard";

const sections = ["Cover", "Numbers", "Medical", "Education", "Reach", "Story", "Finances", "CTA"];

const SectionNav = ({ active, shown }: { active: number; shown: boolean[] }) => (
  <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-2.5">
    {sections.map((s, i) => shown[i] && (
      <button
        key={s}
        type="button"
        aria-label={`Go to ${s}`}
        onClick={() => document.getElementById(`impact-s${i}`)?.scrollIntoView({ behavior: "smooth" })}
        className="group flex items-center gap-2.5 justify-end"
      >
        <span className="text-[10px] font-medium text-white/0 group-hover:text-white/60 transition-all duration-300 whitespace-nowrap">{s}</span>
        <motion.span
          animate={{ scale: active === i ? 1.3 : 1 }}
          className={`block rounded-full transition-all duration-300 ${active === i ? "bg-[hsl(var(--accent))] w-3 h-3" : "bg-white/20 w-2 h-2 hover:bg-white/40"}`}
        />
      </button>
    ))}
  </div>
);

const ParallaxSection = ({ children, id, className }: { children: React.ReactNode; id: string; className?: string }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-40, 40]);
  return (
    <section ref={ref} id={id} className={`min-h-screen flex items-center relative overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
        }} />
      </motion.div>
      {children}
    </section>
  );
};

/** Shown until real figures are written in Admin → Impact Report Page. */
const ReportInPreparation = () => (
  <main id="main-content">
    <PageHero title="Impact Report" label="Annual Report" subtitle="Our next report is being prepared." bgVariant="teal-dark" size="md" breadcrumb={[{ label: "Home", href: "/" }, { label: "Impact Report" }]} />
    <section className="bg-[var(--bg)] section">
      <div className="max-w-[560px] mx-auto px-6 text-center">
        <h2 className="text-[24px] font-[700] text-[var(--dark)] mb-3">Coming soon</h2>
        <p className="text-[15px] text-[var(--mid)] leading-[1.75] mb-8">We will publish our figures here once they are complete. Until then, our stories show the work as it happens.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/blog" className="rounded-full bg-[var(--teal)] px-7 py-3 text-[14px] font-[600] text-white">Read our stories</Link>
          <Link to="/transparency" className="rounded-full border border-[var(--border-color)] bg-white px-7 py-3 text-[14px] font-[600] text-[var(--dark)]">How we handle donations</Link>
        </div>
      </div>
    </section>
  </main>
);

const ImpactReport = () => {
  useSEO("Impact Report", "The annual impact report from AGSWS.");
  const { stats } = useGlobalStats();
  const { scrollYProgress } = useScroll();
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const [activeSection, setActiveSection] = useState(0);
  const { openOverlay } = useDonateOverlay();
  const { data: cms } = useCMSSection<any>('impact_report', {
    cover_label: sample('Annual Report · 2024–25', 'Annual Report'),
    cover_title_top: 'Impact', cover_title_bottom: 'Report',
    cover_subtitle: sample('One year. Thousands of lives. Zero compromise.', 'What your support made possible this year.'),
    numbers_label: 'The Year in Numbers',
    medical_label: 'Medical Aid',
    medical_heading: sample('2,400 patients supported this year.', ''),
    medical_rows: sampleList([['847','Emergency cases handled'],['312','Surgeries supported'],['₹28.4L','Total medical funds deployed']].map(([num, desc]) => ({ num, desc }))),
    education_label: 'Education',
    education_heading: sample('850 children kept in school.', ''),
    education_rows: sampleList([['124','Full year sponsorships'],['3,200+','School meals funded'],['₹12.6L','Education funds deployed']].map(([num, desc]) => ({ num, desc }))),
    reach_label: 'Geographic Reach',
    reach_heading: sample('120+ parents registered. 18 cities. 4 countries.', ''),
    reach_subtitle: sample('North Kolkata to London — connecting families separated by distance.', ''),
    story_quote: sample("\"My father was attended to within 3 hours. I was in Singapore. AGSWS was in Kolkata. That's all that mattered.\"", ''),
    story_name: sample('Priya Sengupta', ''), story_role: sample('Registered daughter, since 2023', ''), story_link: sample('/blog/ranu-mondal-emergency-care', ''),
    finances_label: 'Where Money Went', finances_heading: 'Financial Transparency',
    finances_total: sample('₹48.4L', ''), finances_total_label: 'total deployed',
    finances_rows: sampleList([
      { pct: '78', label: 'Programme Costs', amount: '₹37.8L' },
      { pct: '12', label: 'Operations', amount: '₹5.8L' },
      { pct: '10', label: 'Administration', amount: '₹4.8L' },
    ]),
    reach_cities: sampleList([
      { city: 'Mumbai', x: 25, y: 55, size: 12, count: 42 },
      { city: 'Delhi', x: 40, y: 22, size: 12, count: 38 },
      { city: 'Bengaluru', x: 35, y: 78, size: 10, count: 28 },
      { city: 'Chennai', x: 48, y: 75, size: 8, count: 15 },
      { city: 'Kolkata', x: 65, y: 45, size: 16, count: 120 },
      { city: 'Pune', x: 28, y: 60, size: 8, count: 12 },
    ]),
    cta_heading_left: 'The next chapter starts', cta_heading_right: 'now.',
    cta_subtitle: "Every rupee you give today becomes part of next year's impact report. ",
    cta_button: 'Donate Now →',
  });

  useEffect(() => {
    const handler = () => {
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(`impact-s${i}`);
        if (el && el.getBoundingClientRect().top < window.innerHeight / 2) {
          setActiveSection(i);
          break;
        }
      }
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const finances = (cms.finances_rows || []).map((r: any) => ({ ...r, pct: parseFloat(r.pct) || 0 }));
  const shown = [
    true,
    IS_DEMO || stats.length > 0,
    !!cms.medical_heading,
    !!cms.education_heading,
    !!cms.reach_heading,
    !!cms.story_quote,
    finances.length > 0,
    true,
  ];
  if (!shown.slice(1, 7).some(Boolean)) return <ReportInPreparation />;

  return (
    <main id="main-content" className="bg-[hsl(var(--background))]">
      <motion.div className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] z-[60] origin-left" style={{ width: progressWidth }} />
      <SectionNav active={activeSection} shown={shown} />

      {/* S0: Cover */}
      <ParallaxSection id="impact-s0" className="bg-gradient-to-br from-[hsl(187,68%,5%)] via-[hsl(187,68%,12%)] to-[hsl(187,70%,18%)]">
        <svg className="absolute right-[10%] top-[15%] w-[600px] h-[600px] opacity-[0.03]" viewBox="0 0 600 600">
          <circle cx="300" cy="300" r="280" stroke="white" strokeWidth="0.4" fill="none" />
          <circle cx="300" cy="300" r="200" stroke="white" strokeWidth="0.4" fill="none" />
          <circle cx="300" cy="300" r="120" stroke="white" strokeWidth="0.4" fill="none" />
        </svg>
        <div className="relative z-10 text-center max-w-[800px] mx-auto px-5 sm:px-6 w-full">
          <motion.span initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-block bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] text-[10px] font-bold px-5 py-2 rounded-full uppercase tracking-[0.2em] mb-8 border border-[hsl(var(--primary))]/20">
            {cms.cover_label}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="text-[44px] sm:text-5xl md:text-7xl font-extrabold text-white leading-[1.05] tracking-tight mb-6">
            {cms.cover_title_top}<br /><span className="text-[hsl(var(--accent))]">{cms.cover_title_bottom}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-base text-white/50 mb-14">{cms.cover_subtitle}</motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="flex items-center justify-center gap-2 text-white/30 text-sm animate-bounce">
            Scroll to explore ↓
          </motion.div>
        </div>
      </ParallaxSection>

      {/* S1: Numbers */}
      {shown[1] && <ParallaxSection id="impact-s1" className="bg-[hsl(187,68%,5%)]">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-6 py-16 sm:py-24 relative z-10 w-full">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--accent))] mb-16">
            {cms.numbers_label}
          </motion.p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12 lg:gap-16">
            {stats.slice(0, 6).map((stat) => (
              <KPIStatCard key={stat.label} variant="report" animate numeric={stat.numeric} prefix={stat.prefix} suffix={stat.suffix} label={stat.label} />
            ))}
          </div>
        </div>
      </ParallaxSection>}

      {/* S2: Medical */}
      {shown[2] && <ParallaxSection id="impact-s2" className="bg-gradient-to-br from-[hsl(187,70%,15%)] to-[hsl(187,68%,8%)]">
        <div className="absolute right-0 top-0 bottom-0 w-[50%] hidden lg:block opacity-[0.08]">
          <ImagePlaceholder category="medical" className="w-full h-full" />
        </div>
        <div className="max-w-[1200px] mx-auto px-6 py-24 relative z-10 w-full">
          <div className="max-w-lg">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block bg-[hsl(var(--accent))]/15 text-[hsl(var(--accent))] text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-[0.15em] mb-6">
              {cms.medical_label}
            </motion.span>
            <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold text-white mb-10 leading-tight">
              {cms.medical_heading}
            </motion.h2>
            <div className="space-y-0">
              {(cms.medical_rows || []).map((row: any, i: number) => (
                <motion.div
                  key={row.desc || i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-5 py-5 border-b border-white/[0.08]"
                >
                  <span className="text-2xl font-extrabold text-[hsl(var(--accent))] w-24 font-mono">{row.num}</span>
                  <span className="text-white/60 text-sm">{row.desc}</span>
                </motion.div>
              ))}
            </div>
            <Link to="/donate/medical" className="inline-flex items-center gap-2 mt-8 text-sm font-semibold text-[hsl(var(--primary))] hover:text-white transition-colors">
              Donate to Medical Aid <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </ParallaxSection>}

      {/* S3: Education */}
      {shown[3] && <ParallaxSection id="impact-s3" className="bg-gradient-to-br from-[hsl(242,29%,20%)] to-[hsl(242,29%,12%)]">
        <div className="absolute left-0 top-0 bottom-0 w-[45%] hidden lg:block opacity-[0.08]">
          <ImagePlaceholder category="classroom" className="w-full h-full" />
        </div>
        <div className="max-w-[1200px] mx-auto px-6 py-24 relative z-10 flex justify-end w-full">
          <div className="max-w-lg">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block bg-[hsl(var(--accent))]/15 text-[hsl(var(--accent))] text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-[0.15em] mb-6">
              {cms.education_label}
            </motion.span>
            <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold text-white mb-10 leading-tight">
              {cms.education_heading}
            </motion.h2>
            <div className="space-y-0">
              {(cms.education_rows || []).map((row: any, i: number) => (
                <motion.div
                  key={row.desc || i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-5 py-5 border-b border-white/[0.08]"
                >
                  <span className="text-2xl font-extrabold text-[hsl(var(--accent))] w-24 font-mono">{row.num}</span>
                  <span className="text-white/60 text-sm">{row.desc}</span>
                </motion.div>
              ))}
            </div>
            <Link to="/donate/education" className="inline-flex items-center gap-2 mt-8 text-sm font-semibold text-[hsl(242,29%,60%)] hover:text-white transition-colors">
              Sponsor a Child <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </ParallaxSection>}

      {/* S4: Geographic Reach */}
      {shown[4] && <ParallaxSection id="impact-s4" className="bg-[hsl(187,68%,5%)]">
        <div className="max-w-[900px] mx-auto px-6 py-24 text-center relative z-10 w-full">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--accent))] mb-6">
            {cms.reach_label}
          </motion.span>
          {/* Fluid rather than a fixed 300px box: on a 320px phone the fixed
              size overflowed the container and was silently clipped by the
              page's overflow-x guard. Markers are positioned in %, so scaling
              the box keeps them correct. */}
          {cms.reach_cities?.length > 0 && <div className="relative w-[min(300px,100%)] aspect-square mx-auto mb-12">
            {cms.reach_cities.map((dot: any) => (
              <motion.div
                key={dot.city}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="absolute group"
                style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
              >
                <span className={`block rounded-full ${dot.city === "Kolkata" ? "bg-[hsl(var(--accent))]" : "bg-[hsl(var(--primary))]"} animate-pulse`} style={{ width: dot.size, height: dot.size }} />
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-white/80 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm">{dot.city}: {dot.count}</span>
              </motion.div>
            ))}
          </div>}
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold text-white mb-4">
            {cms.reach_heading}
          </motion.h2>
          <p className="text-white/40 text-base max-w-lg mx-auto">{cms.reach_subtitle}</p>
        </div>
      </ParallaxSection>}

      {/* S5: Story */}
      {shown[5] && <ParallaxSection id="impact-s5" className="bg-[hsl(187,68%,3%)]">
        <div className="max-w-[1100px] mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 w-full">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl overflow-hidden">
            <ImagePlaceholder category="elderly" className="w-full h-[400px]" />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
            <Quote size={32} className="text-[hsl(var(--accent))]/30 mb-4" />
            <p className="text-2xl md:text-3xl font-light italic text-white/85 leading-relaxed mb-8">
              {cms.story_quote}
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center text-[hsl(var(--primary))] text-lg font-bold">{(cms.story_name || 'P')[0]}</div>
              <div>
                <p className="font-semibold text-white">{cms.story_name}</p>
                <p className="text-sm text-white/40">{cms.story_role}</p>
              </div>
            </div>
            <Link to={cms.story_link || '#'} className="inline-flex items-center gap-2 mt-8 text-sm font-semibold text-[hsl(var(--primary))] hover:text-white transition-colors">
              Read Full Story <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </ParallaxSection>}

      {/* S6: Finances */}
      {shown[6] && <ParallaxSection id="impact-s6" className="bg-[hsl(var(--card))]">
        <div className="max-w-[900px] mx-auto px-6 py-24 text-center relative z-10 w-full">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--primary))] mb-4">
            {cms.finances_label}
          </motion.span>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold text-[hsl(var(--foreground))] mb-12">{cms.finances_heading}</motion.h2>
          <DonutChart rows={finances} total={cms.finances_total} label={cms.finances_total_label} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12">
            {finances.map((item: any, i: number) => (
              <motion.div
                key={item.label}
                whileHover={{ y: -4 }}
                className="bg-[hsl(var(--background))] rounded-2xl p-6 border border-[hsl(var(--border))]"
              >
                <span className="inline-block w-3 h-3 rounded-full mb-3" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                <p className="text-3xl font-bold text-[hsl(var(--foreground))]">{item.pct}%</p>
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))] mt-1">{item.label}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]/60 mt-0.5">{item.amount}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </ParallaxSection>}

      {/* S7: CTA */}
      <ParallaxSection id="impact-s7" className="bg-gradient-to-br from-[hsl(187,70%,25%)] via-[hsl(187,68%,18%)] to-[hsl(187,68%,10%)]">
        <div className="max-w-[700px] mx-auto px-6 py-24 text-center relative z-10 w-full">
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold text-white mb-6">
            {cms.cta_heading_left} <span className="text-[hsl(var(--accent))]">{cms.cta_heading_right}</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-base text-white/60 mb-10 max-w-lg mx-auto">
            {cms.cta_subtitle}
          </motion.p>
          <motion.button
            onClick={openOverlay}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="px-12 py-4 text-base font-bold bg-[hsl(var(--accent))] text-[hsl(var(--foreground))] rounded-full shadow-lg hover:shadow-xl transition-shadow"
          >
            {cms.cta_button}
          </motion.button>
        </div>
      </ParallaxSection>
    </main>
  );
};

const DONUT_COLORS = ["hsl(187, 70%, 39%)", "hsl(242, 29%, 50%)", "hsl(28, 22%, 62%)", "hsl(45, 93%, 48%)"];

const DonutChart = ({ rows, total, label }: { rows: { pct: number }[]; total?: string; label?: string }) => {
  let offset = 0;
  const segments = rows.map((row, i) => {
    const seg = { pct: row.pct, color: DONUT_COLORS[i % DONUT_COLORS.length], offset };
    offset += row.pct;
    return seg;
  });
  const r = 90;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="relative w-[220px] h-[220px] mx-auto">
      <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90">
        {segments.map((seg, i) => (
          <motion.circle
            key={i}
            cx="120" cy="120" r={r}
            fill="none" stroke={seg.color} strokeWidth="20" strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: `${(seg.pct / 100) * circumference} ${circumference}` }}
            transition={{ duration: 1.2, delay: i * 0.3, ease: "easeOut" }}
            strokeDashoffset={`${-(seg.offset / 100) * circumference}`}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-[hsl(var(--primary))]">{total}</p>
          <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{total ? label : ""}</p>
        </div>
      </div>
    </div>
  );
};

export default ImpactReport;
