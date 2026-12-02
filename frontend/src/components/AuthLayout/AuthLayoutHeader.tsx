import { ThemeToggle } from "../theme-toggle";

type AuthLayoutHeaderProps = {
  pageTitle: string;
};

export function AuthLayoutHeader({ pageTitle }: AuthLayoutHeaderProps) {
  return (
    <div className="top-nav">
      <h1>{pageTitle}</h1>
      <ThemeToggle />
    </div>
  );
}
