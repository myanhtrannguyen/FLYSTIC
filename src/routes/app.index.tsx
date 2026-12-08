import { GameLinks } from "@/components/game/GameLayout";
import { GameSprite } from "@/components/game/GameSprite";
import { useMascotGame } from "@/lib/game/game-context";
import { mascotName } from "@/lib/game/models";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type CSSProperties } from "react";
import {
  getLocalizedCollectionPoint,
  getTransactionStatus,
  localeToNumberFormat,
  PLASTIC_ICON,
  PLASTIC_SHORT,
  useFlystic,
  useTranslation,
} from "@/lib/flystic-store";

export const Route = createFileRoute("/app/")({
  component: StudentHome,
});

function StudentHome() {
  const { state } = useFlystic();
  const {
    game: { pet },
  } = useMascotGame();
  const u = state.user!;
  const myTransactions = state.transactions.filter(
    (transaction) => transaction.userId === u.id,
  );
  const recent = myTransactions.slice(0, 3);
  const confirmedCount = myTransactions.filter(
    (transaction) => getTransactionStatus(transaction) === "confirmed",
  ).length;
  const { t } = useTranslation();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 pb-8 pt-8 animate-fade-in lg:px-10 lg:pt-10">
        <header>
          <p className="text-sm text-muted-foreground">
            {t("studentGreeting")}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{u.name}</h1>
        </header>

        <div className="mt-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <div className="relative overflow-hidden rounded-3xl bg-foreground p-6 text-background shadow-[var(--shadow-pop)]">
            <div
              className="absolute -right-6 -top-6 text-7xl opacity-15 animate-float"
              style={{ "--r": "-15deg" } as CSSProperties}
            >
              ♻️
            </div>
            <div
              className="absolute -bottom-4 right-10 text-5xl opacity-10 animate-float"
              style={
                { "--r": "10deg", animationDelay: "1.2s" } as CSSProperties
              }
            >
              🧴
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-glow/70">
              {t("studentCurrentPoints")}
            </p>
            <p className="mt-1 text-4xl font-bold">
              {state.points.toLocaleString(localeToNumberFormat(state.locale))}{" "}
              <span className="text-base font-medium opacity-60">
                {t("studentPoints")}
              </span>
            </p>
          </div>
          <Stat
            label={t("studentCollected")}
            value={`${state.totalKg.toFixed(2)} kg`}
            tone="bg-leaf/20"
          />
          <Stat
            label={t("studentTransactions")}
            value={String(confirmedCount)}
            tone="bg-ocean/15"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            to="/app/scan"
            className="hover-scale rounded-2xl bg-primary p-4 text-center text-xs font-bold text-primary-foreground shadow-[var(--shadow-pop)]"
          >
            🔳
            <br />
            {t("studentScanQr")}
          </Link>
          <Link
            to="/app/identify"
            className="hover-scale rounded-2xl bg-card p-4 text-center text-xs font-bold ring-1 ring-border"
          >
            📷
            <br />
            {t("identifyTitle")}
          </Link>
          <Link
            to="/app/guide"
            className="hover-scale rounded-2xl bg-card p-4 text-center text-xs font-bold ring-1 ring-border"
          >
            📚
            <br />
            {t("studentGuideSorting")}
          </Link>
          <Link
            to="/app/leaderboard"
            className="hover-scale rounded-2xl bg-sunshine/40 p-4 text-center text-xs font-bold ring-1 ring-sunshine"
          >
            🏆
            <br />
            {t("studentLeaderboard")}
          </Link>
        </div>

        <section className="mt-6 rounded-3xl border border-primary/15 bg-card p-4">
          <div className="mb-3 flex items-center gap-3">
            <GameSprite
              mascot={pet.species}
              skin={pet.skin}
              level={pet.level}
              size={54}
            />
            <div>
              <h2 className="font-bold">
                {pet.nickname || t(mascotName[pet.species])}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("gameLevel", { level: pet.level })}
              </p>
            </div>
          </div>
          <GameLinks />
        </section>

        <Section title={t("studentRecentActivity") || "Hoạt động gần đây"}>
          {recent.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card p-5 text-center text-sm text-muted-foreground">
              {t("studentNoTransactions")}
            </p>
          ) : (
            <ul className="space-y-2">
              {recent.map((transaction) => (
                <li
                  key={transaction.id}
                  className="rounded-2xl border border-border bg-card p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      {
                        getLocalizedCollectionPoint(
                          transaction.collectionPoint,
                          t,
                        ).name
                      }
                    </p>
                    <span className="font-bold text-primary">
                      +{transaction.points}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {transaction.items.map((it, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {PLASTIC_ICON[it.plasticType]}{" "}
                        {PLASTIC_SHORT[it.plasticType]} × {it.quantity} kg
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className={`rounded-2xl border border-border p-4 ${tone}`}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
