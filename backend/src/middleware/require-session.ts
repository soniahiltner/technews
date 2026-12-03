import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";

export async function requireSession(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user?.id) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    res.locals.authenticatedUserId = session.user.id;
    next();
  } catch (error) {
    console.error("Failed to resolve authenticated session", error);
    res.status(401).json({ error: "Authentication required." });
  }
}
