import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBackendHealth } from "./useBackendHealth";

describe("useBackendHealth", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defers the health request until the browser is idle and runs it once", async () => {
    let idleCallback: (() => void) | undefined;
    vi.stubGlobal("requestIdleCallback", vi.fn((callback) => {
      idleCallback = callback;
      return 1;
    }));
    vi.stubGlobal("cancelIdleCallback", vi.fn());
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useBackendHealth());

    expect(result.current).toBe("checking");
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      idleCallback?.();
    });

    await waitFor(() => expect(result.current).toBe("up"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/health",
      expect.objectContaining({
        priority: "low",
        signal: expect.any(AbortSignal),
      }),
    );
  });
});
