import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import CosmicNebula from "../CosmicNebula";
import ShootingStars from "../ShootingStars";
import StarLayers from "../StarLayers";

function ConstellationNetwork({ tier, isDark, reducedMotion, pointerRef, scrollRef }) {
  const groupRef = useRef(null);
  const nodeCount =
    tier === "low" ? 12 : tier === "mobile" ? 18 : tier === "tablet" ? 28 : 42;

  const { nodeGeo, lineGeo } = useMemo(() => {
    let s = 73856093;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const points = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const x = (rand() - 0.5) * 44;
      const y = (rand() - 0.5) * 28;
      const z = -28 + rand() * 20;
      points.push(new THREE.Vector3(x, y, z));
    }

    const linePts = [];
    for (let i = 0; i < points.length; i += 1) {
      let links = 0;
      for (let j = i + 1; j < points.length && links < 3; j += 1) {
        if (points[i].distanceTo(points[j]) < 11.5) {
          linePts.push(points[i], points[j]);
          links += 1;
        }
      }
    }

    return {
      nodeGeo: new THREE.BufferGeometry().setFromPoints(points),
      lineGeo: new THREE.BufferGeometry().setFromPoints(linePts),
    };
  }, [nodeCount]);

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: isDark ? "#60a5fa" : "#2563eb",
        transparent: true,
        opacity: isDark ? 0.16 : 0.14,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
      }),
    [],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.22,
        color: isDark ? "#7dd3fc" : "#2563eb",
        transparent: true,
        opacity: isDark ? 0.55 : 0.35,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    lineMat.color.set(isDark ? "#60a5fa" : "#2563eb");
    lineMat.opacity = isDark ? 0.16 : 0.14;
    lineMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    lineMat.needsUpdate = true;

    nodeMat.color.set(isDark ? "#7dd3fc" : "#2563eb");
    nodeMat.opacity = isDark ? 0.55 : 0.35;
    nodeMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    nodeMat.needsUpdate = true;
  }, [isDark, lineMat, nodeMat]);

  useEffect(() => {
    return () => {
      nodeGeo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      nodeMat.dispose();
    };
  }, [nodeGeo, lineGeo, lineMat, nodeMat]);

  useFrame((state) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(t * 0.05) * 0.04;
      const pScale = tier === "mobile" || tier === "low" ? 0.15 : 0.7;
      const px = pointerRef.current.x * pScale;
      const py = -pointerRef.current.y * pScale + scrollRef.current * 1.4;
      groupRef.current.position.x += (px - groupRef.current.position.x) * 0.035;
      groupRef.current.position.y += (py - groupRef.current.position.y) * 0.035;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <points geometry={nodeGeo} material={nodeMat} />
    </group>
  );
}

export default function UniverseScene({
  tier,
  isDark,
  reducedMotion,
  pointerRef,
  scrollRef,
  dpr,
}) {
  return (
    <group>
      <CosmicNebula
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        pointerRef={pointerRef}
      />
      <StarLayers
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        dpr={dpr}
      />
      <ConstellationNetwork
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
      />
      <ShootingStars
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
