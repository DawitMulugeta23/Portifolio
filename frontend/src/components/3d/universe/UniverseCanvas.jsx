import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

import UniverseFallback from "./UniverseFallback";
import UniverseScene from "./scenes/UniverseScene";

const AxumScene = lazy(() => import("./scenes/AxumScene"));
const LalibelaScene = lazy(() => import("./scenes/LalibelaScene"));
const CyberSocScene = lazy(() => import("./scenes/CyberSocScene"));

function checkWebGLSupport() {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

class UniverseErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function InvalidateOnChange({ deps }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate, ...deps]);
  return null;
}

function UniverseCameraRig({ pointerRef, scrollRef, reducedMotion, tier, scene }) {
  useFrame((state, delta) => {
    if (reducedMotion) return;

    const t = state.clock.elapsedTime;
    const parallaxScale =
      tier === "mobile" || tier === "low" ? 0 : tier === "tablet" ? 0.35 : 1.0;

    const driftX = Math.sin(t * 0.085) * 0.16;
    const driftY = Math.cos(t * 0.065) * 0.11;

    const sceneYBias = scene === "lalibela" ? 0.6 : scene === "axum" ? 0.25 : 0;
    const targetX = driftX + pointerRef.current.x * 0.48 * parallaxScale;
    const targetY =
      sceneYBias + driftY - pointerRef.current.y * 0.3 * parallaxScale - scrollRef.current * 0.95;
    const targetZ = 12 - scrollRef.current * 1.5;

    const ease = 1 - Math.exp(-3.2 * Math.min(delta, 0.1));
    state.camera.position.x += (targetX - state.camera.position.x) * ease;
    state.camera.position.y += (targetY - state.camera.position.y) * ease;
    state.camera.position.z += (targetZ - state.camera.position.z) * ease;
    state.camera.lookAt(0, -scrollRef.current * 0.42, -22);
  });

  return null;
}

export default function UniverseCanvas({
  scene = "universe",
  isDark = true,
  isMobile = false,
  isTablet = false,
  isLaptop = false,
  isLowPower = false,
  reducedMotion = false,
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [contextLost, setContextLost] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document === "undefined" ? true : document.visibilityState !== "hidden",
  );

  const webglSupported = useMemo(() => checkWebGLSupport(), []);

  const tier = isLowPower
    ? "low"
    : isMobile
      ? "mobile"
      : isTablet
        ? "tablet"
        : isLaptop
          ? "laptop"
          : "desktop";

  const dpr =
    tier === "low"
      ? 1
      : tier === "mobile"
        ? 1.15
        : tier === "tablet"
          ? 1.35
          : tier === "laptop"
            ? 1.5
            : 1.75;

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(document.visibilityState !== "hidden");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const onPointerMove = (event) => {
      if (tier === "mobile" || tier === "low" || reducedMotion) return;
      pointerRef.current.x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollRef.current = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [tier, reducedMotion]);

  if (!webglSupported || contextLost) {
    return <UniverseFallback isDark={isDark} scene={scene} />;
  }

  const pauseLoop = reducedMotion || !isPageVisible;

  return (
    <UniverseErrorBoundary fallback={<UniverseFallback isDark={isDark} scene={scene} />}>
      <Canvas
        className="universe-canvas"
        camera={{ position: [0, 0, 12], fov: 56, near: 0.1, far: 160 }}
        dpr={[1, dpr]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        frameloop={pauseLoop ? "demand" : "always"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              setContextLost(true);
            },
            { once: true },
          );
        }}
      >
        <InvalidateOnChange deps={[isDark, tier, reducedMotion, dpr, scene, isPageVisible]} />

        <Suspense fallback={null}>
          {scene === "axum" && (
            <AxumScene
              tier={tier}
              isDark={isDark}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollRef={scrollRef}
              dpr={dpr}
            />
          )}
          {scene === "lalibela" && (
            <LalibelaScene
              tier={tier}
              isDark={isDark}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollRef={scrollRef}
              dpr={dpr}
            />
          )}
          {scene === "soc" && (
            <CyberSocScene
              tier={tier}
              isDark={isDark}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollRef={scrollRef}
            />
          )}
          {scene === "universe" && (
            <UniverseScene
              tier={tier}
              isDark={isDark}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollRef={scrollRef}
              dpr={dpr}
            />
          )}
        </Suspense>

        <UniverseCameraRig
          pointerRef={pointerRef}
          scrollRef={scrollRef}
          reducedMotion={reducedMotion}
          tier={tier}
          scene={scene}
        />
      </Canvas>
    </UniverseErrorBoundary>
  );
}
