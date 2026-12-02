import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ProfilePage } from "./ProfilePage";

const mocks = vi.hoisted(() => ({
  getLanguage: vi.fn(),
  updateLanguage: vi.fn(),
  changeLanguage: vi.fn(),
}));

vi.mock("../hooks/useLanguagePreference", () => ({
  useLanguagePreference: () => ({
    language: "es",
    isLoading: false,
    error: "",
    getLanguage: mocks.getLanguage,
    updateLanguage: mocks.updateLanguage,
  }),
}));

vi.mock("../i18n", () => ({
  changeLanguage: mocks.changeLanguage,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        language: "Idioma",
        languageSetup: "Elige el idioma de tus resúmenes",
        spanish: "Español",
        english: "English",
        saveLanguage: "Guardar idioma",
        languageUpdated: "Idioma actualizado.",
      })[key] ?? key,
  }),
}));

describe("ProfilePage", () => {
  beforeEach(() => {
    mocks.updateLanguage.mockResolvedValue({ ok: true });
  });

  it("permite cambiar el idioma a inglés", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <ProfilePage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("radio", { name: "English" }));
    await user.click(screen.getByRole("button", { name: "Guardar idioma" }));

    expect(mocks.updateLanguage).toHaveBeenCalledWith("en");
    expect(mocks.changeLanguage).toHaveBeenCalledWith("en");
  });
});
