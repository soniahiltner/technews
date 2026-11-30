import { useEffect, useState } from "react";

export type BackendHealth = "checking" | "up" | "down";
const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";

export function useBackendHealth(): BackendHealth {
  const [health, setHealth] = useState<BackendHealth>("checking");

  useEffect(() => {
    let isMounted = true;

    async function checkHealth() {
      try {
        const response = await fetch(`${backendUrl}/health`, {
          credentials: "include",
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

    void checkHealth();
    const intervalId = window.setInterval(() => {
      void checkHealth();
    }, 10_000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return health;
}
