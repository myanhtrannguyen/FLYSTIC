import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { addRecyclingReward, newGame, savedGame, type Game } from "./models";
import { GameContext, type GameContextValue } from "./game-context";

function readGame(raw: string | null): Game | null {
  if (!raw) return null;
  try {
    const parsed = savedGame.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function GameProvider({
  userId,
  points,
  children,
}: {
  userId: string;
  points: number;
  children: ReactNode;
}) {
  const key = `flystic:mascot-game:v1:${userId}`;
  const [game, setGame] = useState(() => {
    try {
      return typeof window === "undefined"
        ? newGame()
        : (readGame(localStorage.getItem(key)) ?? newGame());
    } catch {
      return newGame();
    }
  });
  const current = useRef(game);
  const [storageError, setStorageError] = useState(false);
  const update = useCallback<GameContextValue["update"]>(
    (transform) => {
      try {
        const previous = readGame(localStorage.getItem(key)) ?? current.current;
        const next = transform(previous);
        if (next !== previous) localStorage.setItem(key, JSON.stringify(next));
        current.current = next;
        setGame(next);
        setStorageError(false);
        return true;
      } catch {
        setStorageError(true);
        return false;
      }
    },
    [key],
  );

  useEffect(() => {
    update((value) =>
      addRecyclingReward(value, Math.max(0, Math.floor(points))),
    );
  }, [points, update]);

  useEffect(() => {
    const onChange = (event: StorageEvent) => {
      if (event.key !== key || event.storageArea !== localStorage) return;
      const next = readGame(event.newValue) ?? newGame();
      current.current = next;
      setGame(next);
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, [key]);

  return (
    <GameContext.Provider value={{ game, update, storageError }}>
      {children}
    </GameContext.Provider>
  );
}
