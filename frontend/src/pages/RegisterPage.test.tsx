import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { RegisterPage } from "./RegisterPage";

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  signUpEmail: vi.fn(),
  navigate: vi.fn(),
}));

const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../lib/auth", () => ({
  authClient: {
    useSession: mocks.useSession,
    signUp: { email: mocks.signUpEmail },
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
        registerTitle: "Crear cuenta",
        registerDescription: "Regístrate para empezar a usar TechNews.",
        alreadyAccount: "¿Ya tienes cuenta?",
        loginLink: "Inicia sesión",
        registerSubmit: "Crear cuenta",
        registering: "Registrando...",
        name: "Nombre",
        password: "Contraseña",
        nameRequired: "El nombre es obligatorio.",
        nameMin: "El nombre debe tener al menos 2 caracteres.",
        emailInvalid: "Introduce un email válido.",
        passwordRequired: "La contraseña es obligatoria.",
        passwordMin: "La contraseña debe tener al menos 8 caracteres.",
        backendDownAction: "El backend no está disponible. Inicia el servidor e inténtalo de nuevo.",
        registerError: "No se pudo completar el registro.",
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

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<p>Página principal</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RegisterPage", () => {
  beforeEach(() => {
    mocks.useSession.mockReturnValue({ data: null, isPending: false });
    healthMock.mockReturnValue("up");
    mocks.signUpEmail.mockResolvedValue({ error: null });
  });

  it("muestra el formulario y el enlace a login", () => {
    renderRegister();

    expect(screen.getByRole("heading", { level: 1, name: "Crear cuenta" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inicia sesión" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("muestra errores de validación", async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText("Nombre"), "A");
    await user.type(screen.getByLabelText("Email"), "correo");
    await user.type(screen.getByLabelText("Contraseña"), "123");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("El nombre debe tener al menos 2 caracteres.")).toBeInTheDocument();
    expect(await screen.findByText("Introduce un email válido.")).toBeInTheDocument();
    expect(
      await screen.findByText("La contraseña debe tener al menos 8 caracteres."),
    ).toBeInTheDocument();
  });

  it("registra la cuenta y redirige a la verificación de correo", async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText("Nombre"), "Dana");
    await user.type(screen.getByLabelText("Email"), "dana@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(mocks.signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Dana",
        email: "dana@example.com",
        password: "admin123",
      }),
    );
    expect(mocks.navigate).toHaveBeenCalledWith("/verify-email?pending=1", { replace: true });
  });

  it("muestra el error devuelto por el registro", async () => {
    mocks.signUpEmail.mockResolvedValue({ error: { message: "El email ya está registrado." } });
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText("Nombre"), "Dana");
    await user.type(screen.getByLabelText("Email"), "dana@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "admin123");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("El email ya está registrado.")).toBeInTheDocument();
  });

  it("redirige una sesión ya iniciada", () => {
    mocks.useSession.mockReturnValue({
      data: { user: { name: "Dana", email: "dana@example.com" } },
      isPending: false,
    });

    renderRegister();

    expect(screen.getByText("Página principal")).toBeInTheDocument();
  });
});
