import { createFileRoute, Link } from "@tanstack/react-router";
import { Swords } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CityScene } from "@/components/game/CityScene";
import {
  GameLayout,
  gameButton,
  gamePanel,
  gamePrimary,
} from "@/components/game/GameLayout";
import { GameSprite } from "@/components/game/GameSprite";
import { useFlystic, useTranslation } from "@/lib/flystic-store";
import { useMascotGame } from "@/lib/game/game-context";
import {
  arenaTier,
  battleReward,
  mascotStats,
  moves,
  opponents,
  playTurn,
  saveBattleResult,
  startBattle,
  weekStart,
  type Battle,
  type Move,
  type Opponent,
} from "@/lib/game/battle";
import { mascotName } from "@/lib/game/models";

export const Route = createFileRoute("/app/arena")({ component: ArenaPage });

const moveLabels = {
  strike: {
    name: "battleMoveStrike",
    description: "battleMoveStrikeDesc",
    icon: "🍃",
  },
  shield: {
    name: "battleMoveShield",
    description: "battleMoveShieldDesc",
    icon: "🛡️",
  },
  burst: {
    name: "battleMoveBurst",
    description: "battleMoveBurstDesc",
    icon: "⚡",
  },
} as const;

function ArenaPage() {
  const { t } = useTranslation();
  const { state } = useFlystic();
  const { game, update } = useMascotGame();
  const [battle, setBattle] = useState<Battle | null>(null);
  const liveBattle = useRef<Battle | null>(null);
  const turnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playingTurn, setPlayingTurn] = useState(false);

  useEffect(
    () => () => {
      if (turnTimer.current) clearTimeout(turnTimer.current);
    },
    [],
  );
  const [reward, setReward] = useState<ReturnType<typeof battleReward> | null>(
    null,
  );
  const { pet, arena } = game;
  const companion = pet.nickname || t(mascotName[pet.species]);
  const monday = weekStart();
  const weekly = state.transactions.filter(
    (tx) =>
      tx.userId === state.user?.id &&
      tx.status === "confirmed" &&
      (tx.confirmedAt ?? tx.createdAt) >= monday,
  );
  const weeklyKg = weekly.reduce((total, tx) => total + tx.weightKg, 0);
  const cleanKg = weekly
    .flatMap((tx) => tx.items)
    .reduce(
      (total, item) =>
        total + (item.cleanliness === "CLEAN" ? item.quantity : 0),
      0,
    );
  const cleanRatio = weeklyKg > 0 ? Math.min(1, cleanKg / weeklyKg) : 0;
  const stats = mascotStats(game, weeklyKg, cleanRatio);

  function challenge(opponent: Opponent) {
    const next = startBattle(opponent, stats);
    liveBattle.current = next;
    setBattle(next);
    setReward(null);
  }

  function exit() {
    liveBattle.current = null;
    if (turnTimer.current) clearTimeout(turnTimer.current);
    turnTimer.current = null;
    setPlayingTurn(false);
    setBattle(null);
    setReward(null);
  }

  function turn(move: Move) {
    const previous = liveBattle.current;
    if (!previous || turnTimer.current) return;
    const next = playTurn(previous, move);
    if (next === previous) return;
    liveBattle.current = next;
    setBattle(next);
    if (!next.result) {
      setPlayingTurn(true);
      turnTimer.current = setTimeout(() => {
        turnTimer.current = null;
        setPlayingTurn(false);
      }, 360);
      return;
    }
    let prize: ReturnType<typeof battleReward> | null = null;
    if (
      update((current) => {
        prize = battleReward(next, current.arena.rp);
        return saveBattleResult(current, next);
      })
    )
      setReward(prize);
  }

  function historyText(entry: Battle["turns"][number]) {
    if (entry.move === "assist")
      return t("battleLogAssist", {
        mascot: t(mascotName[pet.favorite]),
        heal: entry.healed,
        dmg: entry.damage,
      });
    if (entry.move === "shield")
      return t("battleLogShield", { pet: companion, heal: entry.healed });
    if (entry.move === "burst")
      return t("battleLogBurst", { pet: companion, dmg: entry.damage });
    return t("battleLogPlayerHit", {
      pet: companion,
      move: t("battleMoveStrike"),
      dmg: entry.damage,
    });
  }

  return (
    <GameLayout title={t("gameArena")} description={t("gameBattleTraining")}>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        {battle ? (
          <section className={gamePanel}>
            <div className="mb-3 grid grid-cols-2 gap-3">
              <Health
                name={companion}
                hp={battle.playerHp}
                max={battle.stats.maxHp}
              />
              <Health
                name={battle.opponent.petName}
                hp={battle.enemyHp}
                max={battle.opponent.maxHp}
              />
            </div>
            <CityScene city={game.city} habitat={pet.habitat}>
              <div className="absolute inset-x-[12%] bottom-3 flex items-end justify-between gap-4">
                <div
                  key={`player-${battle.turns.length}`}
                  className={battle.turns.length ? "game-mascot-turn" : ""}
                >
                  <GameSprite
                    mascot={pet.species}
                    skin={pet.skin}
                    level={pet.level}
                    size={90}
                  />
                </div>
                <div
                  key={`opponent-${battle.turns.length}`}
                  className={
                    battle.turns.at(-1)?.counter ? "game-mascot-turn" : ""
                  }
                  style={{ "--turn-direction": "-18px" } as CSSProperties}
                >
                  <span className="inline-block -scale-x-100">
                    <GameSprite
                      mascot={battle.opponent.species}
                      skin={battle.opponent.skin}
                      level={battle.opponent.level}
                      size={90}
                    />
                  </span>
                </div>
              </div>
              {battle.turns.at(-1)?.move === "assist" && (
                <div className="game-mascot-turn absolute bottom-6 left-[40%]">
                  <GameSprite mascot={pet.favorite} size={54} />
                </div>
              )}
            </CityScene>

            {battle.result ? (
              <div role="status" className="mt-4 rounded-2xl bg-primary/10 p-4">
                <h2 className="text-xl font-bold">
                  {t(
                    battle.result === "won"
                      ? "gameBattleWon"
                      : "gameBattleLost",
                  )}
                </h2>
                {reward && (
                  <p className="mt-2 text-sm">
                    {reward.rp > 0 ? "+" : ""}
                    {reward.rp} RP · +{reward.xp} XP ·{" "}
                    {t("citySeedLabel", { seeds: reward.seeds })}
                  </p>
                )}
                <button
                  type="button"
                  onClick={exit}
                  className={`${gamePrimary} mt-3`}
                >
                  {t("battlePlayAgain")}
                </button>
              </div>
            ) : (
              <>
                <p className="mt-4 text-sm font-bold">
                  {t("gameEnergy", { charge: battle.charge })}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {moves.map((move) => {
                    const assist = move === "assist";
                    const label = assist
                      ? t(
                          battle.assistUsed
                            ? "gameAssistUsed"
                            : "battleAssistBtn",
                          { name: t(mascotName[pet.favorite]) },
                        )
                      : t(moveLabels[move].name);
                    return (
                      <button
                        key={move}
                        type="button"
                        className={`${gameButton} justify-start text-left`}
                        disabled={
                          playingTurn ||
                          (move === "burst"
                            ? battle.charge < 2
                            : assist && battle.assistUsed)
                        }
                        onClick={() => turn(move)}
                      >
                        {assist ? (
                          <GameSprite
                            mascot={pet.favorite}
                            size={36}
                            animate={false}
                          />
                        ) : (
                          <span aria-hidden="true" className="text-lg">
                            {moveLabels[move].icon}
                          </span>
                        )}
                        <span>
                          {label}
                          <span className="block text-xs text-muted-foreground">
                            {t(
                              assist
                                ? "gameAssistHint"
                                : moveLabels[move].description,
                            )}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className={`${gameButton} mt-3`}
                  onClick={exit}
                >
                  {t("gameLeaveBattle")}
                </button>
              </>
            )}

            {battle.turns.length > 0 && (
              <section
                className="mt-5 border-t border-border pt-4"
                aria-live="polite"
              >
                <h3 className="text-sm font-bold">{t("gameBattleLog")}</h3>
                <ol
                  reversed
                  start={battle.turns.length}
                  className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted-foreground"
                >
                  {battle.turns
                    .slice(-4)
                    .reverse()
                    .map((entry, index) => (
                      <li key={battle.turns.length - index}>
                        {historyText(entry)}{" "}
                        {entry.counter > 0 &&
                          t("battleLogEnemyHit", {
                            enemy: battle.opponent.petName,
                            dmg: entry.counter,
                          })}
                      </li>
                    ))}
                </ol>
              </section>
            )}
          </section>
        ) : (
          <section className={gamePanel}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{t("gameOpponentList")}</h2>
              <button
                type="button"
                className={gamePrimary}
                onClick={() =>
                  challenge(
                    [...opponents].sort(
                      (a, b) =>
                        Math.abs(a.rp - arena.rp) - Math.abs(b.rp - arena.rp),
                    )[0],
                  )
                }
              >
                <Swords size={16} aria-hidden="true" />
                {t("battleQuickMatch")}
              </button>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {opponents.map((opponent) => (
                <li
                  key={opponent.id}
                  className="rounded-2xl border border-border bg-secondary/60 p-4"
                >
                  <div className="flex items-center gap-2">
                    <GameSprite
                      mascot={opponent.species}
                      skin={opponent.skin}
                      level={opponent.level}
                      size={54}
                    />
                    <div className="min-w-0">
                      <p className="font-bold">{opponent.petName}</p>
                      <p className="text-xs text-muted-foreground">
                        {opponent.name} · Lv.{opponent.level}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold">{opponent.rp} RP</span>
                    <button
                      type="button"
                      className={gameButton}
                      onClick={() => challenge(opponent)}
                    >
                      {t("battleChallengeBtn")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside className={gamePanel}>
          <div className="flex items-center gap-2">
            <GameSprite
              mascot={pet.species}
              skin={pet.skin}
              level={pet.level}
              size={54}
            />
            <div className="min-w-0">
              <h2 className="break-words font-bold">{companion}</h2>
              <p className="text-sm text-muted-foreground">
                {t("gameLevel", { level: pet.level })}
              </p>
            </div>
          </div>
          <dl className="mt-4 grid gap-2 text-sm">
            <div className="rounded-xl bg-primary/10 p-3 font-bold">
              {arena.rp} RP · {t(arenaTier(arena.rp))}
            </div>
            <div className="rounded-xl bg-secondary p-3">
              {t("gameRecord", { wins: arena.wins, losses: arena.losses })} ·{" "}
              {t("gameStreak", { count: arena.streak })}
            </div>
            <div className="rounded-xl bg-secondary p-3">
              {t("battleWeeklyKgLabel")} · {weeklyKg.toFixed(2)} kg
            </div>
            <div className="rounded-xl bg-secondary p-3">
              {t("battleWeeklyCleanLabel")} · {Math.round(cleanRatio * 100)}%
            </div>
          </dl>
          <Link to="/app/city" className={`${gameButton} mt-4`}>
            {t("gameCity")}
          </Link>
        </aside>
      </div>
    </GameLayout>
  );
}

function Health({ name, hp, max }: { name: string; hp: number; max: number }) {
  return (
    <label className="block text-sm font-bold">
      {name}
      <span className="ml-2 text-xs font-normal text-muted-foreground">
        {hp}/{max} HP
      </span>
      <progress
        value={hp}
        max={max}
        className="game-progress mt-1 block h-2 w-full"
      />
    </label>
  );
}
