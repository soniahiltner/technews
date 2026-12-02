import { Outlet } from "react-router-dom";

export function ProtectedLayoutMain() {
  return (
    <main>
      <Outlet />
    </main>
  );
}
