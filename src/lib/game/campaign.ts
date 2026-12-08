import {
  type Campaign,
  type CampaignPhoto,
  type Game,
  type Participant,
  type Pet,
  type Plastic,
} from "./models.ts";

export const campaignPresets = {
  "ECO-HUST": {
    title: "campaignHustTitle",
    description: "campaignHustDescription",
    habitat: "meadow",
  },
  "GREEN-BK": {
    title: "campaignGreenTitle",
    description: "campaignGreenDescription",
    habitat: "sakura_garden",
  },
} as const;

export type PresetCode = keyof typeof campaignPresets;

const sampleMembers: Participant[] = [
  {
    id: "sample-linh",
    name: "Nguyễn Thảo Linh",
    nickname: "PET-Chan",
    mascot: "PET",
    skin: "classic",
    kg: 2.4,
    points: 48,
  },
  {
    id: "sample-minh",
    name: "Trần Quang Minh",
    nickname: "PP-Boba",
    mascot: "PP",
    skin: "classic",
    kg: 1.8,
    points: 33,
  },
  {
    id: "sample-an",
    name: "Lê Hoàng An",
    nickname: "Cáo Lá",
    mascot: "fox",
    skin: "golden_leaf",
    kg: 1.2,
    points: 20,
  },
];

const samplePhotos: CampaignPhoto[] = [
  {
    id: "sample-pet",
    author: "Nguyễn Thảo Linh",
    caption: "",
    plastic: "PET",
    kg: 1.4,
    sample: true,
  },
  {
    id: "sample-pp",
    author: "Trần Quang Minh",
    caption: "",
    plastic: "PP",
    kg: 1.1,
    sample: true,
  },
];

export function readCampaignCode(value: string) {
  const input = value.trim();
  let raw = input;
  if (/^https?:\/\//i.test(input)) {
    try {
      const url = new URL(input);
      raw =
        url.searchParams.get("code") ??
        url.pathname.split("/").filter(Boolean).at(-1) ??
        "";
    } catch {
      return "";
    }
  }
  const code = raw.trim().toUpperCase();
  return /^[A-Z0-9]+(?:-[A-Z0-9]+)+$/.test(code) ? code : "";
}

export function isPreset(code: string): code is PresetCode {
  return Object.hasOwn(campaignPresets, code);
}

export function playerMember(
  user: { id: string; name: string },
  pet: Pet,
): Participant {
  return {
    id: user.id,
    name: user.name.slice(0, 120),
    nickname: pet.nickname,
    mascot: pet.species,
    skin: pet.skin,
    kg: 0,
    points: 0,
  };
}

export function createCampaign(input: {
  title: string;
  description: string;
  targetKg: number;
  member: Participant;
  habitat: Campaign["habitat"];
}): Campaign {
  const id = crypto.randomUUID();
  return {
    id,
    title: input.title.trim(),
    description: input.description.trim(),
    code: `ECO-${id.slice(0, 8).toUpperCase()}`,
    targetKg: input.targetKg,
    habitat: input.habitat,
    ownerId: input.member.id,
    members: [input.member],
    ended: false,
    photos: [],
  };
}

export function presetCampaign(
  code: PresetCode,
  member: Participant,
  t: (
    key: (typeof campaignPresets)[PresetCode]["title" | "description"],
  ) => string,
  ended = false,
): Campaign {
  const preset = campaignPresets[code];
  return {
    id: ended ? crypto.randomUUID() : code,
    title: t(preset.title),
    description: t(preset.description),
    code,
    targetKg: 12,
    habitat: preset.habitat,
    ownerId: member.id,
    members: [member, ...sampleMembers],
    photos: samplePhotos,
    ended,
  };
}

export function updateCampaign(
  game: Game,
  campaignId: string,
  transform: (campaign: Campaign) => Campaign,
): Game {
  const campaign = game.campaigns.find((item) => item.id === campaignId);
  if (!campaign) return game;
  const next = transform(campaign);
  if (next === campaign) return game;
  return {
    ...game,
    campaigns: game.campaigns.map((item) =>
      item.id === campaignId ? next : item,
    ),
  };
}

export function addCampaignPhoto(
  game: Game,
  campaignId: string,
  userId: string,
  photo: CampaignPhoto,
  basePoints: Record<Plastic, number>,
): Game {
  const next = updateCampaign(game, campaignId, (campaign) => {
    if (
      campaign.ended ||
      !campaign.members.some((member) => member.id === userId) ||
      campaign.photos.some((item) => item.id === photo.id)
    )
      return campaign;
    const points = Math.max(
      5,
      Math.floor(photo.kg * basePoints[photo.plastic] * 1.5),
    );
    return {
      ...campaign,
      photos: [photo, ...campaign.photos],
      members: campaign.members.map((member) =>
        member.id === userId
          ? {
              ...member,
              kg: Math.round((member.kg + photo.kg) * 100) / 100,
              points: member.points + points,
            }
          : member,
      ),
    };
  });
  return next === game
    ? game
    : {
        ...next,
        city: {
          ...next.city,
          seeds: next.city.seeds + 15,
          water: next.city.water + 1,
        },
      };
}

export function campaignRanking(campaign: Campaign) {
  return [...campaign.members].sort(
    (a, b) =>
      b.points - a.points || b.kg - a.kg || a.name.localeCompare(b.name),
  );
}
