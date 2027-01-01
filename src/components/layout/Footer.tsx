import { Link } from "react-router-dom";
import { useGoldenAgeEnabled, isGoldenAgePath } from '@/hooks/useFeatureFlags';
import { Facebook, Twitter, Instagram, Linkedin, Youtube, Heart, ArrowUpRight, Mail, Phone, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useCMSSection } from "@/hooks/useCMSSection";
import { useCMSData } from "@/hooks/useCMSData";
import { useGlobalStats } from "@/hooks/useGlobalStats";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import { sampleList } from "@/lib/sample-content";
import { subscribeNewsletter } from "@/lib/public-submit";
import { telHref, useSiteContact } from "@/hooks/useSiteContact";
import { useBrand } from "@/hooks/useBrand";
import KPIStatCard from "@/components/ui/KPIStatCard";

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook, twitter: Twitter, instagram: Instagram, linkedin: Linkedin, youtube: Youtube,
};

interface FooterContent {
  brand_tagline?: string;
  newsletter_heading?: string;
  newsletter_subtitle?: string;
  copyright_suffix?: string;
  explore_links?: { label: string; path: string }[];
  involved_links?: { label: string; path: string }[];
  impact_stats?: { value: string; label: string }[];
  legal_links?: { label: string; path: string }[];
}

const DEFAULT_CONTENT: FooterContent = {
  brand_tagline: "Serving families across Kolkata with medical aid and education.",
  newsletter_heading: "Stay Connected",
  newsletter_subtitle: "News and stories from our work, by email.",
  copyright_suffix: "Built with",
  explore_links: [
    { label: "Home", path: "/" }, { label: "About Us", path: "/about" },
    { label: "Initiatives", path: "/initiatives" }, { label: "Events", path: "/events" },
    { label: "Gallery", path: "/gallery" }, { label: "Blog", path: "/blog" },
    { label: "Resources", path: "/resources" }, { label: "Impact Report", path: "/impact" },
  ],
  involved_links: [
    { label: "Donate Medical Aid", path: "/donate/medical" }, { label: "Donate Education", path: "/donate/education" },
    { label: "GoldenAge Care", path: "/register-parent" }, { label: "Volunteer Portal", path: "/volunteer-portal" },
    { label: "CSR Partnership", path: "/csr" }, { label: "Donor Wall", path: "/donor-wall" },
    { label: "Apply for Support", path: "/apply" }, { label: "Transparency", path: "/transparency" },
  ],
  impact_stats: sampleList([
    { value: "2,400+", label: "Patients Aided" }, { value: "850+", label: "Students Sponsored" },
    { value: "120+", label: "Families Registered" }, { value: "₹48L+", label: "Funds Deployed" },
  ]),
  legal_links: [
    { label: "Privacy Policy", path: "/privacy" }, { label: "Terms of Use", path: "/terms" },
    { label: "Refund Policy", path: "/refund" },
  ],
};

const SocialIcon = ({ icon: Icon, href, label }: { icon: typeof Facebook; href: string; label: string }) => (
  <motion.a
    href={href} target="_blank" rel="noopener noreferrer"
    whileHover={{ scale: 1.15, y: -2 }} whileTap={{ scale: 0.95 }}
    className="w-10 h-10 rounded-xl bg-white/[0.07] flex items-center justify-center hover:bg-[hsl(var(--primary))]/20 transition-colors duration-300 border border-white/[0.06]"
    aria-label={label}
  >
    <Icon size={16} className="text-white/80" />
  </motion.a>
);

const FooterLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link
    to={to}
    className="group flex items-center gap-1.5 text-[13px] font-medium text-white/60 hover:text-white transition-colors duration-200"
  >
    <span className="group-hover:translate-x-1 transition-transform duration-200">{children}</span>
    <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
  </Link>
);

