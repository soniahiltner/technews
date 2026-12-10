import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HomePage } from "./HomePage";
import { changeLanguage } from "../i18n";

describe("HomePage", () => {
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
});
