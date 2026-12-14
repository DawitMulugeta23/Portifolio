import { Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

import FloatingGeometry from "./FloatingGeometry";
import ParticleField from "./ParticleField";

function CameraRig({ reducedMotion }) {
  useFrame((state, delta) => {
    if (reducedMotion) return;
    const targetX = state.pointer.x * 1.1;
    const targetY = state.pointer.y * 0.65;
    const ease = 1 - Math.pow(0.001, delta);

    state.camera.position.x += (targetX - state.camera.position.x) * ease;
    state.camera.position.y += (targetY - state.camera.position.y) * ease;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ isDark = true, isMobile = false, reducedMotion = false }) {
  return (
    <Canvas
      className="hero-canvas"
      camera={{ position: [0, 0, 7.4], fov: isMobile ? 62 : 50 }}
      dpr={[1, isMobile ? 1.4 : 1.8]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <fog attach="fog" args={[isDark ? "#060a18" : "#eef1ff", 9, 19]} />

      <ambientLight intensity={isDark ? 0.45 : 0.9} />
      <directionalLight position={[4, 5, 6]} intensity={isDark ? 1.5 : 2.1} color="#c7d2fe" />
      <pointLight position={[-5, -2, 3]} intensity={22} color="#8b5cf6" distance={16} />
      <pointLight position={[5, 3, -2]} intensity={18} color="#22d3ee" distance={16} />

      <Suspense fallback={null}>
        <group position={[isMobile ? 0 : 0.5, 0, 0]}>
          <FloatingGeometry
            isDark={isDark}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </group>
        <ParticleField isMobile={isMobile} reducedMotion={reducedMotion} />
      </Suspense>

      <CameraRig reducedMotion={reducedMotion} />

      {!isMobile && !reducedMotion && (
        <EffectComposer disableNormalPass multisampling={0}>
          <Bloom
            intensity={0.85}
            luminanceThreshold={0.24}
            luminanceSmoothing={0.22}
            mipmapBlur
            radius={0.7}
          />
          <Vignette offset={0.28} darkness={isDark ? 0.62 : 0.28} eskil={false} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
