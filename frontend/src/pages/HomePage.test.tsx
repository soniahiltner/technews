import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HomePage } from "./HomePage";
import { changeLanguage } from "../i18n";

const healthMock = vi.hoisted(() => vi.fn());

vi.mock("../hooks/useBackendHealth", () => ({
  useBackendHealth: healthMock,
}));

describe("HomePage", () => {
  beforeEach(() => {
    healthMock.mockReturnValue("up");
  });

  it("muestra el contenido principal cuando el frontend puede alcanzar el backend", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "TechNews" })).toBeInTheDocument();
    expect(
      screen.getByText("Has iniciado sesión correctamente."),
    ).toBeInTheDocument();
  });

  it("muestra el contenido principal en inglés", async () => {
    await changeLanguage("en");

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("You have signed in successfully."),
    ).toBeInTheDocument();

    await changeLanguage("es");
  });

  it("muestra el estado caído del backend", () => {
    healthMock.mockReturnValue("down");

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Backend no disponible/i)).toBeInTheDocument();
  });
});
