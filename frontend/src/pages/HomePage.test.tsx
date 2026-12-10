import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { HomePage } from "./HomePage";
import { changeLanguage } from "../i18n";

const feedMock = vi.hoisted(() => vi.fn());

vi.mock("../hooks/useNewsFeed", () => ({
  useNewsFeed: feedMock,
}));

const feedItem = {
  id: "news-1",
  title: "Una noticia personalizada",
  summary: "Un resumen breve de la noticia.",
  sourceName: "Fuente Tech",
  sourceUrl: "https://example.com",
  url: "https://example.com/news-1",
  publishedAt: "2026-12-10T08:00:00.000Z",
  vote: null,
  categories: [
    {
      id: "ia",
      name: "Inteligencia artificial",
      slug: "inteligencia-artificial",
    },
  ],
};

function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("HomePage", () => {
  beforeEach(async () => {
    await changeLanguage("es");
    feedMock.mockReturnValue({
      items: [feedItem],
      isLoading: false,
      error: "",
      refetch: vi.fn(),
    });
  });

  it("muestra la noticia destacada personalizada", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Noticias seleccionadas para ti",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Una noticia personalizada",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Leer noticia/ }),
    ).toHaveAttribute("href", feedItem.url);
  });

  it("muestra y permite reintentar un error de carga", async () => {
    const refetch = vi.fn();
    feedMock.mockReturnValue({
      items: [],
      isLoading: false,
      error: "Could not load feed.",
      refetch,
    });
    const user = userEvent.setup();

    renderHome();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("muestra el estado vacío cuando no hay noticias afines", () => {
    feedMock.mockReturnValue({
      items: [],
      isLoading: false,
      error: "",
      refetch: vi.fn(),
    });

    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Aún no hay noticias para tus intereses",
      }),
    ).toBeInTheDocument();
  });

  it("traduce la portada al inglés", async () => {
    await changeLanguage("en");
    renderHome();

    expect(
      screen.getByText(
        "News selected for you",
      ),
    ).toBeInTheDocument();

    await changeLanguage("es");
  });

  it("permite filtrar por categoría y refrescar el feed", async () => {
    const refetch = vi.fn();
    feedMock.mockReturnValue({
      items: [
        feedItem,
        {
          ...feedItem,
          id: "news-2",
          title: "Una noticia de cloud",
          categories: [
            { id: "cloud", name: "Cloud", slug: "cloud" },
          ],
        },
      ],
      isLoading: false,
      error: "",
      refetch,
    });
    const user = userEvent.setup();
    renderHome();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Filtrar noticias" }),
      "cloud",
    );
    expect(
      screen.getByRole("heading", { name: "Una noticia de cloud", level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: feedItem.title }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Actualizar noticias" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
