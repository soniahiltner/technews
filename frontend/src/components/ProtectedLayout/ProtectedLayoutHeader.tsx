import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ProtectedLayoutActions } from "./ProtectedLayoutActions";

type ProtectedLayoutHeaderProps = {
  userName: string;
};

export function ProtectedLayoutHeader({ userName }: ProtectedLayoutHeaderProps) {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <header className="product-header">
      <Link className="product-brand" to="/" aria-label={t("backToHome")}>
        Tech<span>News</span>
      </Link>
      <nav className="product-nav" aria-label={t("mainNavigation")}>
        <Link to="/" aria-current={location.pathname === "/" ? "page" : undefined}>
          {t("home")}
        </Link>
        <Link
          to="/profile"
          aria-current={location.pathname === "/profile" ? "page" : undefined}
        >
          {t("profile")}
        </Link>
      </nav>
      <ProtectedLayoutActions userName={userName} />
    </header>
  );
}
