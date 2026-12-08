import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Droplet, Leaf, Megaphone, Swords } from "lucide-react";
import { CityScene } from "@/components/game/CityScene";
import {
  GameLayout,
  gameButton,
  gameInput,
  gamePanel,
  gamePrimary,
} from "@/components/game/GameLayout";
import { GameSprite } from "@/components/game/GameSprite";
import { useFlystic, useTranslation } from "@/lib/flystic-store";
import { useMascotGame } from "@/lib/game/game-context";
import {
  buildCity,
  buildingCost,
  buildingInfo,
  buildings,
  careForPet,
  cityPower,
  equipSkin,
  greenIndex,
  habitatName,
  habitats,
  mascotName,
  plastics,
  skinInfo,
  skins,
  species,
  stageIndex,
  xpThreshold,
  type Habitat,
  type Plastic,
} from "@/lib/game/models";

export const Route = createFileRoute("/app/city")({ component: CityPage });

const stages = [
  "petStageBaby",
  "petStageSprout",
  "petStageGuardian",
  "petStageLegend",
] as const;
const stageLevels = [1, 3, 6, 10] as const;

function CityPage() {
  const { t } = useTranslation();
  const { game, update } = useMascotGame();
  const { state } = useFlystic();
  const [reaction, setReaction] = useState("");
  const [previewLevel, setPreviewLevel] = useState<number>();
  const { pet, city } = game;
  const name = pet.nickname || t(mascotName[pet.species]);
  const xp = state.points + pet.bonusXp;
  const levelFloor = xpThreshold(pet.level);
  const levelGoal = xpThreshold(pet.level + 1);
  const xpLeft = Math.max(0, levelGoal - xp);
  const residents = Array.from(
    new Map(
      game.campaigns
        .flatMap((campaign) => campaign.members)
        .filter((member) => member.id !== state.user?.id)
        .map((member) => [member.id, member]),
    ).values(),
  );

  function care(action: Parameters<typeof careForPet>[1]) {
    const saved = update((current) =>
      careForPet(current, action, state.points),
    );
    if (saved) {
      setReaction(
        action === "upgrade"
          ? t("gameLevel", { level: pet.level + 1 })
          : action === "feed"
            ? "+15 XP"
            : action === "water"
              ? "+10 🌱"
              : t("petMsgTap"),
      );
      setPreviewLevel(undefined);
    }
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update((current) => ({
      ...current,
      pet: {
        ...current.pet,
        nickname: String(form.get("nickname") ?? "")
          .trim()
          .slice(0, 40),
        favorite: form.get("favorite") as Plastic,
        habitat: form.get("habitat") as Habitat,
      },
    }));
  }

  return (
    <GameLayout title={t("gameCity")}>
      <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
        <section className={gamePanel}>
          <CityScene city={city} habitat={pet.habitat}>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
              <button
                type="button"
                onClick={() => care("pat")}
                aria-label={t("gamePat")}
                className="rounded-xl focus-visible:outline-2 focus-visible:outline-primary"
              >
                <GameSprite
                  mascot={pet.species}
                  skin={pet.skin}
                  level={previewLevel ?? pet.level}
                  size={90}
                />
              </button>
              <p className="whitespace-nowrap rounded-md bg-foreground/85 px-2 py-0.5 text-xs font-bold text-background">
                {name}
              </p>
            </div>
            {residents.slice(0, 4).map((member, index) => (
              <div
                key={member.id}
                title={member.nickname || t(mascotName[member.mascot])}
                className="game-mascot-walk absolute bottom-4"
                style={{
                  left: `${[8, 24, 67, 82][index]}%`,
                  animationDelay: `${index * -0.9}s`,
                }}
              >
                <GameSprite
                  mascot={member.mascot}
                  skin={member.skin}
                  size={36}
                />
              </div>
            ))}
          </CityScene>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">{t("petCompanionTitle")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("gameLevel", { level: previewLevel ?? pet.level })} ·{" "}
                {t(stages[stageIndex(previewLevel ?? pet.level)])}
              </p>
            </div>
            <p className="rounded-xl bg-secondary px-3 py-2 text-sm font-semibold">
              {t("gameBond")} {pet.bond}%
            </p>
          </div>
          <label className="mt-4 block text-xs font-semibold text-muted-foreground">
            XP {Math.max(0, Math.min(xp, levelGoal) - levelFloor)} /{" "}
            {levelGoal - levelFloor}
            <progress
              className="game-progress mt-1 block h-2 w-full"
              max={levelGoal - levelFloor}
              value={Math.max(0, Math.min(xp, levelGoal) - levelFloor)}
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={gameButton}
              onClick={() => care("pat")}
            >
              {t("gamePat")}
            </button>
            <button
              type="button"
              className={gameButton}
              onClick={() => care("feed")}
            >
              {t("petFeedButton", { xp: 15 })}
            </button>
            <button
              type="button"
              className={gamePrimary}
              disabled={xpLeft > 0 || pet.level >= 99}
              onClick={() => care("upgrade")}
            >
              {t("petUpgradeButton", { level: pet.level + 1 })}
            </button>
          </div>
          <p
            role="status"
            className="mt-2 min-h-5 text-sm text-muted-foreground"
          >
            {reaction ||
              (xpLeft > 0 && pet.level < 99
                ? t("petNeedMoreXp", { xp: xpLeft })
                : "")}
          </p>
        </section>

        <section className={gamePanel}>
          <h2 className="text-xl font-bold">{t("gameResources")}</h2>
          <dl className="mt-4 grid gap-2 text-sm">
            <div className="rounded-xl bg-primary/10 p-3 font-semibold">
              {t("citySeedLabel", { seeds: city.seeds })}
            </div>
            <div className="rounded-xl bg-ocean/10 p-3 font-semibold">
              {t("cityWaterLabel", { water: city.water })}
            </div>
            <div className="rounded-xl bg-secondary p-3 font-semibold">
              {t("cityGreenIndex")} {greenIndex(city)}% ·{" "}
              {t("cityTreesPlanted", { count: city.trees })}
            </div>
            <div className="rounded-xl bg-secondary p-3 font-semibold">
              {t("cityBonusPower", { power: cityPower(city) })}
            </div>
          </dl>
          <button
            className={`${gamePrimary} mt-4`}
            type="button"
            disabled={city.water === 0}
            onClick={() => care("water")}
          >
            <Droplet size={16} aria-hidden="true" />
            {t("cityWaterButton")}
          </button>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link className={gameButton} to="/app/campaign">
              <Megaphone size={16} aria-hidden="true" />
              {t("campaignNavBtn")}
            </Link>
            <Link className={gameButton} to="/app/arena">
              <Swords size={16} aria-hidden="true" />
              {t("gameArena")}
            </Link>
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className={gamePanel}>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Leaf size={20} aria-hidden="true" />
            {t("gameBuildList")}
          </h2>
          <ul className="mt-4 space-y-2">
            {buildings.map((id) => {
              const item = buildingInfo[id];
              const level = city.buildings[id];
              const cost = buildingCost(id, level);
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary p-3"
                >
                  <div>
                    <p className="text-sm font-bold">
                      {item.icon} {t(item.name)} · {t("gameLevel", { level })}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t(item.description)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={gameButton}
                    disabled={level >= 3 || city.seeds < cost}
                    onClick={() => update((current) => buildCity(current, id))}
                  >
                    {level >= 3
                      ? t("cityMaxLevel")
                      : `${t("cityBuildButton")} · ${cost} 🌱`}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={gamePanel}>
          <h2 className="text-xl font-bold">{t("gameChooseMascot")}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {species.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === pet.species}
                className={`${gameButton} flex-col ${id === pet.species ? "border-primary bg-primary/10" : ""}`}
                onClick={() => {
                  update((current) => ({
                    ...current,
                    pet: { ...current.pet, species: id },
                  }));
                  setPreviewLevel(undefined);
                }}
              >
                <GameSprite mascot={id} size={36} animate={false} />
                {t(mascotName[id])}
              </button>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-bold">{t("petEvolutionRoadmap")}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {stageLevels.map((level, index) => (
              <button
                key={level}
                type="button"
                aria-pressed={previewLevel === level}
                className={gameButton}
                onClick={() =>
                  setPreviewLevel((current) =>
                    current === level ? undefined : level,
                  )
                }
              >
                {t(stages[index])} · Lv.{level}
              </button>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-bold">{t("gameCustomize")}</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {skins.map((skin) => {
              const owned = pet.unlockedSkins.includes(skin);
              const item = skinInfo[skin];
              return (
                <button
                  key={skin}
                  type="button"
                  className={gameButton}
                  disabled={
                    pet.skin === skin ||
                    (!owned &&
                      (pet.level < item.minimum || city.seeds < item.cost))
                  }
                  onClick={() => update((current) => equipSkin(current, skin))}
                >
                  <GameSprite
                    mascot={pet.species}
                    skin={skin}
                    size={36}
                    animate={false}
                  />
                  <span className="text-left">
                    {t(item.name)}
                    <span className="block text-xs text-muted-foreground">
                      {pet.skin === skin
                        ? t("gameActive")
                        : owned
                          ? t("gameEquip")
                          : `${t("gameUnlock", { seeds: item.cost })} · Lv.${item.minimum}`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <form
            className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
            onSubmit={saveProfile}
          >
            <label className="text-sm font-medium sm:col-span-2">
              {t("personalizeNicknameLabel")}
              <input
                className={gameInput}
                name="nickname"
                defaultValue={pet.nickname}
                maxLength={40}
              />
            </label>
            <label className="text-sm font-medium">
              {t("personalizeHabitatLabel")}
              <select
                className={gameInput}
                name="habitat"
                defaultValue={pet.habitat}
              >
                {habitats.map((habitat) => (
                  <option key={habitat} value={habitat}>
                    {t(habitatName[habitat])}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              {t("personalizePlasticLabel")}
              <select
                className={gameInput}
                name="favorite"
                defaultValue={pet.favorite}
              >
                {plastics.map((plastic) => (
                  <option key={plastic} value={plastic}>
                    {plastic}
                  </option>
                ))}
              </select>
            </label>
            <button
              className={`${gamePrimary} justify-self-start sm:col-span-2`}
              type="submit"
            >
              {t("personalizeSaveButton")}
            </button>
          </form>
        </section>
      </div>

      {residents.length > 0 && (
        <section className={gamePanel}>
          <h2 className="text-xl font-bold">{t("gameResidents")}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {residents.map((resident) => (
              <li
                key={resident.id}
                className="flex items-center gap-2 rounded-xl bg-secondary p-2 text-sm font-semibold"
              >
                <GameSprite
                  mascot={resident.mascot}
                  skin={resident.skin}
                  size={36}
                />
                {resident.nickname || t(mascotName[resident.mascot])}
              </li>
            ))}
          </ul>
        </section>
      )}
    </GameLayout>
  );
}
