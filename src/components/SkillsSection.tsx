import { useRef, useState } from "react";
import { t, useLanguage } from "../i18n";
import { capabilities } from "../data/profile";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneState } from "../three/sceneState";
import { cn } from "@/lib/utils";

/**
 * The stack: five layers, top to bottom. Scrolling, hovering or pressing a layer pulls the
 * matching plate out of the 3D stack and opens its contents here.
 */
const SkillsSection = () => {
  useLanguage();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  const select = (i: number) => {
    sceneState.activeSkill = i;
    setActive(i);
  };

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-skill]").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 65%",
          end: "bottom 65%",
          onToggle: (self) => self.isActive && select(i),
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" data-stage="2" className="relative py-24 lg:py-40">
      <div className="shell">
        <div className="max-w-[40rem] lg:max-w-[44%]">
          <h2 className="heading text-[clamp(2.6rem,6vw,4.75rem)] text-fg">{t("skills.heading")}</h2>
          <p className="mt-5 max-w-[44ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("skills.intro")}</p>

          <ol className="mt-12 flex flex-col gap-2 lg:mt-16">
            {capabilities.map((c, i) => {
              const on = active === i;
              return (
                <li key={c.code} data-skill className="lg:min-h-[24vh] lg:first:min-h-0">
                  <button
                    type="button"
                    onPointerEnter={() => select(i)}
                    onFocus={() => select(i)}
                    onClick={() => select(i)}
                    aria-expanded={on}
                    className={cn(
                      "group grid w-full grid-cols-[4.25rem_1fr] items-start gap-x-4 rounded-2xl border p-5 text-start transition-[background-color,border-color,opacity] duration-500 sm:p-6",
                      on
                        ? "border-curing-fill/40 bg-ground-surface/80"
                        : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-9 items-center justify-center rounded-lg border text-[0.8rem] font-extrabold tracking-[0.06em] transition-colors duration-500",
                        on ? "border-curing-fill bg-curing-fill text-white" : "border-fg/20 text-fg-soft",
                      )}
                      aria-hidden
                    >
                      {c.code}
                    </span>
                    <span className="block">
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="text-[1.45rem] font-bold tracking-[-0.02em] text-fg">{t(c.titleKey)}</span>
                        <span className="shrink-0 text-[0.82rem] font-semibold text-fg-soft">
                          {t("skills.layer")} {i + 1}/{capabilities.length}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out",
                          on ? "mt-4 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <span className="flex flex-wrap gap-2 overflow-hidden" dir="ltr">
                          {c.items.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-fg/15 bg-ground/60 px-3 py-1.5 text-[0.9rem] font-medium text-fg"
                            >
                              {item}
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
