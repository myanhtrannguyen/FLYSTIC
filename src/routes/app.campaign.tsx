import { createFileRoute } from "@tanstack/react-router";
import {
  Camera,
  ClipboardCopy,
  ImagePlus,
  Megaphone,
  Plus,
  Trophy,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CityScene } from "@/components/game/CityScene";
import {
  GameLayout,
  gameButton,
  gameInput,
  gamePanel,
  gamePrimary,
} from "@/components/game/GameLayout";
import { GameSprite } from "@/components/game/GameSprite";
import { PLASTIC_BASE, useFlystic, useTranslation } from "@/lib/flystic-store";
import { useMascotGame } from "@/lib/game/game-context";
import {
  addCampaignPhoto,
  campaignRanking,
  createCampaign,
  isPreset,
  playerMember,
  presetCampaign,
  readCampaignCode,
  updateCampaign,
} from "@/lib/game/campaign";
import {
  mascotName,
  plastics,
  species,
  type Campaign,
  type CampaignPhoto,
  type MascotId,
  type Plastic,
} from "@/lib/game/models";
import { deletePhoto, getPhoto, savePhoto } from "@/lib/game/photos";
import {
  checkImageFile,
  IMAGE_ACCEPT,
  prepareImageFile,
} from "@/lib/recognition-image";
import petPhoto from "@/assets/plastic-pet.jpg";
import ppPhoto from "@/assets/plastic-pp.jpg";

export const Route = createFileRoute("/app/campaign")({
  validateSearch: (search): { code?: string } => ({
    code:
      typeof search.code === "string" ? search.code.slice(0, 32) : undefined,
  }),
  component: CampaignPage,
});

function CampaignPage() {
  const { code } = Route.useSearch();
  const { state } = useFlystic();
  const { t } = useTranslation();
  const { game, update } = useMascotGame();
  const user = state.user!;
  const [selected, setSelected] = useState<string>();
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const active =
    game.campaigns.find((item) => item.id === selected) ?? game.campaigns[0];

  function join(input: string, showResults = false) {
    const normalized = readCampaignCode(input);
    const existing = game.campaigns.find(
      (campaign) => campaign.code === normalized,
    );
    if (existing && !showResults) {
      setSelected(existing.id);
      setMessage("");
      return;
    }
    if (!isPreset(normalized)) {
      setMessage(t("campaignJoinNotFound"));
      return;
    }
    const campaign = presetCampaign(
      normalized,
      playerMember(user, game.pet),
      t,
      showResults,
    );
    if (
      update((current) => ({
        ...current,
        campaigns: [
          campaign,
          ...current.campaigns.filter((item) => item.id !== campaign.id),
        ],
      }))
    ) {
      setSelected(campaign.id);
      setMessage("");
    }
  }

  function openCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const targetKg = Number(form.get("target"));
    if (!title || !Number.isFinite(targetKg) || targetKg < 1 || targetKg > 1000)
      return;
    const campaign = createCampaign({
      title,
      targetKg,
      description: String(form.get("description") ?? ""),
      habitat: game.pet.habitat,
      member: playerMember(user, game.pet),
    });
    if (
      update((current) => ({
        ...current,
        campaigns: [campaign, ...current.campaigns],
      }))
    ) {
      setSelected(campaign.id);
      setShowCreate(false);
    }
  }

  return (
    <GameLayout
      title={t("campaignTitle")}
      description={t("gameCampaignSummary")}
    >
      <div className="grid items-start gap-5 xl:grid-cols-[290px_minmax(0,1fr)]">
        <aside className={`${gamePanel} space-y-4`}>
          <button
            type="button"
            className={gamePrimary}
            onClick={() => setShowCreate((value) => !value)}
            aria-expanded={showCreate}
          >
            <Plus size={16} aria-hidden="true" />
            {t("campaignCreateTitle")}
          </button>
          {showCreate && (
            <form
              className="space-y-3 rounded-2xl border border-border p-3"
              onSubmit={openCampaign}
            >
              <label className="block text-sm font-medium">
                {t("campaignNameLabel")}
                <input
                  className={gameInput}
                  name="title"
                  required
                  maxLength={100}
                />
              </label>
              <label className="block text-sm font-medium">
                {t("campaignDescLabel")}
                <textarea
                  className={gameInput}
                  name="description"
                  rows={2}
                  maxLength={500}
                />
              </label>
              <label className="block text-sm font-medium">
                {t("campaignTargetKgLabel")}
                <input
                  className={gameInput}
                  name="target"
                  type="number"
                  min={1}
                  max={1000}
                  step={0.1}
                  defaultValue={12}
                  required
                />
              </label>
              <button className={gamePrimary}>
                {t("campaignCreateConfirm")}
              </button>
            </form>
          )}
          <form
            className="space-y-2 border-t border-border pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              join(String(new FormData(event.currentTarget).get("code") ?? ""));
            }}
          >
            <label className="block text-sm font-medium">
              {t("campaignInviteCodeLabel")}
              <input
                key={code ?? ""}
                className={gameInput}
                name="code"
                defaultValue={code}
                placeholder="ECO-HUST"
                required
                maxLength={250}
              />
            </label>
            <button className={gameButton}>{t("campaignJoinBtn")}</button>
          </form>
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
          <div className="grid gap-2">
            <button
              type="button"
              className={gameButton}
              onClick={() => join("ECO-HUST")}
            >
              {t("gameStartSample")}
            </button>
            <button
              type="button"
              className={gameButton}
              onClick={() => join("ECO-HUST", true)}
            >
              {t("campaignDemoEndBtn")}
            </button>
          </div>
          {game.campaigns.length > 0 && (
            <label className="block border-t border-border pt-3 text-sm font-medium">
              {t("gameSelectCampaign")}
              <select
                className={gameInput}
                value={active?.id ?? ""}
                onChange={(event) => setSelected(event.target.value)}
              >
                {game.campaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.title}
                  </option>
                ))}
              </select>
            </label>
          )}
        </aside>

        {active ? (
          <CampaignDetail key={active.id} campaign={active} />
        ) : (
          <section
            className={`${gamePanel} grid min-h-56 place-content-center gap-2 text-center`}
          >
            <Megaphone
              size={32}
              className="mx-auto text-primary"
              aria-hidden="true"
            />
            <h2 className="text-lg font-bold">{t("campaignEmptyTitle")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("campaignEmptyDesc")}
            </p>
          </section>
        )}
      </div>
    </GameLayout>
  );
}

