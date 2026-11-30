import { t, useLanguage } from "../i18n";

const AboutSection = () => {
  useLanguage();
  return (
    <section id="about" data-stage="3" className="relative py-24 lg:flex lg:min-h-[100svh] lg:items-center lg:py-32">
      <div className="shell">
        <div className="max-w-[40rem] lg:max-w-[40%]">
          <h2 className="heading text-[clamp(2.6rem,6vw,4.75rem)] text-fg">{t("about.heading")}</h2>
          <p className="mt-8 text-[clamp(1.25rem,1.9vw,1.6rem)] font-semibold leading-[1.35] tracking-[-0.015em] text-fg">
            {t("about.p1")}
          </p>
          <p className="mt-6 max-w-[56ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("about.p2")}</p>
          <p className="mt-4 max-w-[56ch] text-[1.06rem] leading-relaxed text-fg-soft">{t("about.p3")}</p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
