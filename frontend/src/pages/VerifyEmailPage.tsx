import { Link, useSearchParams } from "react-router-dom";
import { AuthCardLayout } from "../components/AuthCardLayout";
import { AuthFormActions } from "../components/AuthFormActions";
import { Button } from "../components/ui/button";
import { useBackendHealth } from "../hooks/useBackendHealth";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const backendHealth = useBackendHealth();
  const error = searchParams.get("error");
  const isSuccess = error === null;

  return (
    <AuthCardLayout
      pageTitle={isSuccess ? "Correo verificado" : "Verificación fallida"}
      cardTitle={isSuccess ? "Correo verificado" : "No se pudo verificar el correo"}
      cardDescription={
        isSuccess
          ? "Tu dirección de correo fue confirmada correctamente."
          : "El enlace no es válido, ya fue utilizado o ha caducado."
      }
      health={backendHealth}
      children={null}
      footer={
        <div className="mt-4">
          {isSuccess ? (
            <Button asChild>
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          ) : (
            <AuthFormActions
              prompt="¿Necesitas acceder?"
              linkLabel="Ir al inicio de sesión"
              to="/login"
            />
          )}
        </div>
      }
    />
  );
}
