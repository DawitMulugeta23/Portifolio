import { useEffect, useState } from "react";

function getSnapshot() {
  if (typeof window === "undefined") {
    return {
      width: 1440,
      isMobile: false,
      isTablet: false,
      isLaptop: false,
      isLowPower: false,
      prefersReducedMotion: false,
      isFinePointer: true,
    };
  }
  const width = window.innerWidth;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 8 : 8;
  const memory = typeof navigator !== "undefined" ? navigator.deviceMemory || 8 : 8;
  const isLowPower = cores <= 2 || memory <= 2;

  return {
    width,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isLaptop: width >= 1024 && width < 1280,
    isLowPower,
    prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    isFinePointer: window.matchMedia("(pointer: fine)").matches,
  };
}

export default function useMediaCapabilities() {
  const [state, setState] = useState(getSnapshot);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    const update = () => setState(getSnapshot());

    window.addEventListener("resize", update, { passive: true });
    motionQuery.addEventListener?.("change", update);
    pointerQuery.addEventListener?.("change", update);

    return () => {
      window.removeEventListener("resize", update);
      motionQuery.removeEventListener?.("change", update);
      pointerQuery.removeEventListener?.("change", update);
    };
  }, []);

  return state;
}
