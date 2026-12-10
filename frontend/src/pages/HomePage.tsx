import { ArrowUpRight, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/button";
import { useNewsFeed } from "../hooks/useNewsFeed";
import type { NewsFeedItem } from "../schemas/news-feed";

function formatPublishedDate(value: string, language: string) {
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function NewsMeta({
  item,
  language,
}: {
  item: NewsFeedItem;
  language: string;
}) {
  const { t } = useTranslation();
  const categories = item.categories
    .map((category) =>
      t(`category.${category.slug}.name`, { defaultValue: category.name }),
    )
    .join(` ${language === "es" ? "y" : "and"} `);

  return (
    <div className="news-meta">
      <span>{item.sourceName}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={item.publishedAt}>
        {formatPublishedDate(item.publishedAt, language)}
      </time>
      {categories && (
        <>
          <span aria-hidden="true">·</span>
          <span>{categories}</span>
        </>
      )}
    </div>
  );
}

function FeaturedStory({
  item,
  language,
}: {
  item: NewsFeedItem;
  language: string;
}) {
  const { t } = useTranslation();

  return (
    <article className="featured-news">
      <NewsMeta item={item} language={language} />
      <h2>{item.title}</h2>
      {item.summary && <p className="featured-news-summary">{item.summary}</p>}
      <a
        className="news-story-link"
        href={item.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${t("homeReadStory")}: ${item.title}`}
      >
        {t("homeReadStory")}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    </article>
  );
}

function SecondaryStory({
  item,
  language,
}: {
  item: NewsFeedItem;
  language: string;
}) {
  return (
    <article className="secondary-news">
      <NewsMeta item={item} language={language} />
      <h3>
        <a href={item.url} target="_blank" rel="noreferrer">
          {item.title}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </h3>
      {item.summary && <p>{item.summary}</p>}
    </article>
  );
}

function NewsLoading() {
  const { t } = useTranslation();

  return (
    <div className="news-loading" role="status" aria-live="polite">
      <span className="sr-only">{t("homeLoadingNews")}</span>
      <div className="news-skeleton news-skeleton-featured" />
      <div className="news-grid">
        <div className="news-skeleton" />
        <div className="news-skeleton" />
      </div>
    </div>
  );
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { items, isLoading, error, refetch } = useNewsFeed();
  const language = i18n.resolvedLanguage ?? "es";
  const [featured, ...secondary] = items;

  return (
    <div className="news-home">
      <header className="news-masthead">
        <p className="news-wordmark">TechNews</p>
        <h1>{t("homeTitle")}</h1>
        <p>{t("homeDescription")}</p>
      </header>

      {isLoading ? (
        <NewsLoading />
      ) : error ? (
        <section className="news-state" role="alert">
          <h2>{t("homeErrorTitle")}</h2>
          <p>{t("homeErrorDescription")}</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t("retry")}
          </Button>
        </section>
      ) : !featured ? (
        <section className="news-state">
          <h2>{t("homeEmptyTitle")}</h2>
          <p>{t("homeEmptyDescription")}</p>
        </section>
      ) : (
        <>
          <FeaturedStory item={featured} language={language} />
          {secondary.length > 0 && (
            <section className="news-section" aria-labelledby="more-news-title">
              <h2 id="more-news-title">{t("homeMoreNews")}</h2>
              <div className="news-grid">
                {secondary.map((item) => (
                  <SecondaryStory
                    key={item.id}
                    item={item}
                    language={language}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
