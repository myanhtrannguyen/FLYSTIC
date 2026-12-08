import type { CSSProperties } from "react";
import {
  plastics,
  skins,
  species,
  stageIndex,
  type MascotId,
  type Plastic,
  type Skin,
  type Species,
} from "@/lib/game/models";

export function GameSprite({
  mascot,
  skin = "classic",
  level = 1,
  size = 72,
  animate = true,
}: {
  mascot: MascotId;
  skin?: Skin;
  level?: number;
  size?: 36 | 54 | 72 | 90 | 108;
  animate?: boolean;
}) {
  const companionIndex = species.indexOf(mascot as Species);
  const isCompanion = companionIndex !== -1;
  const row = isCompanion
    ? companionIndex * 4 + stageIndex(level)
    : 16 + plastics.indexOf(mascot as Plastic);
  const column = isCompanion ? skins.indexOf(skin) * 2 : 0;
  return (
    <span
      aria-hidden="true"
      className={`game-sprite inline-block shrink-0 ${animate ? "game-sprite-moving" : ""}`}
      style={
        {
          width: size,
          height: size,
          "--sprite-x": `${(column / 9) * 100}%`,
          "--sprite-step-x": `${((column + 1) / 9) * 100}%`,
          "--sprite-y": `${(row / 20) * 100}%`,
        } as CSSProperties
      }
    />
  );
}
