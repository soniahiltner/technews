import { ProtectedLayoutActions } from "./ProtectedLayoutActions";
import { useTranslation } from "react-i18next";

type ProtectedLayoutHeaderProps = {
  userName: string;
};

export function ProtectedLayoutHeader({ userName }: ProtectedLayoutHeaderProps) {
  const { t } = useTranslation();
  return (
    <nav className="top-nav" aria-label={t("mainNavigation")}>
      <span>{t("hello")}, {userName}</span>
      <ProtectedLayoutActions />
    </nav>
  );
}