function CampaignDetail({ campaign }: { campaign: Campaign }) {
  const { t } = useTranslation();
  const { state } = useFlystic();
  const { game, update } = useMascotGame();
  const [copyStatus, setCopyStatus] = useState("");
  const user = state.user!;
  const canManage = campaign.ownerId === user.id;
  const ranking = campaignRanking(campaign);
  const kg =
    Math.round(ranking.reduce((sum, member) => sum + member.kg, 0) * 100) / 100;
  const sample = isPreset(campaign.code);

  async function copyInvite() {
    try {
      const link = new URL("/app/campaign", window.location.origin);
      link.searchParams.set("code", campaign.code);
      await navigator.clipboard.writeText(link.href);
      setCopyStatus(t("campaignCopiedLink"));
    } catch {
      setCopyStatus(t("gameShareError"));
    }
  }

  function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const node = event.currentTarget;
    const form = new FormData(node);
    const name = String(form.get("name") ?? "").trim();
    const nickname = String(form.get("nickname") ?? "").trim();
    const mascot = form.get("mascot") as MascotId;
    if (!name || !canManage || campaign.ended) return;
    if (
      update((current) =>
        updateCampaign(current, campaign.id, (item) =>
          item.ended
            ? item
            : {
                ...item,
                members: [
                  ...item.members,
                  {
                    id: crypto.randomUUID(),
                    name,
                    nickname,
                    mascot,
                    skin: "classic",
                    kg: 0,
                    points: 0,
                  },
                ],
              },
        ),
      )
    )
      node.reset();
  }

  return (
    <div className="min-w-0 space-y-5">
      <section className={gamePanel}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{campaign.title}</h2>
            {campaign.description && (
              <p className="mt-2 text-sm text-muted-foreground">
                {campaign.description}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {sample && (
              <span className="rounded-full bg-secondary px-3 py-1">
                {t("gameSampleCampaign")}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 ${campaign.ended ? "bg-secondary" : "bg-primary/10 text-primary"}`}
            >
              {t(campaign.ended ? "campaignEndedBadge" : "campaignActiveBadge")}
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
          {t("campaignInviteCodeLabel")}:{" "}
          <code className="rounded bg-secondary px-2 py-1">
            {campaign.code}
          </code>
          {sample && (
            <button
              type="button"
              className={gameButton}
              onClick={() => void copyInvite()}
            >
              <ClipboardCopy size={16} aria-hidden="true" />
              {t("campaignCopyLink")}
            </button>
          )}
          <span role="status" className="text-xs text-muted-foreground">
            {copyStatus}
          </span>
        </div>
        <label className="mt-4 block text-sm font-semibold">
          {t("gameCampaignProgress", { kg, target: campaign.targetKg })}
          <progress
            className="game-progress mt-1 block h-2 w-full"
            value={Math.min(kg, campaign.targetKg)}
            max={campaign.targetKg}
          />
        </label>
        <h3 className="mb-2 mt-4 text-sm font-bold">
          {t("campaignCityStageTitle", { count: ranking.length })}
        </h3>
        <CityScene city={game.city} habitat={campaign.habitat}>
          <div className="absolute inset-x-2 bottom-3 flex items-end justify-around gap-1 overflow-hidden">
            {ranking.slice(0, 8).map((member, index) => (
              <span
                key={member.id}
                className="game-mascot-walk"
                style={{ animationDelay: `${index * -0.8}s` }}
                title={member.nickname || t(mascotName[member.mascot])}
              >
                <GameSprite
                  mascot={
                    member.id === user.id ? game.pet.species : member.mascot
                  }
                  skin={member.id === user.id ? game.pet.skin : member.skin}
                  level={member.id === user.id ? game.pet.level : 1}
                  size={36}
                />
              </span>
            ))}
          </div>
        </CityScene>
        {canManage && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={gameButton}
              onClick={() =>
                update((current) =>
                  updateCampaign(current, campaign.id, (item) => ({
                    ...item,
                    ended: !item.ended,
                  })),
                )
              }
            >
              {t(campaign.ended ? "campaignReopenBtn" : "campaignEndBtn")}
            </button>
          </div>
        )}
        {canManage && !campaign.ended && (
          <details className="mt-4 rounded-2xl border border-border p-3">
            <summary className="cursor-pointer font-semibold">
              {t("campaignInviteMascotBtn")}
            </summary>
            <form
              className="mt-3 grid gap-3 sm:grid-cols-2"
              onSubmit={addMember}
            >
              <label className="text-sm font-medium">
                {t("campaignFriendNameLabel")}
                <input
                  className={gameInput}
                  name="name"
                  maxLength={120}
                  required
                />
              </label>
              <label className="text-sm font-medium">
                {t("campaignMascotNameLabel")}
                <input className={gameInput} name="nickname" maxLength={40} />
              </label>
              <label className="text-sm font-medium">
                {t("campaignMascotSpeciesLabel")}
                <select name="mascot" className={gameInput}>
                  {[...species, ...plastics].map((mascot) => (
                    <option key={mascot} value={mascot}>
                      {t(mascotName[mascot])}
                    </option>
                  ))}
                </select>
              </label>
              <button className={`${gamePrimary} self-end justify-self-start`}>
                {t("campaignInviteConfirm")}
              </button>
            </form>
          </details>
        )}
      </section>

      <section className={gamePanel}>
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Trophy size={20} className="text-primary" aria-hidden="true" />
          {t(
            campaign.ended ? "campaignFinalLeaderboard" : "gameCampaignRanking",
          )}
        </h3>
        <ol className="mt-3 space-y-2">
          {ranking.map((member, index) => (
            <li
              key={member.id}
              className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm"
            >
              <span className="grid min-w-6 place-items-center font-bold">
                {index + 1}
              </span>
              <GameSprite
                mascot={
                  member.id === user.id ? game.pet.species : member.mascot
                }
                skin={member.id === user.id ? game.pet.skin : member.skin}
                size={36}
                animate={false}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{member.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {member.id === user.id
                    ? game.pet.nickname || t(mascotName[game.pet.species])
                    : member.nickname || t(mascotName[member.mascot])}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">
                  {member.points} {t("studentPoints")}
                </p>
                <p className="text-xs text-muted-foreground">{member.kg} kg</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={gamePanel}>
        <h3 className="text-lg font-bold">
          {t("campaignPhotosGallery", { count: campaign.photos.length })}
        </h3>
        {!campaign.ended && (
          <CampaignPhotoForm campaign={campaign} user={user} />
        )}
        {campaign.photos.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("campaignNoPhotos")}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {campaign.photos.map((photo) => (
              <CampaignPhotoCard
                key={photo.id}
                photo={photo}
                userId={user.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function CampaignPhotoForm({
  campaign,
  user,
}: {
  campaign: Campaign;
  user: { id: string; name: string };
}) {
  const { t } = useTranslation();
  const { update } = useMascotGame();
  const [image, setImage] = useState<File>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);

  function pick(file: File | undefined) {
    if (!file) return;
    const invalid = Boolean(checkImageFile(file));
    setFailed(invalid);
    if (!invalid) setImage(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!image || saving) return;
    const node = event.currentTarget;
    const form = new FormData(node);
    const kg = Number(form.get("kg"));
    if (!Number.isFinite(kg) || kg < 0.1 || kg > 25) return;
    const photo: CampaignPhoto = {
      id: crypto.randomUUID(),
      author: user.name.slice(0, 120),
      caption: String(form.get("caption") ?? "")
        .trim()
        .slice(0, 240),
      plastic: form.get("plastic") as Plastic,
      kg: Math.round(kg * 100) / 100,
    };
    setFailed(false);
    setSaving(true);
    try {
      const blob = await prepareImageFile(image);
      await savePhoto(user.id, photo.id, blob);
      let added = false;
      const saved = update((current) => {
        const next = addCampaignPhoto(
          current,
          campaign.id,
          user.id,
          photo,
          PLASTIC_BASE,
        );
        added = next !== current;
        return next;
      });
      if (!saved || !added) {
        await deletePhoto(user.id, photo.id);
        setFailed(true);
        return;
      }
      setImage(undefined);
      node.reset();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="mt-4 space-y-3 rounded-2xl border border-border p-3"
      onSubmit={(event) => void submit(event)}
    >
      <h4 className="text-sm font-bold">{t("gameCampaignContributions")}</h4>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={gameButton}
          onClick={() => camera.current?.click()}
          disabled={saving}
        >
          <Camera size={16} aria-hidden="true" />
          {t("campaignTakePhotoBtn")}
        </button>
        <button
          type="button"
          className={gameButton}
          onClick={() => fileInput.current?.click()}
          disabled={saving}
        >
          <ImagePlus size={16} aria-hidden="true" />
          {t("campaignPickPhotoBtn")}
        </button>
        {image && (
          <p className="max-w-full truncate text-xs text-muted-foreground">
            {image.name}
          </p>
        )}
        <input
          ref={camera}
          type="file"
          accept={IMAGE_ACCEPT}
          capture="environment"
          hidden
          onChange={(event) => {
            pick(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={(event) => {
            pick(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">
          {t("personalizePlasticLabel")}
          <select className={gameInput} name="plastic">
            {plastics.map((plastic) => (
              <option key={plastic} value={plastic}>
                {plastic}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          {t("campaignPhotoKgLabel")}
          <input
            className={gameInput}
            name="kg"
            type="number"
            min={0.1}
            max={25}
            step={0.01}
            defaultValue={0.5}
            required
          />
        </label>
      </div>
      <label className="block text-sm font-medium">
        {t("campaignPhotoCaptionLabel")}
        <input className={gameInput} name="caption" maxLength={240} />
      </label>
      <button className={gamePrimary} disabled={!image || saving}>
        {t(saving ? "gamePhotoSaving" : "campaignPhotoSaveBtn")}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-coral">
          {t("gamePhotoError")}
        </p>
      )}
    </form>
  );
}

function CampaignPhotoCard({
  photo,
  userId,
}: {
  photo: CampaignPhoto;
  userId: string;
}) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (photo.sample) return;
    let disposed = false;
    let objectUrl: string | undefined;
    void getPhoto(userId, photo.id)
      .then((blob) => {
        if (disposed || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id, photo.sample, userId]);
  const src = photo.sample
    ? photo.plastic === "PP"
      ? ppPhoto
      : petPhoto
    : url;
  return (
    <figure className="overflow-hidden rounded-xl border border-border">
      {src && (
        <img
          src={src}
          alt={photo.caption || `${photo.author} · ${photo.plastic}`}
          className="aspect-[4/3] w-full object-cover"
          loading="lazy"
        />
      )}
      <figcaption className="p-3 text-sm">
        <p className="font-semibold">
          {photo.author} · {photo.plastic} · {photo.kg} kg
        </p>
        {photo.caption && (
          <p className="mt-1 text-xs text-muted-foreground">{photo.caption}</p>
        )}
        {photo.sample && (
          <p className="mt-1 text-xs text-muted-foreground">
            {t("gameSamplePhoto")}
          </p>
        )}
      </figcaption>
    </figure>
  );
}
