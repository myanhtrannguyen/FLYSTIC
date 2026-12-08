import { z } from "zod";

export const species = ["sproutling", "turtle", "fox", "whale"] as const;
export const plastics = ["PET", "HDPE", "PP", "LDPE", "PS"] as const;
export const skins = [
  "classic",
  "sakura",
  "solar_tech",
  "golden_leaf",
  "galaxy_eco",
] as const;
export const habitats = [
  "meadow",
  "sakura_garden",
  "sunset_campus",
  "cyber_night",
] as const;
export const buildings = [
  "eco_forest",
  "solar_hub",
  "recycle_lab",
  "wind_park",
  "sky_garden",
] as const;

export type Species = (typeof species)[number];
export type Plastic = (typeof plastics)[number];
export type MascotId = Species | Plastic;
export type Skin = (typeof skins)[number];
export type Habitat = (typeof habitats)[number];
export type Building = (typeof buildings)[number];

export const skinInfo = {
  classic: { name: "skinClassicName", minimum: 1, cost: 0 },
  sakura: { name: "skinSakuraName", minimum: 1, cost: 35 },
  solar_tech: { name: "skinSolarName", minimum: 2, cost: 65 },
  golden_leaf: { name: "skinGoldenName", minimum: 3, cost: 100 },
  galaxy_eco: { name: "skinGalaxyName", minimum: 4, cost: 150 },
} as const;

export const buildingInfo = {
  eco_forest: {
    name: "cityForestName",
    description: "cityForestDesc",
    cost: 20,
    icon: "🌳",
  },
  solar_hub: {
    name: "citySolarName",
    description: "citySolarDesc",
    cost: 30,
    icon: "☀️",
  },
  recycle_lab: {
    name: "cityRecycleName",
    description: "cityRecycleDesc",
    cost: 35,
    icon: "♻️",
  },
  wind_park: {
    name: "cityWindName",
    description: "cityWindDesc",
    cost: 40,
    icon: "🌬️",
  },
  sky_garden: {
    name: "citySkyGardenName",
    description: "citySkyGardenDesc",
    cost: 50,
    icon: "🌿",
  },
} as const;

export const habitatName = {
  meadow: "habitatMeadow",
  sakura_garden: "habitatSakura",
  sunset_campus: "habitatSunset",
  cyber_night: "habitatCyber",
} as const;

export const mascotName = {
  sproutling: "petSproutlingName",
  turtle: "petTurtleName",
  fox: "petFoxName",
  whale: "petWhaleName",
  PET: "mascotPetName",
  HDPE: "mascotHdpeName",
  PP: "mascotPpName",
  LDPE: "mascotLdpeName",
  PS: "mascotPsName",
} as const satisfies Record<MascotId, string>;

const nonnegative = z.number().int().nonnegative();
const localId = z.string().min(1).max(100);
const participant = z.object({
  id: localId,
  name: z.string().min(1).max(120),
  nickname: z.string().max(40),
  mascot: z.enum([...species, ...plastics]),
  skin: z.enum(skins),
  kg: z.number().nonnegative(),
  points: nonnegative,
});

const campaignPhoto = z.object({
  id: localId,
  author: z.string().min(1).max(120),
  caption: z.string().max(240),
  plastic: z.enum(plastics),
  kg: z.number().min(0.1).max(25),
  sample: z.boolean().optional(),
});

const campaign = z.object({
  id: localId,
  title: z.string().min(1).max(100),
  description: z.string().max(500),
  code: z.string().min(1).max(32),
  ownerId: localId,
  targetKg: z.number().min(1).max(1000),
  habitat: z.enum(habitats),
  ended: z.boolean(),
  members: z.array(participant),
  photos: z.array(campaignPhoto),
});

const city = z.object({
  seeds: nonnegative,
  water: nonnegative,
  treeLevel: nonnegative,
  trees: nonnegative,
  buildings: z.object({
    eco_forest: nonnegative.max(3),
    solar_hub: nonnegative.max(3),
    recycle_lab: nonnegative.max(3),
    wind_park: nonnegative.max(3),
    sky_garden: nonnegative.max(3),
  }),
});

export const savedGame = z.object({
  pet: z.object({
    species: z.enum(species),
    nickname: z.string().max(40),
    skin: z.enum(skins),
    unlockedSkins: z.array(z.enum(skins)),
    habitat: z.enum(habitats),
    favorite: z.enum(plastics),
    level: nonnegative.min(1).max(99),
    bond: nonnegative.max(100),
    bonusXp: nonnegative,
  }),
  city,
  arena: z.object({
    rp: nonnegative,
    wins: nonnegative,
    losses: nonnegative,
    streak: nonnegative,
  }),
  lastRecyclingPoints: nonnegative.nullable(),
  campaigns: z.array(campaign),
});

