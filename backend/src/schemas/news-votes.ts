import { z } from "zod";

export const newsVoteSchema = z.object({
  value: z.enum(["useful", "notUseful"]),
});

export type NewsVoteInput = z.infer<typeof newsVoteSchema>;
