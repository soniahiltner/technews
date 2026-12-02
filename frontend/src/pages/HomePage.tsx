import { BackendStatus } from "../components/BackendStatus";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { useBackendHealth } from "../hooks/useBackendHealth";

export function HomePage() {
  const backendHealth = useBackendHealth();

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>TechNews</CardTitle>
        <CardDescription>Has iniciado sesión correctamente.</CardDescription>
      </CardHeader>
      <CardContent>
        <BackendStatus health={backendHealth} />
      </CardContent>
    </Card>
  );
}