export type Game = z.infer<typeof savedGame>;
export type Pet = Game["pet"];
export type City = z.infer<typeof city>;
export type Participant = z.infer<typeof participant>;
export type Campaign = z.infer<typeof campaign>;
export type CampaignPhoto = z.infer<typeof campaignPhoto>;

export function newGame(): Game {
  return {
    pet: {
      species: "sproutling",
      nickname: "",
      skin: "classic",
      unlockedSkins: ["classic"],
      habitat: "meadow",
      favorite: "PET",
      level: 1,
      bond: 25,
      bonusXp: 0,
    },
    city: {
      seeds: 55,
      water: 4,
      treeLevel: 1,
      trees: 1,
      buildings: {
        eco_forest: 1,
        solar_hub: 0,
        recycle_lab: 0,
        wind_park: 0,
        sky_garden: 0,
      },
    },
    arena: { rp: 1000, wins: 0, losses: 0, streak: 0 },
    lastRecyclingPoints: null,
    campaigns: [],
  };
}

export function stageIndex(level: number) {
  return level >= 10 ? 3 : level >= 6 ? 2 : level >= 3 ? 1 : 0;
}

export function xpThreshold(level: number) {
  return (level - 1) * (15 + 5 * level);
}

export function cityPower(city: City) {
  return (
    Object.values(city.buildings).reduce((sum, level) => sum + level * 3, 0) +
    Math.min(15, city.trees)
  );
}

export function greenIndex(city: City) {
  const levels = Object.values(city.buildings).reduce(
    (sum, level) => sum + level,
    0,
  );
  return Math.max(
    5,
    Math.floor(((levels + Math.min(10, city.trees)) / 25) * 100),
  );
}

export function buildingCost(building: Building, level: number) {
  return buildingInfo[building].cost + level * 15;
}

export function addRecyclingReward(game: Game, points: number): Game {
  const previous = game.lastRecyclingPoints;
  if (previous === null) return { ...game, lastRecyclingPoints: points };
  if (points <= previous) return game;
  const delta = points - previous;
  return {
    ...game,
    lastRecyclingPoints: points,
    pet: { ...game.pet, bond: Math.min(100, game.pet.bond + 5) },
    city: {
      ...game.city,
      seeds: game.city.seeds + Math.max(10, delta),
      water: game.city.water + Math.max(1, Math.floor(delta / 15)),
    },
  };
}

export function careForPet(
  game: Game,
  action: "pat" | "feed" | "upgrade" | "water",
  points: number,
): Game {
  const { pet, city } = game;
  if (action === "pat")
    return { ...game, pet: { ...pet, bond: Math.min(100, pet.bond + 2) } };
  if (action === "feed")
    return {
      ...game,
      pet: {
        ...pet,
        bonusXp: pet.bonusXp + 15,
        bond: Math.min(100, pet.bond + 4),
      },
      city: { ...city, seeds: city.seeds + 5, water: city.water + 1 },
    };
  if (action === "upgrade") {
    if (pet.level >= 99 || points + pet.bonusXp < xpThreshold(pet.level + 1))
      return game;
    return {
      ...game,
      pet: { ...pet, level: pet.level + 1, bond: Math.min(100, pet.bond + 8) },
      city: { ...city, seeds: city.seeds + 20, water: city.water + 2 },
    };
  }
  if (city.water < 1) return game;
  return {
    ...game,
    pet: { ...pet, bond: Math.min(100, pet.bond + 5) },
    city: {
      ...city,
      treeLevel: city.treeLevel + 1,
      trees: city.trees + (city.treeLevel % 2 === 1 ? 1 : 0),
      water: city.water - 1,
      seeds: city.seeds + 10,
    },
  };
}

export function buildCity(game: Game, building: Building): Game {
  const { city, pet } = game;
  const level = city.buildings[building];
  const cost = buildingCost(building, level);
  if (level >= 3 || city.seeds < cost) return game;
  return {
    ...game,
    pet: { ...pet, bond: Math.min(100, pet.bond + 6) },
    city: {
      ...city,
      seeds: city.seeds - cost,
      buildings: { ...city.buildings, [building]: level + 1 },
    },
  };
}

export function equipSkin(game: Game, skin: Skin): Game {
  const { pet, city } = game;
  if (pet.unlockedSkins.includes(skin))
    return { ...game, pet: { ...pet, skin } };
  const { minimum, cost } = skinInfo[skin];
  if (pet.level < minimum || city.seeds < cost) return game;
  return {
    ...game,
    pet: { ...pet, skin, unlockedSkins: [...pet.unlockedSkins, skin] },
    city: { ...city, seeds: city.seeds - cost },
  };
}
