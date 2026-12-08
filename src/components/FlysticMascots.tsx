import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { GUIDE_COPIES } from "@/lib/plastic-guide";
import {
  type Locale,
  type PlasticType,
  useTranslation,
} from "@/lib/flystic-store";

type LocalizedName = Record<Locale, string>;

const companionNames = {
  sproutling: { vi: "Bé Mầm Xanh", en: "Sproutling", ko: "새싹이" },
  turtle: { vi: "Rùa Boba Xanh", en: "Boba Turtle", ko: "꼬북이" },
  fox: { vi: "Cáo Lá Bách Khoa", en: "Eco Fox", ko: "여우별" },
  whale: { vi: "Cá Voi Mây", en: "Cloud Whale", ko: "구름고래" },
} satisfies Record<string, LocalizedName>;

const plasticNames = {
  PET: { vi: "Bé Chai PET", en: "PET Bottle Buddy", ko: "PET 페트병 친구" },
  HDPE: { vi: "Bé Bình HDPE", en: "HDPE Jug Buddy", ko: "HDPE 세제통 친구" },
  PP: { vi: "Bé Ly PP", en: "PP Cup Buddy", ko: "PP 버블티컵 친구" },
  LDPE: { vi: "Bé Túi LDPE", en: "LDPE Bag Buddy", ko: "LDPE 비닐 친구" },
  PS: { vi: "Bé Hộp PS", en: "PS Foam Buddy", ko: "PS 스티로폼 친구" },
} satisfies Record<PlasticType, LocalizedName>;

function MascotSprite({ id, size = 72 }: { id: string; size?: 36 | 72 }) {
  return (
    <img
      src={`/mascots/${id.toLowerCase()}.png`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className="shrink-0 [image-rendering:pixelated]"
    />
  );
}

export function PlasticMascot({ plasticType }: { plasticType: PlasticType }) {
  const { locale } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <MascotSprite id={plasticType} size={36} />
      <span className="text-xs font-semibold">
        {plasticNames[plasticType][locale]}
      </span>
    </div>
  );
}

const plasticTypes = Object.keys(plasticNames) as PlasticType[];

function PlasticInfoCard({
  plasticType,
  open,
  onOpenChange,
}: {
  plasticType: PlasticType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { locale, t } = useTranslation();
  const headingId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const guide = GUIDE_COPIES[locale][plasticType];

  function openOnHover(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    onOpenChange(true);
  }

  function closeOnLeave(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => onOpenChange(false), 150);
  }

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        clearTimeout(closeTimer.current);
        onOpenChange(next);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          onPointerEnter={openOnHover}
          onPointerLeave={closeOnLeave}
          className="group relative flex size-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-transparent bg-secondary/70 p-3 text-center hover:border-primary/25 hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-[state=open]:border-primary/25 data-[state=open]:bg-primary/10"
        >
          <Info
            size={14}
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 text-primary/70"
          />
          <span className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1">
            <MascotSprite id={plasticType} />
          </span>
          <span className="text-sm font-semibold leading-snug">
            {plasticNames[plasticType][locale]}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby={headingId}
        side="top"
        sideOffset={10}
        collisionPadding={12}
        onPointerEnter={openOnHover}
        onPointerLeave={closeOnLeave}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="z-[60] max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-1.5rem)] overflow-auto rounded-2xl border-primary/25 bg-card p-4 text-card-foreground motion-reduce:animate-none!"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10">
            <MascotSprite id={plasticType} size={36} />
          </span>
          <div>
            <h4 id={headingId} className="font-bold">
              {guide.name}
            </h4>
            <p className="text-xs font-medium text-muted-foreground">
              {guide.value}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">{guide.features}</p>
        <p className="mt-3 text-xs font-semibold">
          {t("guideCommonItemsLabel")}
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {(guide.imageLabels ?? guide.examples.slice(0, 3)).map((example) => (
            <li
              key={example}
              className="rounded-lg bg-secondary px-2 py-1 text-xs"
            >
              {example}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export function FlysticMascotGallery() {
  const { locale, t } = useTranslation();

  const [activePlastic, setActivePlastic] = useState<PlasticType | null>(null);

  return (
    <section
      id="mascots"
      aria-labelledby="mascots-heading"
      className="relative mx-auto max-w-7xl scroll-mt-16 px-6 pb-16"
    >
      <h2
        id="mascots-heading"
        className="text-3xl font-bold tracking-tight md:text-4xl"
      >
        {t("mascotGallery")}
      </h2>
      <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-primary">
        <Link to="/app/city" className="underline underline-offset-4">
          {t("gameCity")}
        </Link>
        <Link to="/app/campaign" className="underline underline-offset-4">
          {t("campaignNavBtn")}
        </Link>
        <Link to="/app/arena" className="underline underline-offset-4">
          {t("gameArena")}
        </Link>
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[4fr_5fr]">
        <div className="rounded-3xl border border-border bg-card/90 p-5">
          <h3 className="text-lg font-bold">{t("mascotCompanions")}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {Object.entries(companionNames).map(([id, name]) => (
              <li
                key={id}
                className="group flex min-w-24 flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-secondary/70 p-3 text-center"
              >
                <span className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1">
                  <MascotSprite id={id} />
                </span>
                <span className="text-sm font-semibold leading-snug">
                  {name[locale]}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-border bg-card/90 p-5">
          <h3 className="text-lg font-bold">{t("mascotPlastic")}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {plasticTypes.map((plasticType) => (
              <li key={plasticType} className="min-w-24 flex-1">
                <PlasticInfoCard
                  plasticType={plasticType}
                  open={activePlastic === plasticType}
                  onOpenChange={(next) =>
                    setActivePlastic((current) =>
                      next
                        ? plasticType
                        : current === plasticType
                          ? null
                          : current,
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
