import { Component, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

import FloatingGeometry from "./FloatingGeometry";
import HeroSceneFallback from "./HeroSceneFallback";
import ParticleField from "./ParticleField";

class WebGLErrorBoundary extends Component {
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

function CameraRig({ reducedMotion, isMobile }) {
  useFrame((state, delta) => {
    if (reducedMotion || isMobile) return;
    const targetX = state.pointer.x * 0.85;
    const targetY = state.pointer.y * 0.52;
    const ease = 1 - Math.pow(0.002, delta);

    state.camera.position.x += (targetX - state.camera.position.x) * ease;
    state.camera.position.y += (targetY - state.camera.position.y) * ease;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({
  isDark = true,
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
}) {
  if (reducedMotion) {
    return <HeroSceneFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<HeroSceneFallback />}>
      <Canvas
        className="hero-canvas"
        camera={{ position: [0, 0, isMobile ? 8.1 : 7.4], fov: isMobile ? 52 : 46 }}
        dpr={[1, isMobile ? 1.25 : isTablet ? 1.5 : 1.85]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = isDark ? 1.08 : 1.0;
        }}
        frameloop="always"
      >
        <fog attach="fog" args={[isDark ? "#05070e" : "#dce2ea", 10, 21]} />

        <ambientLight intensity={isDark ? 0.55 : 1.05} />
        <directionalLight
          position={[4, 5, 6]}
          intensity={isDark ? 1.6 : 2.1}
          color={isDark ? "#dbeafe" : "#ffffff"}
        />
        <pointLight position={[-5, -2, 3]} intensity={20} color="#8b5cf6" distance={16} />
        <pointLight position={[5, 3, -2]} intensity={18} color="#22d3ee" distance={16} />
        <pointLight position={[0, -4, 4]} intensity={12} color="#3b82f6" distance={14} />

        <Suspense fallback={null}>
          <FloatingGeometry
            isDark={isDark}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
          />
          <ParticleField
            isDark={isDark}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
          />
        </Suspense>

        <CameraRig reducedMotion={reducedMotion} isMobile={isMobile} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
