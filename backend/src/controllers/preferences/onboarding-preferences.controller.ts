import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { onboardingPreferencesUpdateSchema } from "../../schemas/preferences.js";
import { getAuthenticatedUserId } from "../../middleware/require-session.js";
import { HttpError } from "../../errors/http-error.js";

export async function getOnboardingPreferences(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const [categories, user] = await Promise.all([
    prisma.category.findMany({
      where: { active: true },
      select: { id: true, name: true, slug: true, description: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        preferredLanguage: true,
        digestFrequency: true,
        onboardingCompletedAt: true,
        interests: {
          select: { categoryId: true, isPrimary: true },
        },
      },
    }),
  ]);

  if (!user) {
    throw new HttpError(404, "User not found.");
  }

  res.status(200).json({
    isComplete: user.onboardingCompletedAt !== null,
    completedAt: user.onboardingCompletedAt,
    language: user.preferredLanguage,
    frequency: user.digestFrequency,
    categoryIds: user.interests.map((interest) => interest.categoryId),
    primaryCategoryId:
      user.interests.find((interest) => interest.isPrimary)?.categoryId ?? null,
    categories,
  });
}

export async function updateOnboardingPreferences(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const { language, frequency, primaryCategoryId, categoryIds } =
    onboardingPreferencesUpdateSchema.parse(req.body);
  const uniqueCategoryIds = [...new Set(categoryIds)];

  const activeCategories = await prisma.category.findMany({
    where: { id: { in: uniqueCategoryIds }, active: true },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
    },
  });

  if (activeCategories.length !== uniqueCategoryIds.length) {
    throw new HttpError(
      400,
      "All selected interests must be active categories.",
    );
  }

  const user = await prisma.$transaction(async (tx) => {
    await tx.userInterest.deleteMany({ where: { userId } });
    await tx.userInterest.createMany({
      data: uniqueCategoryIds.map((categoryId) => ({
        userId,
        categoryId,
        isPrimary: categoryId === primaryCategoryId,
      })),
    });
    return tx.user.update({
      where: { id: userId },
      data: {
        preferredLanguage: language,
        digestFrequency: frequency,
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
    categories: activeCategories,
  });
}
