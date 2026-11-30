import { useRef } from "react";
import { ArrowDown, ArrowDownToLine } from "lucide-react";
import { t, useLanguage } from "../i18n";
import { profile } from "../data/profile";
import { gsap, useGSAP } from "@/lib/gsap";
import { sceneState } from "../three/sceneState";

const HeroSection = () => {
  useLanguage();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // A page opened in a background tab gets no animation frames: show content at once.
      if (document.visibilityState === "hidden" || sceneState.reducedMotion) {
        sceneState.intro = 1;
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-line]", { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.15)
          .to(sceneState, { intro: 1, duration: 2.2, ease: "expo.out" }, 0.25)
          .from("[data-fade]", { opacity: 0, y: 18, filter: "blur(6px)", duration: 1, stagger: 0.08 }, 0.55);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        sceneState.intro = 1;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" data-stage="0" className="relative flex min-h-[100svh] flex-col">
      <div className="shell flex flex-1 flex-col justify-end pb-14 pt-[46svh] md:justify-center md:pb-0 md:pt-24">
        <div className="max-w-[34rem] md:max-w-[38%]">
          <h1 className="display text-[clamp(3.4rem,8.4vw,6rem)] text-fg">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-line className="block">Hassaan</span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-line className="block">Javed</span>
            </span>
          </h1>

          <p data-fade className="mt-6 text-[clamp(1.15rem,1.7vw,1.45rem)] font-semibold leading-snug tracking-[-0.01em] text-fg">
            {t("hero.role")}
          </p>
          <p data-fade className="mt-3 max-w-[34ch] text-[1.06rem] leading-relaxed text-fg-soft">
            {t("hero.line")}
          </p>

          <div data-fade className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn-primary">
              {t("hero.seeWork")}
              <ArrowDown size={18} strokeWidth={2.2} aria-hidden />
            </a>
            <a href={profile.cv} download className="btn-quiet">
              <ArrowDownToLine size={18} strokeWidth={2.2} aria-hidden />
              {t("hero.cv")}
            </a>
          </div>

          <p data-fade className="mt-8 flex items-center gap-3 text-[0.92rem] font-medium text-fg">
            <span className="live-dot" aria-hidden />
            {t("hero.status")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
