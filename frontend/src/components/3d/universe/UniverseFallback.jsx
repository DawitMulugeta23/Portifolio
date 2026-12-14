import { useMemo } from "react";

function createFallbackStars(count, isDark, scene) {
  const stars = [];
  let state = 982451;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const palettes = {
    universe: isDark
      ? ["#ffffff", "#cbd5e1", "#93c5fd", "#c4b5fd", "#bae6fd"]
      : ["#3b82f6", "#4f46e5", "#6d28d9", "#475569", "#0284c7"],
    axum: isDark
      ? ["#fbbf24", "#f59e0b", "#fef3c7", "#d97706"]
      : ["#b45309", "#92400e", "#d97706"],
    lalibela: isDark
      ? ["#fcd34d", "#f59e0b", "#fb923c", "#fde68a"]
      : ["#92400e", "#b45309", "#78350f"],
    soc: isDark
      ? ["#22d3ee", "#3b82f6", "#93c5fd", "#ef4444"]
      : ["#0284c7", "#2563eb", "#1d4ed8", "#dc2626"],
  };

  const colors = palettes[scene] || palettes.universe;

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

export default function UniverseFallback({ isDark = true, scene = "universe" }) {
  const stars = useMemo(() => createFallbackStars(110, isDark, scene), [isDark, scene]);

  return (
    <div
      className={`universe-static-fallback scene-${scene} ${isDark ? "is-dark" : "is-light"}`}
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
