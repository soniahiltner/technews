import { beforeEach, describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  put: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("../lib/api", () => ({
  api: apiMocks,
}));

import { newsVotesService } from "./news-votes.service";

describe("newsVotesService", () => {
  beforeEach(() => {
    apiMocks.put.mockReset();
    apiMocks.delete.mockReset();
  });

  it("sets a useful vote", async () => {
    apiMocks.put.mockResolvedValue({ data: { value: "useful" } });

    await expect(newsVotesService.set("news-1", "useful")).resolves.toBe(
      "useful",
    );
    expect(apiMocks.put).toHaveBeenCalledWith(
      "/api/news-votes/news-1",
      { value: "useful" },
    );
  });

  it("removes a vote", async () => {
    apiMocks.delete.mockResolvedValue({ status: 204 });

    await expect(newsVotesService.remove("news-1")).resolves.toBeNull();
    expect(apiMocks.delete).toHaveBeenCalledWith(
      "/api/news-votes/news-1",
    );
  });
});
