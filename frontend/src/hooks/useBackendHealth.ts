import { useEffect, useState } from "react";

export type BackendHealth = "checking" | "up" | "down";
const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";
const HEALTH_CHECK_TIMEOUT_MS = 5_000;
const HEALTH_CHECK_IDLE_TIMEOUT_MS = 1_000;

export function useBackendHealth(): BackendHealth {
  const [health, setHealth] = useState<BackendHealth>("checking");

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    let timeoutId: number | undefined;
    let idleCallbackId: number | undefined;
    let fallbackTimeoutId: number | undefined;

    async function checkHealth() {
      timeoutId = window.setTimeout(
        () => controller.abort(),
        HEALTH_CHECK_TIMEOUT_MS,
      );
      try {
        const response = await fetch(`${backendUrl}/health`, {
          credentials: "include",
          priority: "low",
          signal: controller.signal,
        });

        if (!isMounted) {
          return;
        }

        setHealth(response.ok ? "up" : "down");
      } catch {
        if (!isMounted) {
          return;
        }

        setHealth("down");
      }
    }

    const requestIdle = window.requestIdleCallback?.bind(window);
    const cancelIdle = window.cancelIdleCallback?.bind(window);

    if (requestIdle) {
      idleCallbackId = requestIdle(
        () => {
          void checkHealth();
        },
        { timeout: HEALTH_CHECK_IDLE_TIMEOUT_MS },
      );
    } else {
      fallbackTimeoutId = window.setTimeout(
        () => {
          void checkHealth();
        },
        HEALTH_CHECK_IDLE_TIMEOUT_MS,
      );
    }

    return () => {
      isMounted = false;
      controller.abort();
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      if (idleCallbackId !== undefined) {
        cancelIdle?.(idleCallbackId);
      }
      if (fallbackTimeoutId !== undefined) {
        window.clearTimeout(fallbackTimeoutId);
      }
    };
  }, []);

  return health;
}
