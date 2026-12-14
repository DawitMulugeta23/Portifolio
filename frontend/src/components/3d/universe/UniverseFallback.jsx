export default function UniverseFallback({ isDark = true }) {
  return (
    <div
      className={`universe-static-fallback ${isDark ? "is-dark" : "is-light"}`}
      aria-hidden="true"
    />
  );
}
