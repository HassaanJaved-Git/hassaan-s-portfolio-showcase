import { useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import WorkSection from "../components/WorkSection";
import SkillsSection from "../components/SkillsSection";
import AboutSection from "../components/AboutSection";
import ContactSection from "../components/ContactSection";
import Footer from "../components/Footer";
import SceneHost from "../three/SceneHost";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneState } from "../three/sceneState";
import { startSmoothScroll, stopSmoothScroll, scrollToTarget } from "@/lib/smoothScroll";

type SectionId = "top" | "work" | "skills" | "about" | "contact";

/** Drives sceneState.stage from scroll: each section eases the 3D rig into its pose. */
function useStageScroll(scope: React.RefObject<HTMLElement>) {
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-stage]").forEach((el) => {
        const i = Number(el.dataset.stage);
        if (i === 0) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          end: "top 20%",
          onUpdate: (self) => {
            sceneState.stage = i - 1 + self.progress;
          },
          onLeave: () => {
            sceneState.stage = i;
          },
          onLeaveBack: () => {
            sceneState.stage = i - 1;
          },
        });
      });
    },
    { scope },
  );
}

const Home = ({ section }: { section?: SectionId }) => {
  const root = useRef<HTMLDivElement>(null);
  useStageScroll(root);

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  useEffect(() => {
    if (!section || section === "top") {
      scrollToTarget(0, true);
      return;
    }
    const el = document.getElementById(section);
    if (el) {
      const id = window.setTimeout(() => scrollToTarget(el), 60);
      return () => window.clearTimeout(id);
    }
  }, [section]);

  return (
    <div ref={root} className="relative isolate overflow-x-clip">
      {/* curing lamp: a cool pool of light where the 3D rig sits */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(42% 55% at 70% 40%, hsl(226 80% 30% / 0.55) 0%, transparent 70%), radial-gradient(30% 40% at 78% 70%, hsl(36 60% 40% / 0.10) 0%, transparent 70%), radial-gradient(120% 90% at 50% 0%, hsl(var(--ground-deep)) 0%, hsl(var(--ground)) 70%)",
        }}
      />
      <SceneHost />
      <Navbar />
      <main className="relative">
        <HeroSection />
        <WorkSection />
        <SkillsSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
