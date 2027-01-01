import { lazy, Suspense } from "react";
import { useSEO } from "@/hooks/useSEO";
import HeroSection from "@/components/sections/HeroSection";

// The hero fills the first screen, so it ships in the entry bundle and paints
// first. The rest starts downloading the moment this module runs (it does not
// wait for a scroll) and lands below the fold.
const load = () => import("@/components/sections/HomeSections");
if (window.location.pathname === "/") load();
const HomeSections = lazy(load);

const Home = () => {
  useSEO("Home", "AGSWS — Medical aid, education, and emergency care for families in Kolkata.");

  return (
    <main id="main-content">
      <HeroSection />
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <HomeSections />
      </Suspense>
    </main>
  );
};

export default Home;
