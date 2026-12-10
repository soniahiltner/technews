import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNewsVote } from "../hooks/useNewsVote";
import type { NewsVoteValue } from "../schemas/news-votes";
import { Button } from "./ui/button";

type NewsFeedbackProps = {
  newsItemId: string;
  value: NewsVoteValue | null;
};

export function NewsFeedback({ newsItemId, value }: NewsFeedbackProps) {
  const { t } = useTranslation();
  const { setVote, isSaving, error } = useNewsVote(newsItemId);

  return (
    <div className="news-feedback">
      <span>{t("newsFeedbackPrompt")}</span>
      <div className="news-feedback-actions" role="group" aria-label={t("newsFeedbackActions")}>
        <Button
          type="button"
          variant={value === "useful" ? "secondary" : "ghost"}
          size="sm"
          aria-pressed={value === "useful"}
          disabled={isSaving}
          onClick={() => void setVote(value, "useful")}
        >
          <ThumbsUp className="size-3.5" aria-hidden="true" />
          {t("newsUseful")}
        </Button>
        <Button
          type="button"
          variant={value === "notUseful" ? "secondary" : "ghost"}
          size="sm"
          aria-pressed={value === "notUseful"}
          disabled={isSaving}
          onClick={() => void setVote(value, "notUseful")}
        >
          <ThumbsDown className="size-3.5" aria-hidden="true" />
          {t("newsNotUseful")}
        </Button>
      </div>
      {error && <p role="alert">{t("newsFeedbackError")}</p>}
    </div>
  );
}
