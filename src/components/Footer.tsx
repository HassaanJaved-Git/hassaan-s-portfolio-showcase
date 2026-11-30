import { ArrowUp } from "lucide-react";
import { t, useLanguage } from "../i18n";

const Footer = () => {
  useLanguage();
  return (
    <footer className="relative">
      <div className="shell">
        <div className="rule" />
        <div className="flex flex-col gap-4 py-8 text-[0.92rem] text-fg-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} · {t("footer.designedBy")}
          </p>
          <a href="#top" className="inline-flex items-center gap-1.5 font-semibold text-fg transition-colors hover:text-curing">
            {t("footer.top")}
            <ArrowUp size={16} strokeWidth={2.2} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
