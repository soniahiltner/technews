import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { VerifyEmailPage } from "./VerifyEmailPage";

const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../hooks/useBackendHealth", () => ({
  useBackendHealth: healthMock,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        verifySuccessTitle: "Correo verificado",
        verifyPendingTitle: "Revisa tu correo",
        verifyPendingDescription: "Te enviamos un enlace de verificación. Confirma tu correo para activar tu cuenta.",
        verifyFailureTitle: "Verificación fallida",
        verifyFailureDescription: "No se pudo verificar el correo",
        verifySuccessDescription: "Tu dirección de correo fue confirmada correctamente.",
        verifyFailureCardDescription: "El enlace no es válido, ya fue utilizado o ha caducado.",
        loginTitle: "Iniciar sesión",
        verifyNeedAccess: "¿Necesitas acceder?",
        verifyGoLogin: "Ir al inicio de sesión",
      })[key] ?? key,
  }),
}));

function renderVerifyEmail(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <VerifyEmailPage />
    </MemoryRouter>,
  );
}

describe("VerifyEmailPage", () => {
  beforeEach(() => {
    healthMock.mockReturnValue("up");
  });

  it("muestra éxito cuando no hay un error en la URL", () => {
    renderVerifyEmail("/verify-email");

    expect(
      screen.getByRole("heading", { level: 1, name: "Correo verificado" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Tu dirección de correo fue confirmada correctamente."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("muestra fallo cuando el enlace tiene un error", () => {
    renderVerifyEmail("/verify-email?error=invalid_token");

    expect(
      screen.getByRole("heading", { level: 1, name: "Verificación fallida" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "No se pudo verificar el correo" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ir al inicio de sesión" }),
    ).toHaveAttribute("href", "/login");
  });

  it("muestra estado pendiente cuando viene desde registro", () => {
    renderVerifyEmail("/verify-email?pending=1");

    expect(
      screen.getByRole("heading", { level: 1, name: "Revisa tu correo" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Te enviamos un enlace de verificación. Confirma tu correo para activar tu cuenta.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
