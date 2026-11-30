import { useRef } from "react";
import { t, useLanguage } from "../i18n";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneState } from "../three/sceneState";
import { drawSearchFrame, siteImage, SEARCH_W, SEARCH_H, SEARCH_QUERY } from "@/lib/searchRecording";

/**
 * About. On wide screens the section is tall and its text stays pinned while the 3D browser
 * plays a scroll-scrubbed search for the live site. Phones get the same frames in a canvas.
 */
const AboutSection = () => {
  useLanguage();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          sceneState.aboutProgress = self.progress;
        },
      });

      const el = canvas.current;
      if (!el) return;
      const ctx = el.getContext("2d");
      if (!ctx) return;
      let last = 0;
      const draw = (p: number) => drawSearchFrame(ctx, p, siteImage());
      siteImage(() => draw(last));
      draw(0);
      ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        end: "bottom 10%",
        onUpdate: (self) => {
          last = self.progress;
          draw(last);
        },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" data-stage="3" className="relative py-24 lg:min-h-[220vh] lg:py-0">
      <div className="shell lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
        <div className="max-w-[40rem] lg:max-w-[40%]">
          <h2 className="heading text-[clamp(2.6rem,6vw,4.75rem)] text-fg">{t("about.heading")}</h2>
          <p className="mt-8 text-[clamp(1.25rem,1.9vw,1.6rem)] font-semibold leading-[1.35] tracking-[-0.015em] text-fg">
            {t("about.p1")}
          </p>

          {/* phones: the search recording plays here instead of on the 3D browser */}
          <div className="mt-8 overflow-hidden rounded-[14px] border border-fg/10 bg-ground-surface shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)] lg:hidden">
            <canvas
              ref={canvas}
              width={SEARCH_W}
              height={SEARCH_H}
              className="block aspect-[16/10] w-full"
              role="img"
              aria-label={`${t("about.searchLabel")} ${SEARCH_QUERY}`}
            />
          </div>

          <p className="mt-6 max-w-[56ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("about.p2")}</p>
          <p className="mt-4 max-w-[56ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("about.p3")}</p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
