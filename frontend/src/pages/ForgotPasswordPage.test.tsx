import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ForgotPasswordPage } from "./ForgotPasswordPage";

const mocks = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
}));
const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../lib/auth", () => ({
  authClient: {
    requestPasswordReset: mocks.requestPasswordReset,
  },
}));

vi.mock("../hooks/useBackendHealth", () => ({
  useBackendHealth: healthMock,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        emailInvalid: "Introduce un email válido.",
        backendDownAction: "El backend no está disponible. Inténtalo de nuevo.",
        forgotPasswordTitle: "Recuperar contraseña",
        forgotPasswordDescription: "Introduce tu correo y te enviaremos un enlace para cambiarla.",
        rememberPassword: "¿Recordaste tu contraseña?",
        loginLink: "Inicia sesión",
        resetEmailSent: "Si este correo existe en nuestra plataforma, recibirás un enlace para restablecer la contraseña.",
        sendLink: "Enviar enlace",
        sending: "Enviando...",
      })[key] ?? key,
  }),
}));

function renderForgotPassword() {
  return render(
    <MemoryRouter initialEntries={["/forgot-password"]}>
      <ForgotPasswordPage />
    </MemoryRouter>,
  );
}

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    healthMock.mockReturnValue("up");
    mocks.requestPasswordReset.mockResolvedValue(undefined);
  });

  it("muestra el formulario y el enlace a login", () => {
    renderForgotPassword();

    expect(
      screen.getByRole("heading", { level: 1, name: "Recuperar contraseña" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar enlace" })).toBeInTheDocument();
  });

  it("muestra el mensaje genérico después de solicitar el enlace", async () => {
    const user = userEvent.setup();
    renderForgotPassword();

    await user.type(screen.getByLabelText("Email"), "dana@example.com");
    await user.click(screen.getByRole("button", { name: "Enviar enlace" }));

    expect(
      await screen.findByText(
        "Si este correo existe en nuestra plataforma, recibirás un enlace para restablecer la contraseña.",
      ),
    ).toBeInTheDocument();
  });

  it("valida el formato del email", async () => {
    const user = userEvent.setup();
    renderForgotPassword();

    await user.type(screen.getByLabelText("Email"), "correo");
    await user.click(screen.getByRole("button", { name: "Enviar enlace" }));

    expect(await screen.findByText("Introduce un email válido.")).toBeInTheDocument();
  });

  it("deshabilita el envío cuando el backend está caído", () => {
    healthMock.mockReturnValue("down");
    renderForgotPassword();

    expect(screen.getByRole("button", { name: "Enviar enlace" })).toBeDisabled();
  });
});
