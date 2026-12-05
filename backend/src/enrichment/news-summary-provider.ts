export type SummaryLanguage = "es" | "en";

export type NewsSummaryInput = {
  title: string;
  description: string | null;
  url: string;
  language: SummaryLanguage;
};

export type NewsSummaryProviderResult = {
  content: string;
  model: string;
};

export interface NewsSummaryProvider {
  readonly provider: string;
  generate(input: NewsSummaryInput): Promise<NewsSummaryProviderResult>;
}
