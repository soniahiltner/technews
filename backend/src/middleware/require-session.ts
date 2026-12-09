import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { HttpError } from "../errors/http-error.js";
import { prisma } from "../lib/prisma.js";

export function getAuthenticatedUserId(res: Response) {
  const userId = res.locals.authenticatedUserId;
  if (typeof userId !== "string") {
    throw new HttpError(401, "Authentication required.");
  }
  return userId;
}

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
      throw new HttpError(401, "Authentication required.");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { deletedAt: true },
    });
    if (!user || user.deletedAt !== null) {
      await prisma.session.deleteMany({
        where: { token: session.session.token },
      });
      throw new HttpError(401, "Authentication required.");
    }

    res.locals.authenticatedUserId = session.user.id;
    next();
  } catch (error) {
    console.error("Failed to resolve authenticated session", error);
    if (error instanceof HttpError) {
      next(error);
      return;
    }
    next(new HttpError(401, "Authentication required."));
  }
}
