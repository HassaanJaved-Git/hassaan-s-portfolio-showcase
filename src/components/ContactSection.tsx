import { useState } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, Copy } from "lucide-react";
import { t, useLanguage } from "../i18n";
import { profile } from "../data/profile";

const ContactSection = () => {
  useLanguage();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section id="contact" data-stage="4" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <div className="shell">
        <div className="max-w-[46rem] lg:max-w-[52%]">
          <h2 className="heading text-[clamp(2.4rem,5.4vw,4.4rem)] text-fg">{t("contact.heading")}</h2>
          <p className="mt-5 max-w-[42ch] text-[1.1rem] leading-relaxed text-fg-soft">{t("contact.paragraph")}</p>

          <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-3" dir="ltr">
            <a
              href={`mailto:${profile.email}`}
              className="break-all text-[clamp(1.35rem,3.2vw,2.5rem)] font-extrabold tracking-[-0.03em] text-curing underline decoration-curing/25 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-curing"
            >
              {profile.email}
            </a>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-fg/15 px-4 text-[0.88rem] font-semibold text-fg transition-colors hover:border-fg/50"
            >
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              <span aria-live="polite">{copied ? t("contact.copied") : t("contact.copy")}</span>
            </button>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a href={profile.cv} download className="btn-primary">
              <ArrowDownToLine size={18} strokeWidth={2.2} aria-hidden />
              {t("contact.cv")}
            </a>
            <div className="flex items-center gap-6 text-[1rem] font-semibold">
              <span className="text-fg-soft">{t("contact.elsewhere")}</span>
              {[
                { label: "LinkedIn", href: profile.linkedin },
                { label: "GitHub", href: profile.github },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-fg transition-colors hover:text-curing"
                >
                  {l.label}
                  <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
