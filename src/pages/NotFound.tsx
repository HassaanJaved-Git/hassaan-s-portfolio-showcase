import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { t, useLanguage } from "../i18n";

const NotFound = () => {
  const location = useLocation();
  useLanguage();

  useEffect(() => {
    console.error("404: no route for", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-[100svh] items-center bg-ground">
      <div className="shell">
        <p className="display text-[clamp(5rem,16vw,11rem)] text-fg/10" aria-hidden>
          404
        </p>
        <h1 className="heading -mt-4 text-[clamp(2rem,4vw,3.25rem)] text-fg">{t("notFound.message")}</h1>
        <Link to="/" className="btn-primary mt-8">
          <ArrowLeft size={18} aria-hidden />
          {t("notFound.linkText")}
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
