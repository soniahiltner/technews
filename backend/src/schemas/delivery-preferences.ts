import { z } from "zod";

export const digestFrequencySchema = z.enum(["daily", "weekly", "monthly"]);

export const deliveryPreferencesUpdateSchema = z
  .object({
    frequency: digestFrequencySchema,
    pausedUntil: z.iso.datetime({ offset: true }).nullable().optional(),
  })
  .transform((values) => ({
    ...values,
    pausedUntil: values.pausedUntil ? new Date(values.pausedUntil) : null,
  }))
  .refine(
    (values) =>
      values.pausedUntil === null ||
      values.pausedUntil.getTime() > Date.now(),
    {
      message: "Pause until must be a future date.",
      path: ["pausedUntil"],
    },
  );

export type DeliveryPreferencesUpdate = z.infer<
  typeof deliveryPreferencesUpdateSchema
>;
