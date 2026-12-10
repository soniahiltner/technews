import { z } from "zod";

export const newsVoteValueSchema = z.enum(["useful", "notUseful"]).nullable();
export const newsVoteSchema = z.object({
  value: newsVoteValueSchema,
});

export type NewsVoteValue = Exclude<z.infer<typeof newsVoteValueSchema>, null>;
