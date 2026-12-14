import { useMemo } from "react";

const LIGHT_JEWEL_PALETTE = [
  "#12A878",
  "#2878E8",
  "#13BFC0",
  "#D94B69",
  "#D6A12B",
  "#8856D8",
  "#4056C8",
];

const DARK_JEWEL_PALETTE = [
  "#FFFFFF",
  "#60A5FA",
  "#22D3EE",
  "#34D399",
  "#FB7185",
  "#FBBF24",
  "#A78BFA",
];

function createFallbackStars(count, isDark) {
  const stars = [];
  let state = 982451;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const colors = isDark ? DARK_JEWEL_PALETTE : LIGHT_JEWEL_PALETTE;

  for (let i = 0; i < count; i += 1) {
    const x = rand() * 100;
    const y = rand() * 100;
    const isDiamond = i % 9 === 0;
    stars.push({
      id: i,
      x,
      y,
      r: isDark ? 0.5 + Math.pow(rand(), 2) * 1.15 : 0.75 + Math.pow(rand(), 2) * 1.1,
      opacity: isDark ? 0.28 + rand() * 0.62 : 0.42 + rand() * 0.42,
      fill: colors[i % colors.length],
      isDiamond,
    });
  }
  return stars;
}

export default function UniverseFallback({ isDark = true }) {
  const stars = useMemo(() => createFallbackStars(110, isDark), [isDark]);

  return (
    <div
      className={`universe-static-fallback ${isDark ? "is-dark" : "is-light"}`}
      aria-hidden="true"
    >
      <svg
        className="universe-fallback-stars"
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
      >
        {stars.map((star) =>
          star.isDiamond ? (
            <polygon
              key={star.id}
              points={`${star.x},${star.y - 0.55} ${star.x + 0.14},${star.y - 0.14} ${
                star.x + 0.55
              },${star.y} ${star.x + 0.14},${star.y + 0.14} ${star.x},${star.y + 0.55} ${
                star.x - 0.14
              },${star.y + 0.14} ${star.x - 0.55},${star.y} ${star.x - 0.14},${star.y - 0.14}`}
              fill={star.fill}
              opacity={star.opacity}
            />
          ) : (
            <circle
              key={star.id}
              cx={star.x}
              cy={star.y}
              r={star.r * 0.15}
              fill={star.fill}
              opacity={star.opacity}
            />
          ),
        )}
      </svg>
    </div>
  );
}
