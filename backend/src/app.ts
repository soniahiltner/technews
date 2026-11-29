import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { getFrontendOrigins } from "./lib/frontend-origins.js";

export const app = express();
const frontendOrigins = getFrontendOrigins();

app.use(express.json());
app.use((_req, res, next) => {
  const requestOrigin = _req.headers.origin;
  const allowedOrigin =
    requestOrigin && frontendOrigins.includes(requestOrigin)
      ? requestOrigin
      : frontendOrigins[0];

  res.header("Access-Control-Allow-Origin", allowedOrigin);
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Vary", "Origin");

  if (_req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.all("/api/auth/*splat", toNodeHandler(auth));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
