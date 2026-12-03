import { useEffect, useState } from "react";
import { changeLanguage } from "../i18n";

export type PreferredLanguage = "es" | "en";

const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";

export function useLanguagePreference() {
  const [language, setLanguage] = useState<PreferredLanguage>("es");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadLanguage() {
      try {
        const response = await fetch(`${backendUrl}/api/preferences/language`, {
          credentials: "include",
        });
        if (!response.ok) throw new Error("Could not load language.");

        const data = (await response.json()) as { language?: PreferredLanguage };
        if (!cancelled && (data.language === "es" || data.language === "en")) {
          setLanguage(data.language);
          await changeLanguage(data.language);
        }
      } catch {
        if (!cancelled) setError("No se pudo cargar el idioma.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadLanguage();
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateLanguage(nextLanguage: PreferredLanguage) {
    setError("");
    const response = await fetch(`${backendUrl}/api/preferences/language`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: nextLanguage }),
    });

    if (!response.ok) {
      setError("No se pudo actualizar el idioma.");
      return { ok: false };
    }

    const data = (await response.json()) as { language: PreferredLanguage };
    setLanguage(data.language);
    await changeLanguage(data.language);
    return { ok: true };
  }

  return { language, isLoading, error, updateLanguage };
}
