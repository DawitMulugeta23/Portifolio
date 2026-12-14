import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Icosahedron, Octahedron, Sphere, Torus } from "@react-three/drei";
import * as THREE from "three";

function ConstellationLines({ isTablet = false }) {
  const geometry = useMemo(() => {
    const points = [];
    const nodeCount = isTablet ? 10 : 16;
    const nodes = Array.from({ length: nodeCount }, (_, index) => {
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const y = 1 - (index / Math.max(nodeCount - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * index;
      const radius = 3.2 + (index % 3) * 0.55;
      return new THREE.Vector3(
        Math.cos(theta) * radiusAtY * radius,
        y * radius * 0.78,
        Math.sin(theta) * radiusAtY * radius,
      );
    });

    nodes.forEach((node, index) => {
      const next = nodes[(index + 1) % nodes.length];
      const jump = nodes[(index + 4) % nodes.length];
      if (node.distanceTo(next) < 5.5) points.push(node, next);
      if (index % 2 === 0 && node.distanceTo(jump) < 5.8) points.push(node, jump);
    });

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [isTablet]);

  const ref = useRef(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y -= delta * 0.032;
  });

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial
        color="#3b82f6"
        transparent
        opacity={0.22}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

function OrbitalNodes({ reducedMotion = false }) {
  const groupRef = useRef(null);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.z += delta * 0.24;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.35;
  });

  return (
    <group ref={groupRef} rotation={[0.9, 0.35, 0]}>
      <Torus args={[2.55, 0.014, 12, 110]}>
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.62} />
      </Torus>
      <Sphere args={[0.075, 16, 16]} position={[2.55, 0, 0]}>
        <meshBasicMaterial color="#22d3ee" />
      </Sphere>
      <Sphere args={[0.06, 16, 16]} position={[-2.55, 0, 0]}>
        <meshBasicMaterial color="#8b5cf6" />
      </Sphere>
    </group>
  );
}

export default function FloatingGeometry({
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
  isDark = true,
}) {
  const sculptureRef = useRef(null);
  const coreRef = useRef(null);
  const innerRef = useRef(null);
  const outerRingRef = useRef(null);

  const coreColor = isDark ? "#0d1530" : "#dbe6ff";
  const edgeColor = isDark ? "#22d3ee" : "#2563eb";
  const accentColor = isDark ? "#8b5cf6" : "#6d28d9";
  const scale = isMobile ? 0.72 : isTablet ? 0.86 : 1.02;

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (sculptureRef.current && !isMobile) {
      const targetRotY = state.pointer.x * 0.28;
      const targetRotX = -state.pointer.y * 0.18;
      sculptureRef.current.rotation.y += (targetRotY - sculptureRef.current.rotation.y) * 0.05;
      sculptureRef.current.rotation.x += (targetRotX - sculptureRef.current.rotation.x) * 0.05;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.2;
      coreRef.current.rotation.x = Math.sin(t * 0.28) * 0.24;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.35;
      innerRef.current.rotation.z += delta * 0.22;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.15;
      outerRingRef.current.rotation.x = 1.25 + Math.cos(t * 0.2) * 0.14;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.15}
      rotationIntensity={reducedMotion ? 0 : 0.18}
      floatIntensity={reducedMotion ? 0 : 0.55}
    >
      <group ref={sculptureRef} scale={scale}>
        {/* Faceted metallic core */}
        <group ref={coreRef}>
          <Icosahedron args={[1.45, 1]}>
            <meshStandardMaterial
              color={coreColor}
              metalness={0.92}
              roughness={0.18}
              emissive={isDark ? "#172554" : "#3b82f6"}
              emissiveIntensity={isDark ? 0.65 : 0.2}
              flatShading
            />
          </Icosahedron>
          <Icosahedron args={[1.53, 1]}>
            <meshBasicMaterial color={edgeColor} wireframe transparent opacity={0.42} />
          </Icosahedron>
        </group>

        {/* Glowing internal energy octahedron */}
        <group ref={innerRef}>
          <Octahedron args={[0.72, 0]}>
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#22d3ee"
              emissiveIntensity={1.1}
              wireframe
            />
          </Octahedron>
        </group>

        {/* Primary orbital node ring */}
        <OrbitalNodes reducedMotion={reducedMotion} />

        {/* Secondary tilted ring */}
        <group ref={outerRingRef}>
          <Torus args={[2.95, 0.01, 10, 108]} rotation={[0.48, 0.32, 0]}>
            <meshBasicMaterial color={accentColor} transparent opacity={0.44} />
          </Torus>
          <Sphere args={[0.055, 14, 14]} position={[0, 2.95, 0]}>
            <meshBasicMaterial color="#60a5fa" />
          </Sphere>
        </group>

        {/* Outer geodesic frame */}
        <Icosahedron args={[2.22, 0]}>
          <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.15} />
        </Icosahedron>

        {!isMobile && <ConstellationLines isTablet={isTablet} />}
      </group>
    </Float>
  );
}
