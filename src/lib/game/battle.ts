import { cityPower, type Game, type Skin, type Species } from "./models.ts";

export const moves = ["strike", "shield", "burst", "assist"] as const;
export type Move = (typeof moves)[number];

export type Opponent = {
  id: string;
  name: string;
  petName: string;
  species: Species;
  level: number;
  skin: Skin;
  rp: number;
  maxHp: number;
  attack: number;
};

export const opponents: Opponent[] = [
  {
    id: "linh",
    name: "Nguyễn Thảo Linh",
    petName: "Mầm B1",
    species: "sproutling",
    level: 3,
    skin: "sakura",
    rp: 980,
    maxHp: 128,
    attack: 24,
  },
  {
    id: "minh",
    name: "Trần Quang Minh",
    petName: "Boba Tank",
    species: "turtle",
    level: 4,
    skin: "solar_tech",
    rp: 1140,
    maxHp: 148,
    attack: 26,
  },
  {
    id: "an",
    name: "Lê Hoàng An",
    petName: "Cáo Tia Chớp",
    species: "fox",
    level: 6,
    skin: "golden_leaf",
    rp: 1360,
    maxHp: 166,
    attack: 33,
  },
  {
    id: "huy",
    name: "Phạm Gia Huy",
    petName: "Voi Mây Bạc",
    species: "whale",
    level: 9,
    skin: "galaxy_eco",
    rp: 1620,
    maxHp: 195,
    attack: 38,
  },
];

export function arenaTier(rp: number) {
  return rp >= 1750
    ? "tierLegend"
    : rp >= 1500
      ? "tierDiamond"
      : rp >= 1300
        ? "tierGold"
        : rp >= 1100
          ? "tierSilver"
          : "tierBronze";
}

export function mascotStats(game: Game, weeklyKg: number, cleanRatio: number) {
  const { level, bond, species, skin } = game.pet;
  const city = cityPower(game.city);
  const sturdy = species === "turtle" || species === "whale";
  const boost =
    Math.min(10, Math.floor(weeklyKg * 1.5)) + Math.floor(cleanRatio * 4);
  return {
    maxHp: 95 + level * 12 + city + Math.floor(bond / 10) + (sturdy ? 12 : 0),
    attack:
      18 +
      level * 3 +
      Math.floor(city / 3) +
      (skin === "classic" ? 0 : 4) +
      (sturdy ? 0 : 4) +
      boost,
    defense: 6 + level + Math.floor(city / 4),
  };
}

export type BattleStats = ReturnType<typeof mascotStats>;
export type Turn = {
  move: Move;
  damage: number;
  healed: number;
  counter: number;
};
export type Battle = {
  opponent: Opponent;
  stats: BattleStats;
  playerHp: number;
  enemyHp: number;
  charge: number;
  assistUsed: boolean;
  turns: Turn[];
  result: "won" | "lost" | null;
};

export function startBattle(opponent: Opponent, stats: BattleStats): Battle {
  return {
    opponent,
    stats,
    playerHp: stats.maxHp,
    enemyHp: opponent.maxHp,
    charge: 0,
    assistUsed: false,
    turns: [],
    result: null,
  };
}

export function playTurn(
  battle: Battle,
  move: Move,
  random = Math.random,
): Battle {
  if (
    battle.result ||
    (move === "burst" && battle.charge < 2) ||
    (move === "assist" && battle.assistUsed)
  ) {
    return battle;
  }
  const { stats } = battle;
  const roll = (low: number, high: number) =>
    low + Math.floor(random() * (high - low + 1));
  const damage =
    move === "strike"
      ? Math.max(8, stats.attack + roll(-2, 5))
      : move === "burst"
        ? Math.floor(stats.attack * 1.85) + roll(3, 9)
        : move === "assist"
          ? Math.floor(stats.attack * 0.9) + roll(4, 8)
          : 0;
  const heal =
    move === "assist"
      ? 18
      : move === "shield"
        ? 10 + Math.floor(stats.defense / 2)
        : 0;
  const healed = Math.min(heal, stats.maxHp - battle.playerHp);
  const enemyHp = Math.max(0, battle.enemyHp - damage);
  const rawCounter =
    enemyHp > 0
      ? Math.max(
          6,
          battle.opponent.attack - Math.floor(stats.defense / 3) + roll(-3, 4),
        )
      : 0;
  const counter =
    move === "shield" && rawCounter > 0
      ? Math.max(3, Math.floor(rawCounter * 0.35))
      : rawCounter;
  const playerHp = Math.max(0, battle.playerHp + healed - counter);

  return {
    ...battle,
    playerHp,
    enemyHp,
    charge:
      move === "burst"
        ? 0
        : Math.min(2, battle.charge + (move === "assist" ? 0 : 1)),
    assistUsed: battle.assistUsed || move === "assist",
    turns: [...battle.turns, { move, damage, healed, counter }],
    result: enemyHp === 0 ? "won" : playerHp === 0 ? "lost" : null,
  };
}

export function battleReward(battle: Battle, rp: number) {
  if (battle.result === "won")
    return { rp: 28 + (battle.opponent.rp > rp ? 10 : 0), seeds: 25, xp: 20 };
  return { rp: Math.max(-12, 800 - rp), seeds: 8, xp: 6 };
}

export function saveBattleResult(game: Game, battle: Battle): Game {
  if (!battle.result) return game;
  const won = battle.result === "won";
  const reward = battleReward(battle, game.arena.rp);
  return {
    ...game,
    arena: {
      rp: game.arena.rp + reward.rp,
      wins: game.arena.wins + Number(won),
      losses: game.arena.losses + Number(!won),
      streak: won ? game.arena.streak + 1 : 0,
    },
    pet: {
      ...game.pet,
      bonusXp: game.pet.bonusXp + reward.xp,
      bond: Math.min(100, game.pet.bond + (won ? 6 : 2)),
    },
    city: {
      ...game.city,
      seeds: game.city.seeds + reward.seeds,
      water: game.city.water + Number(won),
    },
  };
}

export function weekStart(now = Date.now()) {
  const offset = 7 * 60 * 60 * 1000;
  const day = 86400000;
  const local = new Date(now + offset);
  const localMidnight = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
  );
  return localMidnight - ((local.getUTCDay() + 6) % 7) * day - offset;
}
