import type { Request, Response } from "express";
import { Router } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";

type PreferredLanguage = "es" | "en";

async function requireSession(req: Request, res: Response) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user?.id) {
    res.status(401).json({ error: "Authentication required." });
    return null;
  }

  return session;
}

export const onboardingPreferencesRouter = Router();

onboardingPreferencesRouter.get("/onboarding", async (req, res) => {
  const session = await requireSession(req, res);
  if (!session) return;

  try {
    const [categories, user] = await Promise.all([
      prisma.category.findMany({
        where: { active: true },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          preferredLanguage: true,
          onboardingCompletedAt: true,
          interests: {
            select: {
              categoryId: true,
              isPrimary: true,
            },
          },
        },
      }),
    ]);

    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }

    res.status(200).json({
      isComplete: user.onboardingCompletedAt !== null,
      completedAt: user.onboardingCompletedAt,
      language: user.preferredLanguage,
      categoryIds: user.interests.map((interest) => interest.categoryId),
      primaryCategoryId:
        user.interests.find((interest) => interest.isPrimary)?.categoryId ?? null,
      categories,
    });
  } catch (error) {
    console.error("Failed to load onboarding preferences", error);
    res.status(500).json({ error: "Could not load onboarding preferences." });
  }
});

onboardingPreferencesRouter.put("/onboarding", async (req, res) => {
  const session = await requireSession(req, res);
  if (!session) return;

  const language = req.body?.language as PreferredLanguage | undefined;
  const categoryIds = req.body?.categoryIds;
  const primaryCategoryId = req.body?.primaryCategoryId as string | undefined;

  if (language !== "es" && language !== "en") {
    res.status(400).json({ error: "Language must be 'es' or 'en'." });
    return;
  }

  if (
    !Array.isArray(categoryIds) ||
    categoryIds.some((categoryId) => typeof categoryId !== "string")
  ) {
    res.status(400).json({ error: "categoryIds must contain category identifiers." });
    return;
  }

  const uniqueCategoryIds = [...new Set(categoryIds)];
  if (uniqueCategoryIds.length < 3 || uniqueCategoryIds.length > 5) {
    res.status(400).json({ error: "Select between 3 and 5 interests." });
    return;
  }

  if (!primaryCategoryId || !uniqueCategoryIds.includes(primaryCategoryId)) {
    res.status(400).json({
      error: "primaryCategoryId must belong to the selected interests.",
    });
    return;
  }

  try {
    const activeCategories = await prisma.category.findMany({
      where: {
        id: { in: uniqueCategoryIds },
        active: true,
      },
      select: { id: true },
    });

    if (activeCategories.length !== uniqueCategoryIds.length) {
      res.status(400).json({
        error: "All selected interests must be active categories.",
      });
      return;
    }

    const user = await prisma.$transaction(async (tx) => {
      await tx.userInterest.deleteMany({
        where: { userId: session.user.id },
      });

      await tx.userInterest.createMany({
        data: uniqueCategoryIds.map((categoryId) => ({
          userId: session.user.id,
          categoryId,
          isPrimary: categoryId === primaryCategoryId,
        })),
      });

      return tx.user.update({
        where: { id: session.user.id },
        data: {
          preferredLanguage: language,
          onboardingCompletedAt: new Date(),
        },
        select: {
          preferredLanguage: true,
          onboardingCompletedAt: true,
        },
      });
    });

    res.status(200).json({
      isComplete: true,
      completedAt: user.onboardingCompletedAt,
      language: user.preferredLanguage,
      categoryIds: uniqueCategoryIds,
      primaryCategoryId,
    });
  } catch (error) {
    console.error("Failed to save onboarding preferences", error);
    res.status(500).json({ error: "Could not save onboarding preferences." });
  }
});
