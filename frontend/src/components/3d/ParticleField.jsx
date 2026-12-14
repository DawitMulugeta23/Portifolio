import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function ParticleField({
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
  isDark = true,
}) {
  const groupRef = useRef(null);
  const count = isMobile ? 220 : isTablet ? 440 : 850;

  const { positions, colors } = useMemo(() => {
    const palette = isDark
      ? [
          new THREE.Color("#8b5cf6"),
          new THREE.Color("#22d3ee"),
          new THREE.Color("#3b82f6"),
          new THREE.Color("#93c5fd"),
        ]
      : [
          new THREE.Color("#6d28d9"),
          new THREE.Color("#0891b2"),
          new THREE.Color("#2563eb"),
          new THREE.Color("#4f46e5"),
        ];

    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const radius = 3.9 + ((i * 1.6180339) % 1) * 7.8;
      const theta = ((i * 2.399963) % (Math.PI * 2));
      const phi = Math.acos(1 - (2 * ((i + 0.5) / count)));

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      pos[i * 3 + 2] = radius * Math.cos(phi) * 0.82;

      const color = palette[i % palette.length];
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }
    return { positions: pos, colors: col };
  }, [count, isDark]);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += delta * 0.04;
    groupRef.current.rotation.x = Math.sin(t * 0.14) * 0.07;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.055 : 0.042}
          sizeAttenuation
          vertexColors
          transparent
          opacity={isDark ? 0.85 : 0.55}
          depthWrite={false}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </points>
    </group>
  );
}
