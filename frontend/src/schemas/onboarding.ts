import { z } from "zod";

export const preferredLanguageSchema = z.enum(["es", "en"]);
export const digestFrequencySchema = z.enum(["daily", "weekly", "monthly"]);

export const preferenceCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
});

export const onboardingPreferencesInputSchema = z
  .object({
    language: preferredLanguageSchema,
    frequency: digestFrequencySchema,
    categoryIds: z
      .array(z.string().min(1))
      .min(3)
      .max(5)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Category IDs must be unique.",
      ),
    primaryCategoryId: z.string().min(1),
  })
  .refine(
    ({ categoryIds, primaryCategoryId }) =>
      categoryIds.includes(primaryCategoryId),
    {
      message: "Primary category must belong to selected interests.",
      path: ["primaryCategoryId"],
    },
  );

export const onboardingResponseSchema = z.object({
  isComplete: z.boolean(),
  completedAt: z.string().nullable(),
  language: preferredLanguageSchema,
  frequency: digestFrequencySchema,
  categoryIds: z.array(z.string()),
  primaryCategoryId: z.string().nullable(),
  categories: z.array(preferenceCategorySchema),
});

export type PreferredLanguage = z.infer<typeof preferredLanguageSchema>;
export type DigestFrequency = z.infer<typeof digestFrequencySchema>;
export type PreferenceCategory = z.infer<typeof preferenceCategorySchema>;
export type OnboardingPreferencesInput = z.infer<
  typeof onboardingPreferencesInputSchema
>;
export type OnboardingResponse = z.infer<typeof onboardingResponseSchema>;
