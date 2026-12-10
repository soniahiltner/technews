import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
        continue: "Continue",
        previous: "Previous",
        review: "Review",
        readingPreferences: "Reading and delivery",
        onboardingProgress: "Setup progress",
        interestsSelected: "3 of 5 interests selected",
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
      screen.getByRole("checkbox", { name: /Artificial Intelligence/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "News about models, research, machine learning, assistants, and practical AI applications.",
      ),
    ).toBeInTheDocument();
  });

  it("divide onboarding en pasos y bloquea avanzar con menos de tres intereses", async () => {
    const user = userEvent.setup();
    const categories = [
      { id: "ia", name: "IA", slug: "ia", description: "IA" },
      { id: "dev", name: "Dev", slug: "dev", description: "Dev" },
      { id: "cloud", name: "Cloud", slug: "cloud", description: "Cloud" },
    ];
    const props = {
      categories,
      categoryIds: ["ia", "dev"],
      primaryCategoryId: "ia",
      language: "es" as const,
      frequency: "daily" as const,
      isSaving: false,
      error: "",
      onToggleCategory: vi.fn(),
      onPrimaryCategoryChange: vi.fn(),
      onLanguageChange: vi.fn(),
      onFrequencyChange: vi.fn(),
      onSubmit: vi.fn(),
      submitLabel: "Save",
      variant: "onboarding" as const,
    };
    const { rerender } = render(<PreferencesForm {...props} />);

    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();

    rerender(
      <PreferencesForm
        {...props}
        categoryIds={["ia", "dev", "cloud"]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByText("Language")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /IA/ })).not.toBeInTheDocument();
  });
});
