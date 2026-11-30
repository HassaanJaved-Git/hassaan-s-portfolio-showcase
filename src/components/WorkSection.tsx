import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { t, useLanguage } from "../i18n";
import { projects } from "../data/profile";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneState } from "../three/sceneState";
import { cn } from "@/lib/utils";

const WorkSection = () => {
  useLanguage();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const blocks = gsap.utils.toArray<HTMLElement>("[data-project]");
      blocks.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => {
            if (self.isActive) {
              sceneState.activeProject = i;
              setActive(i);
            }
          },
          // scrolling through a project plays its screen recording
          onUpdate: (self) => {
            if (sceneState.activeProject === i) sceneState.projectProgress = Math.min(1, self.progress * 1.15);
          },
        });
      });

      // Phones: the tall capture scrolls inside its frame as the row passes.
      gsap.utils.toArray<HTMLElement>("[data-recording]").forEach((box) => {
        const img = box.querySelector("img")!;
        gsap.to(img, {
          yPercent: () => -(1 - box.clientHeight / Math.max(img.clientHeight, 1)) * 100,
          ease: "none",
          scrollTrigger: { trigger: box, start: "top 85%", end: "bottom 15%", scrub: 0.6, invalidateOnRefresh: true },
        });
        img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (sceneState.reducedMotion || document.visibilityState === "hidden") return;
        blocks.forEach((el) => {
          gsap.from(el.querySelectorAll("[data-rise]"), {
            y: 36,
            opacity: 0,
            duration: 1.1,
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 78%" },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" data-stage="1" className="relative pt-24 lg:pt-32">
      <div className="shell">
        <div className="max-w-[40rem] lg:max-w-[42%]">
          <h2 className="heading text-[clamp(2.6rem,6vw,4.75rem)] text-fg">{t("work.heading")}</h2>
          <p className="mt-5 max-w-[42ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("work.intro")}</p>
        </div>

        <ol className="mt-16 lg:mt-8">
          {projects.map((p, i) => (
            <li
              key={p.id}
              data-project
              className={cn(
                "flex flex-col justify-center border-t border-fg/10 py-14 transition-opacity duration-700 lg:min-h-[88vh] lg:max-w-[40%] lg:border-0 lg:py-0",
                active === i ? "lg:opacity-100" : "lg:opacity-[0.28]",
              )}
            >
              {/* phones and small screens: the 3D rig is off stage, so the work carries its own visual */}
              <div className="mb-8 lg:hidden">
                {p.screens ? (
                  <div className="grid grid-cols-3 gap-3">
                    {p.screens.map((src, k) => (
                      <img
                        key={src}
                        src={src}
                        alt={`${p.title} app screen ${k + 1}`}
                        loading="lazy"
                        className="aspect-[9/19.5] w-full rounded-[14px] border border-fg/10 object-cover shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]"
                      />
                    ))}
                  </div>
                ) : p.scroll ? (
                  <div
                    data-recording
                    className="relative aspect-[16/10] overflow-hidden rounded-[14px] border border-fg/10 bg-ground-surface shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]"
                  >
                    <img src={p.scroll} alt={`${p.title} website, scrolling`} loading="lazy" className="absolute inset-x-0 top-0 w-full" />
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-[14px] border border-fg/10 bg-ground-surface shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]">
                    <img src={p.screen} alt={`${p.title} screen`} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                  </div>
                )}
              </div>

              <div data-rise className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.92rem] font-medium text-fg-soft">
                <span>{t(p.kindKey)}</span>
                {p.visualNoteKey && <span className="text-fg-soft/80">· {t(p.visualNoteKey)}</span>}
                {p.live ? (
                  <span className="flex items-center gap-2 text-fg">
                    <span className="live-dot" aria-hidden />
                    {t("work.live")}
                  </span>
                ) : (
                  <span>{t("work.sourceOnly")}</span>
                )}
              </div>

              <h3 data-rise className="heading mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)] text-fg">
                {p.title}
              </h3>

              <p data-rise className="mt-5 max-w-[52ch] text-[1.04rem] leading-relaxed text-fg-soft">
                {t(p.descriptionKey)}
              </p>

              <p data-rise className="mt-6 text-[0.95rem] font-semibold text-fg">
                <bdi dir="ltr">{p.stack.join("  ·  ")}</bdi>
              </p>

              <ul data-rise className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[1rem] font-semibold text-curing"
                    >
                      <span className="underline decoration-curing/30 underline-offset-[0.25em] transition-colors group-hover:decoration-curing">
                        {l.label}
                      </span>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={2.2}
                        aria-hidden
                        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default WorkSection;
