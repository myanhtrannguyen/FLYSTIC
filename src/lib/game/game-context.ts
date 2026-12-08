import { createContext, useContext } from "react";
import type { Game } from "./models";

export type GameContextValue = {
  game: Game;
  update: (transform: (game: Game) => Game) => boolean;
  storageError: boolean;
};

export const GameContext = createContext<GameContextValue | null>(null);

// Game views are only mounted in the signed-in student workspace.
export function useMascotGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("Mascot game requires a student session");
  return context;
}
