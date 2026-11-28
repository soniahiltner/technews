import { useEffect, useState } from "react";

type HealthResponse = {
  status: string;
};

export function App() {
  const [healthMessage, setHealthMessage] = useState("Comprobando backend...");

  useEffect(() => {
    const controller = new AbortController();

    async function checkBackend() {
      try {
        const response = await fetch("http://localhost:3001/health", {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const health = await response.json() as HealthResponse;
        setHealthMessage(`Backend conectado: ${health.status}`);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setHealthMessage("Error al conectar con el backend");
      }
    }

    void checkBackend();

    return () => controller.abort();
  }, []);

  return (
    <div className="app-shell">
      <h1>TechNews</h1>
      <p>Frontend base con React + TypeScript.</p>
      <p>{healthMessage}</p>
    </div>
  );
}
