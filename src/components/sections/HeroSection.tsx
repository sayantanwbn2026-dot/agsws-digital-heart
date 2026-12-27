import { useEffect, useRef, type CSSProperties } from "react";
import { LOGO_COLORS as C, LOGO_PATHS as P, LOGO_VIEWBOX } from "@/components/brand/logoPaths";
import { useBrand } from "@/hooks/useBrand";
import "./hero-section.css";

/**
 * Home hero: the emblem, animated, filling exactly one viewport.
 *
 * The hands open, the parent figure rises out of them, the two children swing
 * in to the embrace, and from then on the family floats gently above the palms.
 * All of it is CSS on vector layers (hero-section.css), so the finished logo is
 * what renders if animation is unavailable or the visitor prefers less motion.
 */
const HeroSection = () => {
  const ref = useRef<HTMLElement>(null);
  const { name, descriptor, location } = useBrand();

  // The idle float runs forever; stop it while the hero is scrolled away.
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-away", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const letters = name.length;
  let index = 0;

  return (
    <section ref={ref} className="hero">
      <div className="hero-stage" aria-hidden="true">
        <div className="hero-glow" />

        <svg className="hero-rings" viewBox="-100 -100 200 200" focusable="false">
          <circle className="hero-ring hero-ring-outer" r="98" pathLength={1} />
          <circle className="hero-ring hero-ring-mid" r="85" pathLength={1} />
          <circle className="hero-ring hero-ring-inner" r="72" pathLength={1} />
          <circle className="hero-ripple" r="72" />
          {/* 144° arc across the top of the outer ring */}
          <g className="hero-arc-sway">
            <path className="hero-arc" d="M-93.2 -30.28A98 98 0 0 1 93.2 -30.28" pathLength={1} />
          </g>
        </svg>

        <svg className="hero-emblem" viewBox={LOGO_VIEWBOX} focusable="false">
          <g className="hero-cradle-left"><path className="hero-hand-left" fill={C.hands} d={P.handLeft} /></g>
          <g className="hero-cradle-right"><path className="hero-hand-right" fill={C.hands} d={P.handRight} /></g>

          <g className="hero-float">
            <g className="hero-parent">
              <path fill={C.parent} d={P.parentBody} />
              <g className="hero-nod"><path className="hero-head hero-head-parent" fill={C.parent} d={P.parentHead} /></g>
            </g>
            <g className="hero-sway-left">
              <g className="hero-child-left">
                <path fill={C.left} d={P.leftBody} />
                <path className="hero-head hero-head-left" fill={C.left} d={P.leftHead} />
              </g>
            </g>
            <g className="hero-sway-right">
              <g className="hero-child-right">
                <path fill={C.right} d={P.rightBody} />
                <path className="hero-head hero-head-right" fill={C.right} d={P.rightHead} />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="hero-title">
        <h1 className="hero-name" aria-label={name}>
          {name.split(/\s+/).map((word, w) => (
            <span key={w} className="hero-word" aria-hidden="true">
              {word.split("").map((ch, c) => {
                // Letters start spread out and draw together from the centre.
                const offset = index++ - (letters - 1) / 2;
                return (
                  <span key={c} className="hero-letter" style={{ "--o": offset } as CSSProperties}>{ch}</span>
                );
              })}
            </span>
          ))}
        </h1>
        {(descriptor || location) && (
          <p className="hero-descriptor">
            {[descriptor, location].filter(Boolean).join("  ·  ")}
          </p>
        )}
      </div>

      <div className="hero-cue" aria-hidden="true">
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
};

export default HeroSection;
