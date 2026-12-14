import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import useMediaCapabilities from "../../../hooks/useMediaCapabilities";
import SceneSelector from "./SceneSelector";
import UniverseFallback from "./UniverseFallback";

const UniverseCanvas = lazy(() => import("./UniverseCanvas"));

export default function UniverseBackground({ isDark = true }) {
  const scene = useSelector((state) => state.nav.backgroundScene);
  const { isMobile, isTablet, isLaptop, isLowPower, prefersReducedMotion } =
    useMediaCapabilities();
  const [transitioning, setTransitioning] = useState(false);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return undefined;
    }
    if (prefersReducedMotion) return undefined;

    setTransitioning(true);
    const timer = window.setTimeout(() => setTransitioning(false), 380);
    return () => window.clearTimeout(timer);
  }, [scene, prefersReducedMotion]);

  return (
    <>
      <div className={`universe-bg-layer scene-${scene}`} aria-hidden="true">
        <Suspense fallback={<UniverseFallback isDark={isDark} scene={scene} />}>
          <UniverseCanvas
            scene={scene}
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
        <div
          className={`scene-transition-veil ${transitioning ? "is-active" : ""} ${
            isDark ? "is-dark" : "is-light"
          }`}
        />
      </div>

      <SceneSelector />
    </>
  );
}
