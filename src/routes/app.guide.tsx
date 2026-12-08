import { PlasticMascot } from "@/components/FlysticMascots";
import { GUIDE_COPIES, type GuideCode } from "@/lib/plastic-guide";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  PLASTIC_BASE,
  CLEAN_MULT,
  type PlasticType,
  type Cleanliness,
  useTranslation,
} from "@/lib/flystic-store";
import petImg from "@/assets/plastic-pet.jpg";
import hdpeImg from "@/assets/plastic-hdpe.jpg";
import ppImg from "@/assets/plastic-pp.jpg";
import ldpeImg from "@/assets/plastic-ldpe.jpg";
import psImg from "@/assets/plastic-ps.jpg";

export const Route = createFileRoute("/app/guide")({
  component: GuidePage,
});

type GuideMeta = {
  code: GuideCode;
  emoji: string;
  tone: string;
  accepted: boolean;
  image?: string;
};

const GUIDE_ORDER: GuideCode[] = ["PET", "HDPE", "PP", "LDPE", "PS", "PVC"];

const GUIDE_METADATA: Record<GuideCode, GuideMeta> = {
  PET: {
    code: "PET",
    emoji: "🧴",
    tone: "bg-primary/10 text-primary border-primary/30",
    accepted: true,
    image: petImg,
  },
  HDPE: {
    code: "HDPE",
    emoji: "🧼",
    tone: "bg-leaf/15 text-foreground border-leaf/40",
    accepted: true,
    image: hdpeImg,
  },
  PP: {
    code: "PP",
    emoji: "🥤",
    tone: "bg-sunshine/20 text-foreground border-sunshine/40",
    accepted: true,
    image: ppImg,
  },
  LDPE: {
    code: "LDPE",
    emoji: "🛍️",
    tone: "bg-ocean/15 text-ocean border-ocean/30",
    accepted: true,
    image: ldpeImg,
  },
  PS: {
    code: "PS",
    emoji: "🥡",
    tone: "bg-coral/15 text-coral border-coral/30",
    accepted: true,
    image: psImg,
  },
  PVC: {
    code: "PVC",
    emoji: "🚫",
    tone: "bg-muted text-muted-foreground border-border",
    accepted: false,
  },
};

const CLEANLINESS_LABEL_KEYS = {
  CLEAN: "guideCleanDry",
  NORMAL: "guideNormal",
  DIRTY: "guideDirtyWet",
} as const;

function GuidePage() {
  const { t, locale } = useTranslation();
  const guides = GUIDE_ORDER.map((code) => ({
    ...GUIDE_METADATA[code],
    ...GUIDE_COPIES[locale][code],
  }));

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 lg:px-10 animate-fade-in">
      <Link to="/app" className="text-sm font-semibold text-muted-foreground">
        {t("backHome")}
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{t("guideTitle")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("guideDescription")}
      </p>

      <Link
        to="/app/identify"
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"
      >
        {t("identifyTitle")}
      </Link>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {guides.map((g) => (
          <div
            key={g.code}
            id={`guide-${g.code}`}
            className={`scroll-mt-16 rounded-3xl border-2 p-5 ${g.tone}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{g.emoji}</span>
                <div>
                  <h2 className="font-bold">{g.name}</h2>
                  <p className="text-[11px] opacity-80">{g.value}</p>
                </div>
              </div>
              {g.accepted && g.code in PLASTIC_BASE ? (
                <span className="rounded-full bg-card px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/30">
                  {PLASTIC_BASE[g.code as PlasticType]} {t("guidePointUnit")}
                </span>
              ) : (
                <span className="rounded-full bg-card px-3 py-1 text-[10px] font-bold uppercase text-coral ring-1 ring-coral/30">
                  {t("guideNotAccepted")}
                </span>
              )}
            </div>
            {g.code !== "PVC" && (
              <div className="mt-3">
                <PlasticMascot plasticType={g.code} />
              </div>
            )}
            <p className="mt-3 text-xs">
              <b>{t("guideDetailsLabel")}</b>{" "}
              <span className="opacity-80">{g.features}</span>
            </p>
            <div className="mt-2">
              <p className="text-xs font-bold">{t("guideCommonItemsLabel")}</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs opacity-90">
                {g.examples.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
            {g.image && g.imageLabels && (
              <div className="mt-3 overflow-hidden rounded-2xl ring-1 ring-border bg-card">
                <img
                  src={g.image}
                  alt={`${t("guideExampleTitle")}: ${g.name}`}
                  loading="lazy"
                  width={1280}
                  height={512}
                  className="block w-full"
                />
                <div className="grid grid-cols-3 divide-x divide-border border-t border-border bg-card text-center text-[10px] font-semibold text-muted-foreground">
                  {g.imageLabels.map((l) => (
                    <span key={l} className="px-1 py-1.5 truncate">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-bold">{t("guideQuality")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("guideQualityHelp")}
        </p>
        <div className="mt-4 space-y-2">
          {(["CLEAN", "NORMAL", "DIRTY"] as Cleanliness[]).map((c) => (
            <div
              key={c}
              className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3 text-sm"
            >
              <span className="font-semibold">
                {t(CLEANLINESS_LABEL_KEYS[c])}
              </span>
              <span className="font-bold text-primary">×{CLEAN_MULT[c]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-3xl bg-gradient-to-br from-primary/15 to-leaf/10 p-5 ring-1 ring-primary/20">
        <h2 className="font-bold">{t("guideQuality")}</h2>
        <p className="mt-2 rounded-xl bg-card/70 p-3 text-center text-sm font-mono">
          {t("guideFormula")}
        </p>
        <div className="mt-4 space-y-2 text-xs">
          <p className="font-bold text-foreground">{t("guideExampleTitle")}</p>
          <div className="rounded-xl bg-card/70 p-3">
            <p>{t("guideExampleCleanDry")}</p>
            <p>{t("guideExampleDirty")}</p>
            <p className="mt-1 font-bold text-primary">
              {t("guideRewardFormula", { total: 34 })}
            </p>
          </div>
        </div>
      </section>

      <div className="h-8" />
    </div>
  );
}
