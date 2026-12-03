import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ResetPasswordPage } from "./ResetPasswordPage";

const mocks = vi.hoisted(() => ({
  resetPassword: vi.fn(),
}));
const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../lib/auth", () => ({
  authClient: {
    resetPassword: mocks.resetPassword,
  },
}));

vi.mock("../hooks/useBackendHealth", () => ({
  useBackendHealth: healthMock,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        passwordRequired: "La contraseña es obligatoria.",
        passwordMin: "La contraseña debe tener al menos 8 caracteres.",
        confirmPasswordRequired: "Confirma la contraseña.",
        passwordsMismatch: "Las contraseñas no coinciden.",
        resetInvalidDescription: "El enlace no es válido, ya fue utilizado o ha caducado.",
        backendDownAction: "El backend no está disponible. Inténtalo de nuevo.",
        resetInvalidTitle: "El enlace no está disponible",
        requestAnotherLink: "Solicita otro enlace desde",
        forgotPasswordTitle: "Recuperar contraseña",
        resetSuccessTitle: "Contraseña actualizada",
        resetSuccessDescription: "Ya puedes iniciar sesión con tu nueva contraseña.",
        loginTitle: "Iniciar sesión",
        rememberPassword: "¿Recordaste tu contraseña?",
        loginLink: "Inicia sesión",
        resetNewPasswordTitle: "Nueva contraseña",
        resetNewPasswordCard: "Establecer nueva contraseña",
        resetNewPasswordDescription: "Introduce una contraseña segura para tu cuenta.",
        resetChangePassword: "Cambiar contraseña",
        resetChanging: "Cambiando...",
        resetConfirmPassword: "Confirmar contraseña",
      })[key] ?? key,
  }),
}));

function renderResetPassword(initialEntry = "/reset-password?token=valid-token") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/login" element={<p>Inicio de sesión</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    healthMock.mockReturnValue("up");
    mocks.resetPassword.mockResolvedValue({ error: null });
  });

  it("muestra el estado cuando el enlace no contiene un token", () => {
    renderResetPassword("/reset-password?error=INVALID_TOKEN");

    expect(
      screen.getByRole("heading", { level: 1, name: "El enlace no está disponible" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Recuperar contraseña" }),
    ).toHaveAttribute("href", "/forgot-password");
  });

  it("muestra los campos y valida contraseñas distintas", async () => {
    const user = userEvent.setup();
    renderResetPassword();

    await user.type(screen.getByLabelText("Nueva contraseña"), "admin123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "admin456");
    await user.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    expect(await screen.findByText("Las contraseñas no coinciden.")).toBeInTheDocument();
  });

  it("restablece la contraseña y muestra éxito", async () => {
    const user = userEvent.setup();
    renderResetPassword();

    await user.type(screen.getByLabelText("Nueva contraseña"), "admin123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    expect(mocks.resetPassword).toHaveBeenCalledWith({
      newPassword: "admin123",
      token: "valid-token",
    });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Contraseña actualizada" }),
    ).toBeInTheDocument();
  });

  it("muestra un error cuando el enlace fue rechazado", async () => {
    mocks.resetPassword.mockResolvedValue({ error: { message: "INVALID_TOKEN" } });
    const user = userEvent.setup();
    renderResetPassword();

    await user.type(screen.getByLabelText("Nueva contraseña"), "admin123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    expect(
      await screen.findByText(
        "El enlace no es válido, ya fue utilizado o ha caducado.",
      ),
    ).toBeInTheDocument();
  });
});
