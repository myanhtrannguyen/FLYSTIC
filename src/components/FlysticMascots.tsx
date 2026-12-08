import { Link } from "@tanstack/react-router";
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

export function FlysticMascotGallery() {
  const { locale, t } = useTranslation();

  const groups = [
    { heading: t("mascotCompanions"), names: companionNames },
    { heading: t("mascotPlastic"), names: plasticNames },
  ];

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
        {groups.map(({ heading, names }) => (
          <div
            key={heading}
            className="rounded-3xl border border-border bg-card/90 p-5"
          >
            <h3 className="text-lg font-bold">{heading}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {Object.entries(names).map(([id, name]) => (
                <li
                  key={id}
                  className="group flex min-w-24 flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-secondary/70 p-3 text-center"
                >
                  <div className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1">
                    <MascotSprite id={id} />
                  </div>
                  <span className="text-sm font-semibold leading-snug">
                    {name[locale]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
