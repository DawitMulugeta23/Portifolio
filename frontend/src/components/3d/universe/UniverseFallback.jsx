import { useMemo } from "react";

function createFallbackStars(count, isDark) {
  const stars = [];
  let state = 982451;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const colors = isDark
    ? ["#ffffff", "#cbd5e1", "#93c5fd", "#c4b5fd", "#bae6fd"]
    : ["#3b82f6", "#4f46e5", "#6d28d9", "#475569", "#0284c7"];

  for (let i = 0; i < count; i += 1) {
    stars.push({
      id: i,
      cx: `${(rand() * 100).toFixed(2)}%`,
      cy: `${(rand() * 100).toFixed(2)}%`,
      r: (isDark ? 0.45 + Math.pow(rand(), 2) * 1.15 : 0.65 + Math.pow(rand(), 2) * 1.4).toFixed(2),
      opacity: (isDark ? 0.2 + rand() * 0.65 : 0.14 + rand() * 0.32).toFixed(2),
      fill: colors[Math.floor(rand() * colors.length)],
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
        width="100%"
        height="100%"
        preserveAspectRatio="none"
      >
        {stars.map((star) => (
          <circle
            key={star.id}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={star.fill}
            opacity={star.opacity}
          />
        ))}
      </svg>
    </div>
  );
}
