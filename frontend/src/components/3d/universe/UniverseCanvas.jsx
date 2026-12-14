import { Component, Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

import CosmicNebula from "./CosmicNebula";
import ShootingStars from "./ShootingStars";
import StarLayers from "./StarLayers";
import UniverseFallback from "./UniverseFallback";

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

function UniverseCameraRig({ pointerRef, scrollRef, reducedMotion, isMobile }) {
  useFrame((state) => {
    if (reducedMotion) return;
    const targetX = isMobile ? 0 : pointerRef.current.x * 0.45;
    const targetY = (isMobile ? 0 : -pointerRef.current.y * 0.28) - scrollRef.current * 0.9;
    const targetZ = 12 - scrollRef.current * 1.4;

    state.camera.position.x += (targetX - state.camera.position.x) * 0.035;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.035;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.035;
    state.camera.lookAt(0, -scrollRef.current * 0.4, -20);
  });
  return null;
}

export default function UniverseCanvas({
  isDark = true,
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  const tier = isMobile ? "mobile" : isTablet ? "tablet" : "desktop";
  const dpr = isMobile ? 1.15 : isTablet ? 1.35 : 1.65;

  useEffect(() => {
    const onPointerMove = (event) => {
      if (isMobile || reducedMotion) return;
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
  }, [isMobile, reducedMotion]);

  return (
    <UniverseErrorBoundary fallback={<UniverseFallback isDark={isDark} />}>
      <Canvas
        className="universe-canvas"
        camera={{ position: [0, 0, 12], fov: 56, near: 0.1, far: 140 }}
        dpr={[1, dpr]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        frameloop={reducedMotion ? "demand" : "always"}
      >
        <Suspense fallback={null}>
          <CosmicNebula
            tier={tier}
            isDark={isDark}
            reducedMotion={reducedMotion}
            scrollRef={scrollRef}
          />
          <StarLayers
            tier={tier}
            isDark={isDark}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            scrollRef={scrollRef}
            dpr={dpr}
          />
          <ShootingStars
            tier={tier}
            isDark={isDark}
            reducedMotion={reducedMotion}
          />
        </Suspense>

        <UniverseCameraRig
          pointerRef={pointerRef}
          scrollRef={scrollRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Canvas>
    </UniverseErrorBoundary>
  );
}
