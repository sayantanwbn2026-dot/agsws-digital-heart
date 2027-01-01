import { useParams, Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { stories } from "@/data/stories";
import { useCMSList } from "@/hooks/useCMSList";
import { motion, useScroll, useTransform } from "framer-motion";
import { paragraphs, readTime } from "@/lib/article";
import { ArrowLeft, Clock, User } from "lucide-react";
import ShareSheet from "@/components/ui/ShareSheet";
import FadeInUp from "@/components/ui/FadeInUp";
import { useMemo, useRef } from "react";
import { SITE_URL } from "@/lib/site";

const colorMap: Record<string, string> = {
  teal: "var(--teal)",
  purple: "var(--purple)",
  beige: "var(--beige)",
};

const BlogPost = () => {
  const { slug } = useParams();
  // The listing page reads posts from the CMS while this page used to read the
  // hardcoded fallback file, so anything authored in the CMS dead-ended here
  // with "Story not found" and edits to an existing post never showed. Read the
  // same source, keeping the static list as a fallback for its legacy slugs.
  const { data: cmsBlog, loading: blogLoading } = useCMSList<any>('cms_blog_posts', [], {
    filter: { column: 'is_published', value: true },
  });

  const story = useMemo(() => {
    const fromCms = cmsBlog.find((p: any) => p.slug === slug);
    if (fromCms) {
      return {
        title: fromCms.title,
        slug: fromCms.slug,
        category: fromCms.category || 'Story',
        image: fromCms.image || '',
        published: fromCms.published_at || '',
        excerpt: fromCms.excerpt || '',
        body: fromCms.content || fromCms.excerpt || '',
        date: fromCms.published_at
          ? new Date(fromCms.published_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
          : '',
        author: fromCms.author || 'AGSWS Team',
        readTime: readTime(fromCms.content),
        color: 'teal',
      };
    }
    const sampleStory = stories.find((s) => s.slug === slug);
    return sampleStory && { ...sampleStory, image: '', published: sampleStory.date };
  }, [cmsBlog, slug]);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);

  useSEO(
    story?.title || (blogLoading ? "Story" : "Story Not Found"),
    story?.excerpt || "",
    story
      ? {
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: story.title,
            description: story.excerpt,
            author: { "@type": story.author.startsWith("AGSWS") ? "Organization" : "Person", name: story.author },
            datePublished: story.published || undefined,
            image: story.image || `${SITE_URL}/og-image.png`,
            articleSection: story.category,
            publisher: {
              "@type": "Organization",
              name: "AGSWS",
              logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
            },
            mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
          },
        }
      : undefined
  );

  const relatedStories = useMemo(() => {
    const pool = cmsBlog.length
      ? cmsBlog.map((p: any) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt || '', category: p.category || 'Story', color: 'teal', readTime: readTime(p.content) }))
      : stories;
    return pool.filter((s: any) => s.slug !== slug).slice(0, 3);
  }, [cmsBlog, slug]);
  const accent = colorMap[story?.color || "teal"] || "var(--teal)";

  if (!story) {
    // Still fetching: show nothing rather than flashing "not found" at a reader
    // whose post is about to arrive.
    if (blogLoading) {
      return <main id="main-content" className="min-h-screen" aria-busy="true" />;
    }
    return (
      <main id="main-content" className="min-h-screen flex items-center justify-center px-6 pt-[120px] pb-20">
        <div className="text-center max-w-[420px]">
          <h1 className="text-[26px] font-[800] text-[var(--dark)] mb-3">This story isn&rsquo;t here</h1>
          <p className="text-[14px] text-[var(--mid)] mb-7 leading-relaxed">
            It may have been unpublished or the link may be mistyped.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/blog" className="press inline-flex h-[46px] items-center justify-center rounded-full bg-[var(--teal)] px-6 text-[14px] font-[600] text-white">
              Browse all stories
            </Link>
            <Link to="/" className="press inline-flex h-[46px] items-center justify-center rounded-full border border-[var(--border-color)] px-6 text-[14px] font-[600] text-[var(--dark)]">
              Go home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" ref={containerRef}>
      {/* Reading progress */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-[var(--border-color)] z-[9999]">
        <motion.div className="h-full origin-left" style={{ width: scaleX, backgroundColor: accent }} />
      </div>

      {/* Hero */}
      <motion.section style={{ y: heroY }} className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--dark)] via-[#1A1D2E] to-[var(--teal-dark)] opacity-95" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="relative max-w-[720px] mx-auto px-6">
          <Link to="/blog" className="inline-flex items-center gap-2 text-white/50 text-[13px] font-[500] mb-6 hover:text-white/80 transition-colors">
            <ArrowLeft size={14} /> Back to Stories
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <span className="inline-block text-[11px] font-[600] uppercase tracking-[0.12em] px-3 py-1 rounded-full mb-4" style={{ backgroundColor: `${accent}20`, color: accent }}>{story.category}</span>
            <h1 className="text-[32px] lg:text-[44px] font-[800] text-white leading-[1.15] tracking-[-0.02em] mb-5">{story.title}</h1>
            <p className="text-white/60 text-[16px] leading-[1.7] mb-8">{story.excerpt}</p>
            <div className="flex items-center gap-5 text-[13px] text-white/40">
              <span className="flex items-center gap-1.5"><User size={13} /> {story.author}</span>
              {story.readTime && <span className="flex items-center gap-1.5"><Clock size={13} /> {story.readTime}</span>}
              {story.published && <time dateTime={story.published}>{new Date(story.published).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</time>}
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Article Body */}
      <section className="bg-[var(--white)] py-16 lg:py-24">
        <div className="max-w-[680px] mx-auto px-6">
          <FadeInUp>
            <div className="prose-custom">
              {story.image && (
                <img src={story.image} alt={story.title} className="mb-10 w-full rounded-[14px] object-cover" decoding="async" />
              )}
              {paragraphs(story.body).map((text, i) => (
                <p key={i} className={i === 0
                  ? "text-[18px] leading-[1.9] text-[var(--dark)] mb-8 first-letter:text-[52px] first-letter:font-[800] first-letter:float-left first-letter:mr-3 first-letter:mt-1"
                  : "text-[16.5px] leading-[1.85] text-[var(--mid)] mb-7"}>
                  {text}
                </p>
              ))}
            </div>
          </FadeInUp>

          {/* Donate CTA */}
          <FadeInUp delay={0.2}>
            <motion.div whileHover={{ scale: 1.01 }} className="bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] rounded-[14px] p-10 mt-16 text-center shadow-[var(--shadow-lg)] relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
              <div className="relative">
                <h2 className="text-[24px] font-[700] text-white mb-3 before:hidden">Support stories like this one</h2>
                <p className="text-white/60 text-[14px] mb-6">Your donation helps families with medical care and education.</p>
                <Link to="/donate/medical" className="inline-flex items-center gap-2 bg-[var(--yellow)] text-[var(--dark)] px-8 py-3.5 rounded-full font-[700] text-[14px] hover:shadow-[var(--shadow-yellow)] hover:scale-[1.03] transition-all">
                  Donate to this cause →
                </Link>
              </div>
            </motion.div>
          </FadeInUp>

          {/* Share */}
          <div className="flex items-center gap-3 mt-12 pt-8 border-t border-[var(--border-color)]">
            <span className="text-[13px] font-[600] text-[var(--mid)]">Share this story:</span>
            <ShareSheet title={story.title} text={story.excerpt} />
          </div>

        </div>
      </section>

      {/* Related Stories */}
      {relatedStories.length > 0 && <section className="bg-[var(--bg)] py-16 lg:py-24">
        <div className="max-w-[var(--container)] mx-auto px-6">
          <h2 className="text-[24px] font-[700] text-[var(--dark)] mb-8">More Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedStories.map((s, i) => (
              <FadeInUp key={s.slug} delay={i * 0.08}>
                <Link to={`/blog/${s.slug}`}>
                  <motion.div whileHover={{ y: -4 }} className="bg-[var(--white)] rounded-[12px] border border-[var(--border-color)] shadow-[var(--shadow-card)] p-6 h-full transition-all hover:shadow-[var(--shadow-lg)] group">
                    <span className="inline-block text-[10px] font-[600] uppercase tracking-[0.1em] px-2.5 py-1 rounded-full mb-3" style={{ backgroundColor: `${colorMap[s.color]}15`, color: colorMap[s.color] }}>{s.category}</span>
                    <h3 className="text-[16px] font-[700] text-[var(--dark)] mb-2 group-hover:text-[var(--teal)] transition-colors leading-snug">{s.title}</h3>
                    <p className="text-[13px] text-[var(--mid)] leading-[1.6] line-clamp-2">{s.excerpt}</p>
                    <p className="text-[11px] text-[var(--light)] mt-3">{s.readTime}</p>
                  </motion.div>
                </Link>
              </FadeInUp>
            ))}
          </div>
        </div>
      </section>}
    </main>
  );
};

export default BlogPost;
