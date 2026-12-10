import { ThemeToggle } from "../theme-toggle";

type AuthLayoutHeaderProps = {
  pageTitle: string;
};

export function AuthLayoutHeader({ pageTitle }: AuthLayoutHeaderProps) {
  return (
    <div className="auth-header">
      <div>
        <p className="product-brand" aria-hidden="true">Tech<span>News</span></p>
        <h1>{pageTitle}</h1>
      </div>
      <ThemeToggle />
    </div>
  );
}
