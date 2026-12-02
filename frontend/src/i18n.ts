import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  es: {
    translation: {
      profile: "Perfil",
      language: "Idioma",
      spanish: "Español",
      english: "English",
      saveLanguage: "Guardar idioma",
      languageUpdated: "Idioma actualizado.",
      languageError: "No se pudo actualizar el idioma.",
      languageSetup: "Elige el idioma de tus resúmenes",
      homeDescription: "Has iniciado sesión correctamente.",
      backendUp: "Backend disponible",
      backendChecking: "Comprobando backend...",
      backendDown: "Backend no disponible. Verifica que el servidor backend esté arrancado.",
    },
  },
  en: {
    translation: {
      profile: "Profile",
      language: "Language",
      spanish: "Español",
      english: "English",
      saveLanguage: "Save language",
      languageUpdated: "Language updated.",
      languageError: "The language could not be updated.",
      languageSetup: "Choose the language for your digests",
      homeDescription: "You have signed in successfully.",
      backendUp: "Backend available",
      backendChecking: "Checking backend...",
      backendDown: "Backend unavailable. Verify that the backend server is running.",
    },
  },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("technews-language") ?? "es",
  fallbackLng: "es",
  interpolation: { escapeValue: false },
});

export async function changeLanguage(language: "es" | "en") {
  await i18n.changeLanguage(language);
  localStorage.setItem("technews-language", language);
  document.documentElement.lang = language;
}

export default i18n;
