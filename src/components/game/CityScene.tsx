import { useEffect, useRef, type ReactNode } from "react";
import { type City, type Habitat } from "@/lib/game/models";

const themes = {
  meadow: ["#dff7ea", "#8ed2a7", "#41a971", "#fff", "#ffce59"],
  sakura_garden: ["#ffeaf2", "#df9ab9", "#ac5176", "#fff5f8", "#ffcc80"],
  sunset_campus: ["#ffe7ce", "#d2a478", "#a96b4b", "#fff4e6", "#ffad67"],
  cyber_night: ["#172536", "#337662", "#10b981", "#67e8f9", "#fde68a"],
};

export function CityScene({
  city,
  habitat,
  children,
}: {
  city: City;
  habitat: Habitat;
  children?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const { buildings, trees, treeLevel } = city;
    const [sky, ground, edge, cloud, sun] = themes[habitat];
    const rect = (
      color: string,
      x: number,
      y: number,
      w: number,
      h: number,
    ) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    rect(sky, 0, 0, 240, 96);
    rect(sun, 204, 12, 13, 13);
    for (const [x, y, width] of [
      [19, 14, 25],
      [96, 23, 22],
      [166, 8, 19],
    ]) {
      rect(cloud, x, y, width, 5);
      rect(cloud, x + 5, y - 3, width - 10, 3);
    }
    rect(ground, 0, 71, 240, 25);
    rect(edge, 0, 71, 240, 3);
    rect(edge, 4, 84, 232, 1);

    for (const [x, level, width, wall, highlight] of [
      [57, buildings.solar_hub, 25, "#334155", "#38bdf8"],
      [101, buildings.recycle_lab, 28, "#0f766e", "#73eb9e"],
      [150, buildings.sky_garden, 23, "#1e293b", "#73eb9e"],
    ] as const) {
      if (!level) continue;
      const height = 18 + level * 7;
      rect(wall, x, 71 - height, width, height);
      rect(highlight, x - 2, 68 - height, width + 4, 4);
      for (let floor = 0; floor < level + 1; floor++) {
        rect(sun, x + 4, 64 - floor * 7, 4, 4);
        rect(sun, x + width - 8, 64 - floor * 7, 4, 4);
      }
    }

    if (buildings.wind_park) {
      const top = 44 - 4 * buildings.wind_park;
      rect("#f8fafc", 194, top, 4, 71 - top);
      rect("#e2e8f0", 182, top, 28, 3);
      rect("#e2e8f0", 194, top - 12, 3, 24);
      rect("#64748b", 192, top - 1, 6, 6);
    }

    const treePositions = [20, 37, 83, 136, 178, 217, 67];
    treePositions
      .slice(0, Math.min(7, trees + buildings.eco_forest))
      .forEach((x, i) => {
        const height = 9 + ((i + treeLevel) % 3) * 3;
        const leaves =
          habitat === "sakura_garden" && i % 2 === 0
            ? "#f68db5"
            : i % 2
              ? "#64cb7b"
              : "#20a064";
        rect("#784f32", x - 2, 68 - height / 2, 4, 3 + height / 2);
        rect(leaves, x - height / 2, 67 - height, height, height * 0.64);
        rect(leaves, x - height / 3, 64 - height, height * 0.66, 4);
      });
  }, [city, habitat]);

  return (
    <div className="relative isolate min-h-44 overflow-hidden rounded-2xl bg-secondary sm:min-h-56">
      <canvas
        ref={canvas}
        width={240}
        height={96}
        aria-hidden="true"
        className="absolute inset-0 size-full [image-rendering:pixelated]"
      />
      {children}
    </div>
  );
}
