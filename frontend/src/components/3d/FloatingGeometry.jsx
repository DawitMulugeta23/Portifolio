import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Icosahedron, Torus } from "@react-three/drei";
import * as THREE from "three";

function ConstellationLines() {
  const geometry = useMemo(() => {
    const points = [];
    const nodeCount = 14;
    const nodes = Array.from({ length: nodeCount }, () => {
      const radius = 3.4 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      return new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.8,
        radius * Math.cos(phi),
      );
    });

    nodes.forEach((node, index) => {
      const next = nodes[(index + 1) % nodes.length];
      if (node.distanceTo(next) < 5.2) {
        points.push(node, next);
      }
      if (index % 3 === 0) {
        points.push(node, nodes[(index + 5) % nodes.length]);
      }
    });

    const buffer = new THREE.BufferGeometry().setFromPoints(points);
    return buffer;
  }, []);

  const ref = useRef(null);

  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y -= delta * 0.028;
  });

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial
        color="#6d8bff"
        transparent
        opacity={0.22}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

export default function FloatingGeometry({ isMobile = false, reducedMotion = false, isDark = true }) {
  const coreRef = useRef(null);
  const ringGroupRef = useRef(null);

  const coreColor = isDark ? "#0b1130" : "#dbe3ff";
  const edgeColor = isDark ? "#22d3ee" : "#7c3aed";

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18;
      coreRef.current.rotation.x = Math.sin(t * 0.25) * 0.22;
    }
    if (ringGroupRef.current) {
      ringGroupRef.current.rotation.z += delta * 0.12;
      ringGroupRef.current.rotation.x = 1.1 + Math.sin(t * 0.18) * 0.12;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.1}
      rotationIntensity={reducedMotion ? 0 : 0.22}
      floatIntensity={reducedMotion ? 0 : 0.7}
    >
      <group scale={isMobile ? 0.78 : 1}>
        <group ref={coreRef}>
          <Icosahedron args={[1.55, 1]}>
            <meshStandardMaterial
              color={coreColor}
              metalness={0.85}
              roughness={0.22}
              emissive="#1b2b6b"
              emissiveIntensity={0.55}
              flatShading
            />
          </Icosahedron>
          <Icosahedron args={[1.62, 1]}>
            <meshBasicMaterial color={edgeColor} wireframe transparent opacity={0.4} />
          </Icosahedron>
        </group>

        <group ref={ringGroupRef}>
          <Torus args={[2.5, 0.012, 8, 96]}>
            <meshBasicMaterial color={edgeColor} transparent opacity={0.55} />
          </Torus>
          <Torus args={[2.9, 0.008, 8, 96]} rotation={[0.5, 0.3, 0]}>
            <meshBasicMaterial color="#8b5cf6" transparent opacity={0.4} />
          </Torus>
        </group>

        <Icosahedron args={[2.35, 0]}>
          <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.14} />
        </Icosahedron>

        <ConstellationLines />
      </group>
    </Float>
  );
}
