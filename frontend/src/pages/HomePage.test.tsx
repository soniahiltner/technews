import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
  categories: [
    {
      id: "ia",
      name: "Inteligencia artificial",
      slug: "inteligencia-artificial",
    },
  ],
};

describe("HomePage", () => {
  beforeEach(() => {
    feedMock.mockReturnValue({
      items: [feedItem],
      isLoading: false,
      error: "",
      refetch: vi.fn(),
    });
  });

  it("muestra la noticia destacada personalizada", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Tu panorama tecnológico, seleccionado para ti",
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

    render(<HomePage />);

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

    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "Aún no hay noticias para tus intereses",
      }),
    ).toBeInTheDocument();
  });

  it("traduce la portada al inglés", async () => {
    await changeLanguage("en");
    render(<HomePage />);

    expect(
      screen.getByText(
        "Your technology briefing, selected for you",
      ),
    ).toBeInTheDocument();

    await changeLanguage("es");
  });
});
