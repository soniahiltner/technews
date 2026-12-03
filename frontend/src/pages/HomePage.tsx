import { BackendStatus } from "../components/BackendStatus";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { useTranslation } from "react-i18next";

export function HomePage() {
  const backendHealth = useBackendHealth();
  const { t } = useTranslation();

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>TechNews</CardTitle>
        <CardDescription>{t("homeDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <BackendStatus health={backendHealth} />
      </CardContent>
    </Card>
  );
}
