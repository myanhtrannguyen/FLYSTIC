import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Gamepad2, Leaf, Megaphone } from "lucide-react";
import { useTranslation } from "@/lib/flystic-store";
import { useMascotGame } from "@/lib/game/game-context";

export const gamePanel =
  "rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6";
export const gameButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45";
export const gamePrimary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45";
export const gameInput =
  "mt-1 min-h-10 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary";

export function GameLinks() {
  const { t } = useTranslation();
  const links = [
    { to: "/app/city", name: t("gameCity"), icon: Leaf },
    { to: "/app/campaign", name: t("campaignNavBtn"), icon: Megaphone },
    { to: "/app/arena", name: t("gameArena"), icon: Gamepad2 },
  ] as const;
  return (
    <nav className="flex flex-wrap gap-2">
      {links.map(({ to, name, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true }}
          activeProps={{
            className: "border-primary/30 bg-primary/10 text-primary",
          }}
          className={gameButton}
        >
          <Icon size={16} aria-hidden="true" />
          {name}
        </Link>
      ))}
    </nav>
  );
}

export function GameLayout({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const { storageError } = useMascotGame();
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-8 lg:py-8">
      <header className="space-y-3">
        <GameLinks />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-3xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
        <p className="text-xs text-muted-foreground">{t("gameLocal")}</p>
      </header>
      {storageError && (
        <p role="alert" className="text-sm text-coral">
          {t("gameStorageError")}
        </p>
      )}
      {children}
    </div>
  );
}
