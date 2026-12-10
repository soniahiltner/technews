import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ProfilePage } from "./ProfilePage";

const mocks = vi.hoisted(() => ({
  save: vi.fn(),
  setLanguage: vi.fn(),
  setFrequency: vi.fn(),
  setPrimaryCategoryId: vi.fn(),
  toggleCategory: vi.fn(),
  requestDeletion: vi.fn(),
}));

vi.mock("../hooks/useOnboardingPreferences", () => ({
  useOnboardingPreferences: () => ({
    preferences: {
      isComplete: true,
      completedAt: null,
      language: "es",
      frequency: "daily",
      categoryIds: [
        "inteligencia-artificial",
        "desarrollo-software",
        "ciberseguridad",
      ],
      primaryCategoryId: "inteligencia-artificial",
      categories: [
        {
          id: "inteligencia-artificial",
          name: "Inteligencia artificial",
          slug: "inteligencia-artificial",
          description: "IA",
        },
        {
          id: "desarrollo-software",
          name: "Desarrollo de software",
          slug: "desarrollo-software",
          description: "Software",
        },
        {
          id: "ciberseguridad",
          name: "Ciberseguridad",
          slug: "ciberseguridad",
          description: "Seguridad",
        },
      ],
    },
    language: "es",
    setLanguage: mocks.setLanguage,
    frequency: "daily",
    setFrequency: mocks.setFrequency,
    categoryIds: [
      "inteligencia-artificial",
      "desarrollo-software",
      "ciberseguridad",
    ],
    primaryCategoryId: "inteligencia-artificial",
    setPrimaryCategoryId: mocks.setPrimaryCategoryId,
    toggleCategory: mocks.toggleCategory,
    isLoading: false,
    isSaving: false,
    error: "",
    save: mocks.save,
  }),
}));

vi.mock("../hooks/useDeliveryPreferences", () => ({
  useDeliveryPreferences: () => ({
    preferences: {
      frequency: "daily",
      isPaused: false,
      pausedAt: null,
      pausedUntil: null,
      nextDeliveryAt: "2026-12-09T12:00:00.000Z",
    },
    isLoading: false,
    isSaving: false,
    error: "",
    pauseUntil: vi.fn(),
    reactivate: vi.fn(),
  }),
}));

vi.mock("../hooks/useAccountDeletion", () => ({
  useAccountDeletion: () => ({
    status: null,
    isLoading: false,
    isRequesting: false,
    error: "",
    requestDeletion: mocks.requestDeletion,
  }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        profile: "Perfil",
        profileDescription: "Elige el idioma de la interfaz y los resúmenes.",
        loadingLanguage: "Cargando idioma...",
        loadingPreferencesError: "No se pudieron cargar las preferencias.",
        saveLanguage: "Guardar idioma",
        savePreferences: "Guardar preferencias",
        deleteAccount: "Eliminar cuenta",
        deleteAccountDescription: "Solicitar la eliminación permanente de tu cuenta y datos.",
        deleteAccountConfirm: "Eliminar mi cuenta",
        deleteAccountWarning: "Esta acción desactiva la cuenta y revoca todas las sesiones.",
        backToHome: "Volver al inicio",
        interests: "Intereses",
        interestsDescription: "Selecciona de 3 a 5 categorías.",
        primaryInterest: "Interés principal",
        language: "Idioma",
        digestFrequency: "Frecuencia del resumen",
        daily: "Diaria",
        weekly: "Semanal",
        monthly: "Mensual",
        saving: "Guardando...",
        "category.inteligencia-artificial.name": "Inteligencia artificial",
        "category.inteligencia-artificial.description": "IA",
        "category.desarrollo-software.name": "Desarrollo de software",
        "category.desarrollo-software.description": "Software",
        "category.ciberseguridad.name": "Ciberseguridad",
        "category.ciberseguridad.description": "Seguridad",
      })[key] ?? key,
  }),
}));

describe("ProfilePage", () => {
  beforeEach(() => {
    mocks.save.mockResolvedValue({ ok: true });
  });

  it("muestra categorías, idioma y frecuencia compartidos", () => {
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Perfil" })).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: /Inteligencia artificial/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Español" })).toBeChecked();
    expect(screen.getByRole("combobox")).toHaveValue("daily");
  });

  it("guarda las preferencias compartidas", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <ProfilePage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Guardar preferencias" }));

    expect(mocks.save).toHaveBeenCalled();
  });

  it("solicita la eliminación solo tras una confirmación explícita", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <ProfilePage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Eliminar cuenta" }));
    expect(mocks.requestDeletion).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole("button", { name: "Eliminar mi cuenta" }),
    );
    expect(mocks.requestDeletion).toHaveBeenCalled();
  });

});
