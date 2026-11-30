import { createAuthClient } from "better-auth/react";

const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";

export const authClient = createAuthClient({
  baseURL: backendUrl,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
});
