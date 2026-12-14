import { Suspense, lazy } from "react";
import useMediaCapabilities from "../../../hooks/useMediaCapabilities";
import UniverseFallback from "./UniverseFallback";

const UniverseCanvas = lazy(() => import("./UniverseCanvas"));

export default function UniverseBackground({ isDark = true }) {
  const { isMobile, isTablet, isLaptop, isLowPower, prefersReducedMotion } =
    useMediaCapabilities();

  return (
    <div className="universe-bg-layer" aria-hidden="true">
      <Suspense fallback={<UniverseFallback isDark={isDark} />}>
        <UniverseCanvas
          isDark={isDark}
          isMobile={isMobile}
          isTablet={isTablet}
          isLaptop={isLaptop}
          isLowPower={isLowPower}
          reducedMotion={prefersReducedMotion}
        />
      </Suspense>
      <div className={`universe-vignette ${isDark ? "is-dark" : "is-light"}`} />
      <div className={`universe-side-grid ${isDark ? "is-dark" : "is-light"}`} />
    </div>
  );
}
