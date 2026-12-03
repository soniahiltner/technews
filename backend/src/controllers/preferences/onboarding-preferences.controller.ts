import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

type PreferredLanguage = "es" | "en";
type DigestFrequency = "daily" | "weekly" | "monthly";

function getAuthenticatedUserId(res: Response) {
  return typeof res.locals.authenticatedUserId === "string"
    ? res.locals.authenticatedUserId
    : null;
}

export async function getOnboardingPreferences(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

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
        where: { id: userId },
        select: {
          preferredLanguage: true,
          onboardingCompletedAt: true,
          interests: {
            select: {
              categoryId: true,
              isPrimary: true,
              frequency: true,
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
      frequency:
        user.interests.find((interest) => interest.frequency)?.frequency ?? "daily",
      categoryIds: user.interests.map((interest) => interest.categoryId),
      primaryCategoryId:
        user.interests.find((interest) => interest.isPrimary)?.categoryId ?? null,
      categories,
    });
  } catch (error) {
    console.error("Failed to load onboarding preferences", error);
    res.status(500).json({ error: "Could not load onboarding preferences." });
  }
}

export async function updateOnboardingPreferences(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const language = req.body?.language as PreferredLanguage | undefined;
  const frequency = (req.body?.frequency ?? "daily") as DigestFrequency;
  const categoryIds = req.body?.categoryIds;
  const primaryCategoryId = req.body?.primaryCategoryId as string | undefined;

  if (language !== "es" && language !== "en") {
    res.status(400).json({ error: "Language must be 'es' or 'en'." });
    return;
  }

  if (frequency !== "daily" && frequency !== "weekly" && frequency !== "monthly") {
    res.status(400).json({
      error: "Frequency must be 'daily', 'weekly', or 'monthly'.",
    });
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
        where: { userId },
      });

      await tx.userInterest.createMany({
        data: uniqueCategoryIds.map((categoryId) => ({
          userId,
          categoryId,
          isPrimary: categoryId === primaryCategoryId,
          frequency,
        })),
      });

      return tx.user.update({
        where: { id: userId },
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
      frequency,
      categoryIds: uniqueCategoryIds,
      primaryCategoryId,
    });
  } catch (error) {
    console.error("Failed to save onboarding preferences", error);
    res.status(500).json({ error: "Could not save onboarding preferences." });
  }
}