const Footer = () => {
  const ref = useRef(null);
  // Entrance animations play on mount: gating them on scroll position left
  // content genuinely invisible whenever the observer never fired.
  const inView = true;
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: footerCMS } = useCMSSection<FooterContent>("footer", {});
  const { data: site } = useCMSData<any>("cms_site_settings", {});
  const contact = useSiteContact();
  const brand = useBrand();
  const goldenAgeEnabled = useGoldenAgeEnabled();
  const { stats: globalStats } = useGlobalStats();

  // Build impact_stats from the universal cms_stats table (4 most-relevant KPIs)
  // Only fall back to footer-CMS overrides or hardcoded defaults if cms_stats is empty.
  const globalImpactStats = globalStats.length
    ? globalStats.slice(0, 4).map(s => ({ value: s.display, label: s.label }))
    : null;

  // Merge CMS content with defaults
  const c: FooterContent = {
    ...DEFAULT_CONTENT,
    ...footerCMS,
    explore_links: footerCMS?.explore_links?.length ? footerCMS.explore_links : DEFAULT_CONTENT.explore_links,
    involved_links: footerCMS?.involved_links?.length ? footerCMS.involved_links : DEFAULT_CONTENT.involved_links,
    impact_stats: globalImpactStats ?? (footerCMS?.impact_stats?.length ? footerCMS.impact_stats : DEFAULT_CONTENT.impact_stats),
    legal_links: footerCMS?.legal_links?.length ? footerCMS.legal_links : DEFAULT_CONTENT.legal_links,
  };

  // Drop the GoldenAge Care link while the programme is switched off, whether
  // it came from the CMS or from the defaults above.
  if (!goldenAgeEnabled) {
    c.involved_links = (c.involved_links || []).filter((l) => !isGoldenAgePath(l.path));
    c.explore_links = (c.explore_links || []).filter((l) => !isGoldenAgePath(l.path));
  }

  const socials = [
    { key: "facebook", url: site.social_facebook },
    { key: "twitter", url: site.social_twitter },
    { key: "instagram", url: site.social_instagram },
    { key: "linkedin", url: site.social_linkedin },
    { key: "youtube", url: site.social_youtube },
  ].filter(s => s.url);

  const contactItems = [
    { icon: MapPin, text: contact.address, href: undefined },
    { icon: Phone, text: contact.phone, href: telHref(contact.phone) },
    { icon: Mail, text: contact.email, href: `mailto:${contact.email}` },
  ].filter((item) => item.text);
  const hasImpact = (c.impact_stats?.length ?? 0) > 0;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || submitting) return;
    const cleanEmail = normalizeEmail(email);
    if (!isValidEmail(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      await subscribeNewsletter({ email: cleanEmail, source: "footer" });
      toast.success("You are subscribed. Thank you!");
      setEmail("");
    } catch (err: any) {
      toast.error(err?.message || "Subscription failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer ref={ref} className="relative bg-[hsl(187,68%,5%)] text-white overflow-hidden max-lg:shadow-[0_100px_0_hsl(187,68%,5%)]">
      <div className="absolute top-0 left-[20%] w-[500px] h-[500px] bg-[hsl(var(--primary))]/[0.04] rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-[10%] w-[400px] h-[400px] bg-[hsl(var(--accent))]/[0.03] rounded-full blur-[120px] pointer-events-none" />

      {/* Newsletter strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }} className="relative z-10 border-b border-white/[0.06]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
          <div>
            <h2 className="text-lg font-bold text-white before:hidden">{c.newsletter_heading}</h2>
            <p className="text-sm text-white/65 mt-1">{c.newsletter_subtitle}</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full pr-16 md:pr-0 md:w-auto">
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              aria-label="Your email address for the newsletter"
              placeholder="Your email address"
              className="flex-1 md:w-[280px] rounded-l-xl px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--primary))]/40 transition-colors"
            />
            <button type="submit" disabled={submitting}
              className="bg-[hsl(var(--primary))] hover:bg-[hsl(187,70%,34%)] text-white px-6 py-3 rounded-r-xl text-sm font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {submitting ? "..." : "Subscribe"}
            </button>
          </form>
        </div>
      </motion.div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-8">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1, duration: 0.5 }} className={hasImpact ? "lg:col-span-4" : "lg:col-span-6"}
          >
            <div className="flex flex-col gap-0.5 mb-5">
              <span className="text-[20px] uppercase tracking-[0.08em] leading-none text-white" style={{ fontFamily: "var(--font-brand)" }}>{brand.name}</span>
              {brand.descriptor && <span className="mt-2 text-[11px] uppercase tracking-[0.14em] leading-none text-white/65" style={{ fontFamily: "var(--font-brand)" }}>{brand.descriptor}</span>}
            </div>
            <p className="text-sm text-white/65 leading-relaxed max-w-[260px] mb-6">
              {site.footer_tagline || c.brand_tagline}
            </p>
            {socials.length > 0 && (
              <div className="flex gap-3 mb-8">
                {socials.map(s => {
                  const Icon = SOCIAL_ICONS[s.key];
                  return Icon ? <SocialIcon key={s.key} icon={Icon} href={s.url} label={s.key} /> : null;
                })}
              </div>
            )}
            {contactItems.length > 0 && (
              <div className="space-y-3">
                {contactItems.map(item => (
                  <div key={item.text} className="flex items-center gap-3 text-[13px] text-white/65">
                    <item.icon size={14} className="text-white/30 flex-shrink-0" />
                    {item.href ? <a href={item.href} className="break-words hover:text-white transition-colors">{item.text}</a> : <span>{item.text}</span>}
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Explore */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.5 }} className="lg:col-span-3"
          >
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[hsl(var(--accent))] mb-6 before:hidden">Explore</h2>
            <div className="flex flex-col gap-3">
              {c.explore_links!.map(({ label, path }) => (
                <FooterLink key={path + label} to={path}>{label}</FooterLink>
              ))}
            </div>
          </motion.div>

          {/* Get Involved */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.5 }} className="lg:col-span-3"
          >
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[hsl(var(--accent))] mb-6 before:hidden">Get Involved</h2>
            <div className="flex flex-col gap-3">
              {c.involved_links!.map(({ label, path }) => (
                <FooterLink key={path + label} to={path}>{label}</FooterLink>
              ))}
            </div>
          </motion.div>

          {/* Impact */}
          {hasImpact && <motion.div
            initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.4, duration: 0.5 }} className="lg:col-span-2"
          >
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[hsl(var(--accent))] mb-6 before:hidden">Impact</h2>
            <div className="space-y-5">
              {c.impact_stats!.map((stat, i) => (
                <KPIStatCard
                  key={stat.label}
                  variant="footer"
                  display={stat.value}
                  label={stat.label}
                  delay={0.4 + i * 0.05}
                />
              ))}
            </div>
          </motion.div>}
        </div>
      </div>

      <div className="relative z-10 border-t border-white/[0.06]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4 text-center md:text-left">
          <p className="text-[11px] text-white/60 flex items-center gap-1.5">
            © {new Date().getFullYear()} {site.site_name || "AGSWS"}. {c.copyright_suffix} <Heart size={10} className="text-red-400" /> in Kolkata.
          </p>
          <div className="flex gap-6">
            {c.legal_links!.map(({ label, path }) => (
              <Link key={path + label} to={path} className="text-[11px] text-white/60 hover:text-white/70 transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
