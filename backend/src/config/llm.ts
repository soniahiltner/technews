import { z } from "zod";

const llmConfigSchema = z.object({
  apiKey: z.string().min(1).optional(),
  baseUrl: z.url("https://api.openai.com/v1"),
  model: z.string().min(1).default("gpt-4o-mini"),
  timeoutMs: z.coerce.number().int().positive().default(15000),
  maxOutputChars: z.coerce.number().int().positive().default(500),
});

export function getLlmConfig() {
  return llmConfigSchema.parse({
    apiKey: process.env.LLM_API_KEY?.trim() || undefined,
    baseUrl: process.env.LLM_BASE_URL?.trim(),
    model: process.env.LLM_MODEL?.trim(),
    timeoutMs: process.env.LLM_TIMEOUT_MS,
    maxOutputChars: process.env.LLM_MAX_OUTPUT_CHARS,
  });
}
