import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NewsFeedback } from "./NewsFeedback";
import { changeLanguage } from "../i18n";

const mocks = vi.hoisted(() => ({
  setVote: vi.fn(),
}));

vi.mock("../hooks/useNewsVote", () => ({
  useNewsVote: () => ({
    setVote: mocks.setVote,
    isSaving: false,
    error: "",
  }),
}));

describe("NewsFeedback", () => {
  beforeEach(async () => {
    await changeLanguage("es");
    mocks.setVote.mockReset();
  });

  it("sends useful feedback and exposes the selected state", async () => {
    const user = userEvent.setup();
    render(<NewsFeedback newsItemId="news-1" value="useful" />);

    expect(screen.getByRole("button", { name: "Útil" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Útil" }));

    expect(mocks.setVote).toHaveBeenCalledWith("useful", "useful");
  });
});
