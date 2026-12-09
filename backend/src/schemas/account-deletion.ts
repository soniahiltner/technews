import { z } from "zod";

export const accountDeletionRequestSchema = z.object({
  confirmation: z.literal("DELETE"),
});
