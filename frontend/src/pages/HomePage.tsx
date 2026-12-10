import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { useTranslation } from "react-i18next";

export function HomePage() {
  const { t } = useTranslation();

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>TechNews</CardTitle>
        <CardDescription>{t("homeDescription")}</CardDescription>
      </CardHeader>
      <CardContent />
    </Card>
  );
}
