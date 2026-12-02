import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { changeLanguage } from "../i18n";
import { useLanguagePreference, type PreferredLanguage } from "../hooks/useLanguagePreference";

export function ProfilePage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const isSetup = searchParams.get("setup") === "language";
  const { language, isLoading, error, updateLanguage } = useLanguagePreference();
  const [selectedLanguage, setSelectedLanguage] = useState<PreferredLanguage>("es");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (!isLoading) setSelectedLanguage(language);
  }, [isLoading, language]);

  async function handleSave() {
    setStatusMessage("");
    const result = await updateLanguage(selectedLanguage);
    if (!result.ok) return;

    await changeLanguage(selectedLanguage);
    setStatusMessage(t("languageUpdated"));
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{isSetup ? t("languageSetup") : t("language")}</CardTitle>
        <CardDescription>
          {isSetup ? t("languageSetup") : "Elige el idioma de la interfaz y los resúmenes."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p>Cargando idioma...</p>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSave();
            }}
          >
            <div className="flex gap-6">
              <Label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="language"
                  value="es"
                  checked={selectedLanguage === "es"}
                  onChange={() => setSelectedLanguage("es")}
                />
                {t("spanish")}
              </Label>
              <Label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="language"
                  value="en"
                  checked={selectedLanguage === "en"}
                  onChange={() => setSelectedLanguage("en")}
                />
                {t("english")}
              </Label>
            </div>
            <Button type="submit">{t("saveLanguage")}</Button>
            {(error || statusMessage) && (
              <p role="status">{error || statusMessage}</p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
