import assert from "node:assert/strict";
import test from "node:test";
import {
  addRecyclingReward,
  buildCity,
  careForPet,
  cityPower,
  equipSkin,
  newGame,
  savedGame,
  stageIndex,
  xpThreshold,
} from "../src/lib/game/models.ts";
import {
  battleReward,
  mascotStats,
  opponents,
  playTurn,
  saveBattleResult,
  startBattle,
  weekStart,
} from "../src/lib/game/battle.ts";
import {
  addCampaignPhoto,
  campaignRanking,
  createCampaign,
  playerMember,
  presetCampaign,
  readCampaignCode,
} from "../src/lib/game/campaign.ts";

test("companion care preserves XP gates and advances the original evolution stages", () => {
  const initial = newGame();
  assert.equal(careForPet(initial, "upgrade", 0), initial);
  assert.equal(xpThreshold(2), 25);
  const fed = careForPet(careForPet(initial, "feed", 0), "feed", 0);
  const upgraded = careForPet(fed, "upgrade", 0);
  assert.equal(upgraded.pet.level, 2);
  assert.equal(upgraded.pet.bonusXp, 30);
  assert.equal(upgraded.city.seeds, 85);
  assert.deepEqual([1, 3, 6, 10].map(stageIndex), [0, 1, 2, 3]);
  assert.equal(savedGame.safeParse(upgraded).success, true);
});

test("tree, city construction and skins consume the correct gameplay resources", () => {
  const initial = newGame();
  const watered = careForPet(initial, "water", 0);
  assert.equal(watered.city.water, 3);
  assert.equal(watered.city.trees, 2);
  const built = buildCity(watered, "solar_hub");
  assert.equal(built.city.buildings.solar_hub, 1);
  assert.equal(built.city.seeds, 35);
  assert.equal(cityPower(built.city), 8);
  assert.equal(buildCity(built, "solar_hub"), built);
  assert.equal(equipSkin(built, "solar_tech"), built);
  const dressed = equipSkin(built, "sakura");
  assert.equal(dressed.city.seeds, 0);
  assert.equal(dressed.pet.skin, "sakura");
  assert.equal(equipSkin(dressed, "sakura").city.seeds, 0);
});

test("confirmed recycling point changes grant resources once and never subtract them", () => {
  const baseline = addRecyclingReward(newGame(), 50);
  assert.equal(baseline.city.seeds, 55);
  const reward = addRecyclingReward(baseline, 70);
  assert.equal(reward.city.seeds, 75);
  assert.equal(reward.city.water, 5);
  assert.equal(addRecyclingReward(reward, 70), reward);
  assert.equal(addRecyclingReward(reward, 65), reward);
});

test("sample and new campaigns carry mascots and rank photo contributions without double credit", () => {
  const initial = newGame();
  const user = { id: "test-student", name: "Test Student" };
  const member = playerMember(user, { ...initial.pet, species: "turtle" });
  assert.equal(member.mascot, "turtle");
  assert.equal(
    readCampaignCode("https://yoha.io.vn/app/campaign?code=eco-hust"),
    "ECO-HUST",
  );
  assert.equal(
    readCampaignCode("https://verifour.app/campaign/green-bk"),
    "GREEN-BK",
  );
  const demo = presetCampaign("ECO-HUST", member, (key) => key);
  assert.ok(demo.members.length > 1);
  assert.ok(demo.photos.every((photo) => photo.sample));
  const campaign = createCampaign({
    member,
    targetKg: 12,
    habitat: "meadow",
    title: "PET",
    description: "",
  });
  const game = { ...initial, campaigns: [campaign] };
  const photo = {
    id: "test-photo",
    author: member.name,
    caption: "",
    plastic: "PET",
    kg: 0.5,
  };
  const points = { PET: 10, HDPE: 10, PP: 10, LDPE: 10, PS: 10 };
  const next = addCampaignPhoto(game, campaign.id, user.id, photo, points);
  assert.equal(next.campaigns[0].members[0].points, 7);
  assert.equal(next.city.seeds, 70);
  assert.equal(campaignRanking(next.campaigns[0])[0].kg, 0.5);
  assert.equal(
    addCampaignPhoto(next, campaign.id, user.id, photo, points),
    next,
  );
  assert.equal(
    addCampaignPhoto(game, campaign.id, "another-student", photo, points),
    game,
  );
  const ended = { ...game, campaigns: [{ ...campaign, ended: true }] };
  assert.equal(
    addCampaignPhoto(ended, campaign.id, user.id, photo, points),
    ended,
  );
});

test("arena turns enforce charge, shield damage reduction and a single mascot assist", () => {
  const game = newGame();
  const stats = mascotStats(game, 2, 1);
  const initial = startBattle(opponents[0], stats);
  const midpoint = () => 0.5;
  assert.equal(playTurn(initial, "burst", midpoint), initial);
  const hit = playTurn(initial, "strike", midpoint);
  const shield = playTurn(initial, "shield", midpoint);
  assert.ok(shield.turns[0].counter < hit.turns[0].counter);
  const charged = playTurn(hit, "shield", midpoint);
  assert.equal(charged.charge, 2);
  assert.equal(playTurn(charged, "burst", midpoint).charge, 0);
  const supported = playTurn(charged, "assist", midpoint);
  assert.equal(playTurn(supported, "assist", midpoint), supported);

  let battle = initial;
  for (let index = 0; index < 10 && !battle.result; index++) {
    battle = playTurn(
      battle,
      battle.charge === 2 ? "burst" : "strike",
      midpoint,
    );
  }
  assert.equal(battle.result, "won");
  const reward = battleReward(battle, game.arena.rp);
  assert.equal(
    saveBattleResult(game, battle).arena.rp,
    game.arena.rp + reward.rp,
  );
  assert.equal(saveBattleResult(game, battle).pet.bonusXp, 20);
  assert.equal(playTurn(battle, "strike", midpoint), battle);
});

test("weekly arena totals start on Monday in Vietnam time", () => {
  assert.equal(
    weekStart(Date.parse("2026-12-13T18:00:00Z")),
    Date.parse("2026-12-13T17:00:00Z"),
  );
  assert.equal(
    weekStart(Date.parse("2026-12-13T16:59:00Z")),
    Date.parse("2026-12-06T17:00:00Z"),
  );
});
