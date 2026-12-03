import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PreferencesForm } from "./PreferencesForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      ({
        interests: "Interests",
        interestsDescription: "Choose 3 to 5 categories.",
        primaryInterest: "Primary interest",
        language: "Language",
        digestFrequency: "Digest frequency",
        spanish: "Español",
        english: "English",
        daily: "Daily",
        weekly: "Weekly",
        monthly: "Monthly",
        saving: "Saving...",
        "category.inteligencia-artificial.name": "Artificial Intelligence",
        "category.inteligencia-artificial.description":
          "News about models, research, machine learning, assistants, and practical AI applications.",
      })[key] ?? key,
  }),
}));

describe("PreferencesForm", () => {
  it("traduce nombre y descripción de una categoría por slug", () => {
    render(
      <PreferencesForm
        categories={[
          {
            id: "inteligencia-artificial",
            name: "Inteligencia artificial",
            slug: "inteligencia-artificial",
            description: "Descripción española",
          },
        ]}
        categoryIds={["inteligencia-artificial"]}
        primaryCategoryId="inteligencia-artificial"
        language="en"
        frequency="daily"
        isSaving={false}
        error=""
        onToggleCategory={() => undefined}
        onPrimaryCategoryChange={() => undefined}
        onLanguageChange={() => undefined}
        onFrequencyChange={() => undefined}
        onSubmit={() => undefined}
        submitLabel="Save"
      />,
    );

    expect(
      screen.getByRole("button", { name: /Artificial Intelligence/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "News about models, research, machine learning, assistants, and practical AI applications.",
      ),
    ).toBeInTheDocument();
  });
});
