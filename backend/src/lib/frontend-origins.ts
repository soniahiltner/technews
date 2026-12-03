const defaultFrontendOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

function parseOrigins(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export function getFrontendOrigins(): string[] {
  const origins = parseOrigins(process.env.FRONTEND_ORIGINS);

  if (origins.length > 0) {
    return [...new Set(origins)];
  }

  const singleOrigin = process.env.FRONTEND_ORIGIN?.trim();

  if (singleOrigin) {
    return [singleOrigin, ...defaultFrontendOrigins.filter((origin) => origin !== singleOrigin)];
  }

  return defaultFrontendOrigins;
}
