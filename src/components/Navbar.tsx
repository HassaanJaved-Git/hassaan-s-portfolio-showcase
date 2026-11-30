import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowDownToLine, Menu, X } from "lucide-react";
import { t, useLanguage, availableLanguages, languageNames } from "../i18n";
import { profile } from "../data/profile";
import { cn } from "@/lib/utils";

const links = [
  { key: "nav.work", to: "/projects" },
  { key: "nav.skills", to: "/skills" },
  { key: "nav.about", to: "/about" },
  { key: "nav.contact", to: "/contact" },
];

function LanguageSwitch({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div role="group" aria-label={t("nav.language")} className={cn("flex rounded-full border border-fg/15 p-0.5", className)}>
      {availableLanguages.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLanguage(l)}
          aria-pressed={language === l}
          className={cn(
            "h-8 rounded-full px-3 text-[0.8rem] font-semibold transition-colors duration-200",
            language === l ? "bg-fg text-ground" : "text-fg-soft hover:text-fg",
          )}
        >
          {languageNames[l]}
        </button>
      ))}
    </div>
  );
}

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
        scrolled || open ? "bg-ground/90 shadow-[0_1px_0_hsl(var(--fg)/0.08)] backdrop-blur-md" : "",
      )}
    >
      <nav className="shell flex h-16 items-center justify-between lg:h-20" aria-label="Primary">
        <Link to="/" className="text-[1.05rem] font-extrabold tracking-[-0.02em] text-fg">
          Hassaan Javed
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className={cn(
                    "link-ink text-[0.95rem] font-medium",
                    pathname === l.to ? "text-curing" : "text-fg",
                  )}
                >
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageSwitch />
          <a href={profile.cv} download className="btn-quiet h-10 px-4 text-[0.88rem]">
            <ArrowDownToLine size={16} strokeWidth={2.2} aria-hidden />
            {t("nav.cv")}
          </a>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 rounded-full px-3 text-[0.95rem] font-semibold text-fg md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          {open ? t("nav.close") : t("nav.menu")}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="h-[calc(100svh-4rem)] overflow-y-auto bg-ground md:hidden">
          <ul className="shell flex flex-col pt-6">
            {links.map((l) => (
              <li key={l.to} className="border-b border-fg/10">
                <Link to={l.to} className="heading block py-5 text-[2.4rem] text-fg">
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="shell mt-8 flex flex-wrap items-center gap-4">
            <a href={profile.cv} download className="btn-primary">
              <ArrowDownToLine size={18} aria-hidden />
              {t("hero.cv")}
            </a>
            <LanguageSwitch />
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
