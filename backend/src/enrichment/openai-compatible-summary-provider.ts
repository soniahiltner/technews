import { z } from "zod";
import type {
  NewsSummaryProvider,
  NewsSummaryInput,
  NewsSummaryProviderResult,
} from "./news-summary-provider.js";

type OpenAiCompatibleConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
  maxOutputChars: number;
};

const chatCompletionSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable(),
        }),
      }),
    )
    .min(1),
});

export class OpenAiCompatibleSummaryProvider
  implements NewsSummaryProvider
{
  readonly provider = "openai-compatible";

  constructor(private readonly config: OpenAiCompatibleConfig) {}

  async generate(
    input: NewsSummaryInput,
  ): Promise<NewsSummaryProviderResult> {
    const prompt = buildPrompt(input, this.config.maxOutputChars);
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      this.config.timeoutMs,
    );

    try {
      const response = await fetch(
        `${this.config.baseUrl.replace(/\/+$/, "")}/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.config.model,
            messages: [
              {
                role: "system",
                content:
                  "You create short factual news summaries in the requested language. Use only the supplied title and description. Do not invent facts.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.2,
          }),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error(
          `LLM request failed with status ${response.status}.`,
        );
      }

      const parsed = chatCompletionSchema.parse(await response.json());
      const content = parsed.choices[0]?.message.content?.trim();
      if (!content) {
        throw new Error("LLM returned an empty summary.");
      }
      if (content.length > this.config.maxOutputChars) {
        throw new Error("LLM summary exceeds the configured output limit.");
      }
      if (content.trim().toLowerCase() === input.title.trim().toLowerCase()) {
        throw new Error("LLM summary repeats only the original title.");
      }

      return {
        content,
        model: this.config.model,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

function buildPrompt(
  input: NewsSummaryInput,
  maxOutputChars: number,
) {
  const language =
    input.language === "es"
      ? "Spanish"
      : "English";
  const description = input.description?.trim() || "No description available.";

  return [
    `Write a short factual summary in ${language}.`,
    `Maximum length: ${maxOutputChars} characters.`,
    "Use only the title and description below.",
    "Do not invent facts, conclusions, or opinions.",
    "Do not substantially reproduce the original text.",
    `Original URL: ${input.url}`,
    `Title: ${input.title}`,
    `Description: ${description}`,
  ].join("\n");
}
