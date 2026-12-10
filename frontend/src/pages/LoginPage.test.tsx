import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LoginPage } from "./LoginPage";

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  signInEmail: vi.fn(),
  navigate: vi.fn(),
}));

const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../lib/auth", () => ({
  authClient: {
    useSession: mocks.useSession,
    signIn: { email: mocks.signInEmail },
  },
}));

vi.mock("../hooks/useBackendHealth", () => ({
  useBackendHealth: healthMock,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        loadingSession: "Cargando sesión...",
        loginTitle: "Iniciar sesión",
        loginDescription: "Accede para continuar en TechNews.",
        forgotPasswordPrompt: "¿Olvidaste tu contraseña?",
        recoverIt: "Recuperarla",
        noAccount: "¿No tienes cuenta?",
        registerLink: "Regístrate",
        loginSubmit: "Entrar",
        loggingIn: "Entrando...",
        password: "Contraseña",
        emailInvalid: "Introduce un email válido.",
        passwordRequired: "La contraseña es obligatoria.",
        passwordMin: "La contraseña debe tener al menos 8 caracteres.",
        backendDownAction: "El backend no está disponible. Inicia el servidor e inténtalo de nuevo.",
        loginError: "No se pudo iniciar sesión.",
      })[key] ?? key,
  }),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

function renderLogin(initialEntry = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Página principal</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    mocks.useSession.mockReturnValue({ data: null, isPending: false });
    healthMock.mockReturnValue("up");
    mocks.signInEmail.mockResolvedValue({ error: null });
  });

  it("muestra el formulario y sus enlaces", () => {
    renderLogin();

    expect(screen.getByRole("heading", { level: 1, name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Recuperarla" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });

  it("pinta el formulario mientras se comprueba la sesión y mantiene submit deshabilitado", () => {
    mocks.useSession.mockReturnValue({ data: null, isPending: true });

    renderLogin();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeDisabled();
    expect(screen.queryByText("Cargando sesión...")).not.toBeInTheDocument();
  });

  it("muestra los errores de validación", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText("Email"), "correo");
    await user.type(screen.getByLabelText("Contraseña"), "123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Introduce un email válido.")).toBeInTheDocument();
    expect(
      await screen.findByText("La contraseña debe tener al menos 8 caracteres."),
    ).toBeInTheDocument();
  });

  it("inicia sesión y navega a la página principal", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText("Email"), "dana@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(mocks.signInEmail).toHaveBeenCalledWith({
      email: "dana@example.com",
      password: "admin123",
    });
    expect(mocks.navigate).toHaveBeenCalledWith("/", { replace: true });
  });

  it("muestra un error devuelto por autenticación", async () => {
    mocks.signInEmail.mockResolvedValue({ error: { message: "Credenciales incorrectas." } });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText("Email"), "dana@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Credenciales incorrectas.")).toBeInTheDocument();
  });

  it("redirige una sesión ya iniciada", () => {
    mocks.useSession.mockReturnValue({
      data: { user: { name: "Dana", email: "dana@example.com" } },
      isPending: false,
    });

    renderLogin();

    expect(screen.getByText("Página principal")).toBeInTheDocument();
  });
});
