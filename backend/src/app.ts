import express from "express";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { getFrontendOrigins } from "./lib/frontend-origins.js";
import { languagePreferencesRouter } from "./routes/language-preferences.js";
import { onboardingPreferencesRouter } from "./routes/onboarding-preferences.js";
import { deliveryPreferencesRouter } from "./routes/delivery-preferences.js";
import { newsVotesRouter } from "./routes/news-votes.js";
import { accountDeletionRouter } from "./routes/account-deletion.js";
import { deliveryEventsRouter } from "./routes/delivery-events.js";
import { newsFeedRouter } from "./routes/news-feed.js";
import { prisma } from "./lib/prisma.js";
import { buildHealthSnapshot } from "./services/operations.service.js";
import {
  genericErrorHandler,
  httpErrorHandler,
  notFoundHandler,
  zodErrorHandler,
} from "./middleware/error-handler.js";

export const app = express();
const frontendOrigins = getFrontendOrigins();
const isProduction = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.use(express.json());
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
    frameguard: { action: "deny" },
    hsts: isProduction
      ? { maxAge: 31536000, includeSubDomains: true }
      : false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }),
);
app.use((_req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (!isProduction) {
    _req.headers["x-forwarded-for"] = _req.socket.remoteAddress ?? "127.0.0.1";
  }

  if (_req.path.startsWith("/api/auth")) {
    res.setHeader("Cache-Control", "no-store");
  }

  const requestOrigin = _req.headers.origin;
  if (requestOrigin && !frontendOrigins.includes(requestOrigin)) {
    res.status(403).json({ error: "Origin is not allowed" });
    return;
  }

  if (requestOrigin) {
    res.header("Access-Control-Allow-Origin", requestOrigin);
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
    res.header("Vary", "Origin");
  }

  if (_req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.post("/api/auth/sign-in/email", async (req, res, next) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  if (!email) {
    next();
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { deletedAt: true },
  });
  if (user && user.deletedAt !== null) {
    res.status(403).json({ error: "This account has been deleted." });
    return;
  }
  next();
});

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use("/api/preferences", languagePreferencesRouter);
app.use("/api/preferences", onboardingPreferencesRouter);
app.use("/api/preferences", deliveryPreferencesRouter);
app.use("/api/news-votes", newsVotesRouter);
app.use("/api/news-feed", newsFeedRouter);
app.use("/api/account/deletion", accountDeletionRouter);
app.use("/api/delivery", deliveryEventsRouter);

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [queuedJobs, processingJobs, sentJobs, failedJobs, retriedJobs, draftDigests, readyDigests, sentDigests, failedDigests] =
      await Promise.all([
        prisma.digestDeliveryJob.count({ where: { status: "queued" } }),
        prisma.digestDeliveryJob.count({ where: { status: "processing" } }),
        prisma.digestDeliveryJob.count({
          where: { digest: { status: "sent" } },
        }),
        prisma.digestDeliveryJob.count({ where: { status: "failed" } }),
        prisma.digestDeliveryAttempt.count({
          where: { attemptNumber: { gt: 1 } },
        }),
        prisma.digest.count({ where: { status: "draft" } }),
        prisma.digest.count({ where: { status: "ready" } }),
        prisma.digest.count({ where: { status: "sent" } }),
        prisma.digest.count({ where: { status: "failed" } }),
      ]);

    res.status(200).json(buildHealthSnapshot(true, {
      digestJobs: {
        queued: queuedJobs,
        processing: processingJobs,
        sent: sentJobs,
        failed: failedJobs,
        retried: retriedJobs,
      },
      digests: {
        draft: draftDigests,
        ready: readyDigests,
        sent: sentDigests,
        failed: failedDigests,
      },
    }));
  } catch (error) {
    console.error("Health database check failed", error);
    res.status(503).json(buildHealthSnapshot(false, null));
  }
});

app.use(notFoundHandler);
app.use(zodErrorHandler);
app.use(httpErrorHandler);
app.use(genericErrorHandler);
