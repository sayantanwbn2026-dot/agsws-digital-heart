import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LOGO_COLORS as C, LOGO_PATHS as P, LOGO_VIEWBOX } from "@/components/brand/logoPaths";
import { useBrand } from "@/hooks/useBrand";
import "./hero-section.css";

/**
 * Home hero: the emblem, animated, filling exactly one viewport.
 *
 * A point of light gathers in cupped hands. They open, it bursts, and the family
 * springs out of it: the parent rises, the children spiral in to the embrace.
 * From then on they float above the palms, lean toward the pointer, and hop when
 * tapped.
 *
 * Every moving part is its own HTML layer and only ever changes `transform` or
 * `opacity`, so the GPU moves finished pictures instead of the browser redrawing
 * the logo each frame. Timings live in hero-section.css. Without animation (or
 * with reduced motion) what renders is simply the finished logo.
 */

const COLORS = [C.left, C.parent, C.right, "#F2B705"];

/** Sparks thrown by the burst: evenly fanned, varied in reach, size and timing. */
const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  "--a": `${(i * 360) / 22 + (i % 3) * 5}deg`,
  "--r": 0.46 + ((i * 7) % 10) * 0.034,
  "--s": `${5 + ((i * 5) % 7)}px`,
  "--t": `${((i * 3) % 5) * 0.03}s`,
  background: COLORS[i % COLORS.length],
}) as CSSProperties);

/** Motes of light that keep drifting up out of the palms. */
const MOTES = Array.from({ length: 12 }, (_, i) => ({
  "--x": ((i * 37) % 100) / 100 - 0.5,
  "--s": `${4 + ((i * 3) % 5)}px`,
  "--t": `${i * 0.62}s`,
  "--w": i % 2 ? 1 : -1,
  background: COLORS[(i * 3) % COLORS.length],
}) as CSSProperties);

const Art = ({ className, children }: { className?: string; children: ReactNode }) => (
  <svg className={className} viewBox={LOGO_VIEWBOX} focusable="false">{children}</svg>
);

const HeroSection = () => {
  const ref = useRef<HTMLElement>(null);
  const familyRef = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(0);
  const { name, descriptor, location } = useBrand();

  // The idle motion runs forever; stop it while the hero is scrolled away.
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-away", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Depth: layers follow the pointer by different amounts, easing after it. The
  // loop runs only until everything has caught up, then stops.
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]")).map((node) => ({
      node, depth: Number(node.dataset.depth),
    }));
    const tilt = el.querySelector<HTMLElement>(".hero-tilt")!;
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, last = 0;

    const step = (now: number) => {
      // Same glide at 60 or 120 frames a second.
      const k = 1 - Math.exp(-Math.min(now - last, 50) / 130);
      last = now;
      x += (tx - x) * k;
      y += (ty - y) * k;
      layers.forEach(({ node, depth }) => {
        node.style.transform = `translate3d(${(x * depth).toFixed(2)}px, ${(y * depth).toFixed(2)}px, 0)`;
      });
      tilt.style.transform = `rotateX(${(-y * 5).toFixed(3)}deg) rotateY(${(x * 7).toFixed(3)}deg)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const follow = (nx: number, ny: number) => {
      tx = nx; ty = ny;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    };
    const onMove = (e: PointerEvent) =>
      follow((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const onLeave = () => follow(0, 0);

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  const celebrate = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setBurst((n) => n + 1);
    familyRef.current?.animate?.(
      [
        { transform: "none", easing: "cubic-bezier(.3,0,.5,1)" },
        { transform: "translateY(2.5%) scale(1.03, .95)", offset: 0.16, easing: "cubic-bezier(.2,.7,.3,1)" },
        { transform: "translateY(-9%) scale(.985, 1.03)", offset: 0.48, easing: "cubic-bezier(.6,0,.7,.4)" },
        { transform: "translateY(1%) scale(1.015, .98)", offset: 0.8, easing: "cubic-bezier(.3,0,.3,1)" },
        { transform: "none" },
      ],
      { duration: 900 },
    );
  };

  const letters = name.length;
  let index = 0;

  return (
    <section ref={ref} className="hero">
      <div className="hero-stage" aria-hidden="true" onClick={celebrate}>
        <div className="hero-tilt">
          <div className="hero-layer" data-depth="-10"><div className="hero-glow" /></div>

          <div className="hero-layer" data-depth="-16">
            <svg className="hero-rings" viewBox="-100 -100 200 200" focusable="false">
              <circle className="hero-ring hero-ring-outer" r="98" pathLength={1} />
              <circle className="hero-ring hero-ring-mid" r="85" pathLength={1} />
              <circle className="hero-ring hero-ring-inner" r="72" pathLength={1} />
            </svg>
            <div className="hero-pulse" />
            <div className="hero-pulse hero-pulse-late" />
            <div className="hero-orbits">
              <div className="hero-orbit hero-orbit-outer"><i /><i /></div>
              <div className="hero-orbit hero-orbit-mid"><i /><i /></div>
              <div className="hero-orbit hero-orbit-inner"><i /></div>
            </div>
          </div>

          <div className="hero-emblem">
            <div className="hero-layer" data-depth="5">
              <div className="hero-cradle hero-cradle-left"><Art className="hero-hand-left"><path fill={C.hands} d={P.handLeft} /></Art></div>
              <div className="hero-cradle hero-cradle-right"><Art className="hero-hand-right"><path fill={C.hands} d={P.handRight} /></Art></div>
            </div>

            <div className="hero-motes">{MOTES.map((style, i) => <i key={i} style={style} />)}</div>
            <div className="hero-seed" />

            <div className="hero-layer" data-depth="18">
              <div className="hero-layer" ref={familyRef}>
                <div className="hero-layer hero-float">
                  <Art className="hero-parent"><path fill={C.parent} d={P.parentBody} /></Art>
                  <div className="hero-layer hero-nod">
                    <Art className="hero-head-parent"><path fill={C.parent} d={P.parentHead} /></Art>
                  </div>
                  <div className="hero-layer hero-sway-left">
                    <Art className="hero-child-left">
                      <path fill={C.left} d={P.leftBody} />
                      <path className="hero-head hero-head-left" fill={C.left} d={P.leftHead} />
                    </Art>
                  </div>
                  <div className="hero-layer hero-sway-right">
                    <Art className="hero-child-right">
                      <path fill={C.right} d={P.rightBody} />
                      <path className="hero-head hero-head-right" fill={C.right} d={P.rightHead} />
                    </Art>
                  </div>
                </div>
              </div>
            </div>

            {/* A new key restarts the burst when the emblem is tapped. */}
            <div key={burst} className={burst ? "hero-burst is-again" : "hero-burst"}>
              <b />
              {SPARKS.map((style, i) => <i key={i} style={style} />)}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-title">
        <h1 className="hero-name" aria-label={name}>
          {name.split(/\s+/).map((word, w) => (
            <span key={w} className="hero-word" aria-hidden="true">
              {word.split("").map((ch, c) => {
                // The name assembles outward from its centre.
                const offset = index++ - (letters - 1) / 2;
                return (
                  <span
                    key={c}
                    className="hero-letter"
                    style={{ "--o": offset, "--d": Math.abs(offset) } as CSSProperties}
                  >{ch}</span>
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
