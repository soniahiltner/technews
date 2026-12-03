import { z } from "zod";

export const preferredLanguageSchema = z.enum(["es", "en"]);
export const digestFrequencySchema = z.enum(["daily", "weekly", "monthly"]);

export const languagePreferencesUpdateSchema = z.object({
  language: preferredLanguageSchema,
});

export const onboardingPreferencesUpdateSchema = z
  .object({
    language: preferredLanguageSchema,
    frequency: digestFrequencySchema.default("daily"),
    categoryIds: z
      .array(z.string().min(1))
      .min(3, "Select between 3 and 5 interests.")
      .max(5, "Select between 3 and 5 interests.")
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

export type LanguagePreferencesUpdate = z.infer<
  typeof languagePreferencesUpdateSchema
>;
export type OnboardingPreferencesUpdate = z.infer<
  typeof onboardingPreferencesUpdateSchema
>;
