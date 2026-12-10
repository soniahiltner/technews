import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";

function renderHeader(route = "/") {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <ProtectedLayoutHeader userName="Sonia Hiltner" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ProtectedLayoutHeader", () => {
  it("marks the current page in the primary navigation", () => {
    renderHeader("/profile");

    const navigation = screen.getByRole("navigation", {
      name: "Navegación principal",
    });
    expect(within(navigation).getByRole("link", { name: "Perfil" }))
      .toHaveAttribute("aria-current", "page");
  });

  it("exposes account controls without duplicating a button wall", () => {
    renderHeader();

    expect(
      screen.getByLabelText("Abrir menú de cuenta"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cerrar sesión" })).not.toBeNull();
  });
});
