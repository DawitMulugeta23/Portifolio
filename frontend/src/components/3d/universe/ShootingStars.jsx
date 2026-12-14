import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SHOOTING_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHOOTING_FRAGMENT = `
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uHeadColor;
  varying vec2 vUv;

  void main() {
    // vUv.x: 0.0 = fading tail end, ~0.92 = luminous head center
    float headX = 0.92;
    float tailProgress = clamp(vUv.x / headX, 0.0001, 1.0);

    // Taper width smoothly from the head back toward the tail
    float halfWidth = mix(0.035, 0.24, pow(tailProgress, 1.4));
    float yDist = abs(vUv.y - 0.5);
    float tailBody = (1.0 - smoothstep(0.0, halfWidth, yDist)) * pow(tailProgress, 3.2);

    // Radial glowing coma at the leading tip
    vec2 headDelta = vec2((vUv.x - headX) * 4.5, (vUv.y - 0.5) * 1.4);
    float headDist = length(headDelta);
    float headCore = exp(-headDist * headDist * 26.0);
    float headHalo = exp(-headDist * headDist * 6.5) * 0.45;

    // Fade tail smoothly before x=1.0 boundary
    float tipMask = 1.0 - smoothstep(0.95, 1.0, vUv.x);

    vec3 color = mix(uColor, uHeadColor, clamp(headCore + pow(tailProgress, 4.0) * 0.75, 0.0, 1.0));
    float alpha = (tailBody * 0.72 + headCore + headHalo) * tipMask * uOpacity;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

const DARK_TINTS = ["#60A5FA", "#22D3EE", "#34D399", "#A78BFA", "#FBBF24"];
const LIGHT_TINTS = [
  "#2878E8",
  "#12A878",
  "#13BFC0",
  "#D94B69",
  "#D6A12B",
  "#8856D8",
  "#4056C8",
];

function getCooldown(tier) {
  if (tier === "low") return 5.5 + Math.random() * 4.5;
  if (tier === "mobile") return 3.8 + Math.random() * 3.5;
  if (tier === "tablet") return 2.2 + Math.random() * 2.8;
  return 1.4 + Math.random() * 2.4;
}

function ShootingStarSlot({ initialDelay, tier, isDark, reducedMotion, coordinatorRef }) {
  const meshRef = useRef(null);
  const stateRef = useRef({
    active: false,
    cooldown: initialDelay,
    elapsed: 0,
    duration: 1.05,
    startX: 0,
    startY: 0,
    startZ: -16,
    dirX: 1,
    dirY: -0.5,
    distance: 24,
  });

  const geometry = useMemo(() => new THREE.PlaneGeometry(4.8, 0.22), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#93c5fd") },
          uHeadColor: { value: new THREE.Color(isDark ? "#f5f9ff" : "#1e3a8a") },
        },
        vertexShader: SHOOTING_VERTEX,
        fragmentShader: SHOOTING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [],
  );

  useEffect(() => {
    material.uniforms.uHeadColor.value.set(isDark ? "#f5f9ff" : "#1e3a8a");
    const targetBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== targetBlending) {
      material.blending = targetBlending;
      material.needsUpdate = true;
    }
  }, [isDark, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (reducedMotion) {
      if (stateRef.current.active) {
        stateRef.current.active = false;
        coordinatorRef.current.activeCount = Math.max(0, coordinatorRef.current.activeCount - 1);
      }
      mesh.visible = false;
      material.uniforms.uOpacity.value = 0;
      return;
    }

    const s = stateRef.current;
    const now = state.clock.elapsedTime;

    if (!s.active) {
      mesh.visible = false;
      s.cooldown -= delta;

      const maxConcurrent =
        tier === "low" ? 1 : tier === "mobile" ? 2 : tier === "tablet" ? 3 : tier === "laptop" ? 4 : 5;
      const minGap = tier === "mobile" || tier === "low" ? 2.2 : 0.75;
      const canSpawn =
        s.cooldown <= 0 &&
        coordinatorRef.current.activeCount < maxConcurrent &&
        now - coordinatorRef.current.lastSpawnAt >= minGap;

      if (canSpawn) {
        const fromLeft = Math.random() > 0.45;
        const downward = Math.random() > 0.18;
        const palette = isDark ? DARK_TINTS : LIGHT_TINTS;
        s.active = true;
        s.elapsed = 0;
        s.duration = 0.72 + Math.random() * 0.65;
        s.startX = fromLeft ? -22 + Math.random() * 12 : 22 - Math.random() * 12;
        s.startY = downward ? -2 + Math.random() * 15 : -10 + Math.random() * 10;
        s.startZ = -30 + Math.random() * 20;
        s.dirX = (fromLeft ? 1 : -1) * (0.8 + Math.random() * 0.45);
        s.dirY = (downward ? -1 : 1) * (0.24 + Math.random() * 0.52);
        s.distance = 18 + Math.random() * 18;

        const scaleLen = 0.65 + Math.random() * 0.65;
        const scaleThick = 0.8 + Math.random() * 0.45;
        mesh.scale.set(scaleLen, scaleThick, 1);
        mesh.rotation.z = Math.atan2(s.dirY, s.dirX);
        material.uniforms.uColor.value.set(palette[Math.floor(Math.random() * palette.length)]);

        coordinatorRef.current.activeCount += 1;
        coordinatorRef.current.lastSpawnAt = now;
      }
      return;
    }

    s.elapsed += delta;
    const progress = Math.min(s.elapsed / s.duration, 1);

    if (progress >= 1) {
      s.active = false;
      s.cooldown = getCooldown(tier);
      coordinatorRef.current.activeCount = Math.max(0, coordinatorRef.current.activeCount - 1);
      mesh.visible = false;
      material.uniforms.uOpacity.value = 0;
      return;
    }

    const eased = 1 - Math.pow(1 - progress, 2);
    const len = Math.hypot(s.dirX, s.dirY);
    const nx = s.dirX / len;
    const ny = s.dirY / len;

    mesh.visible = true;
    mesh.position.set(
      s.startX + nx * s.distance * eased,
      s.startY + ny * s.distance * eased,
      s.startZ,
    );

    const fadeIn = Math.min(progress / 0.16, 1);
    const fadeOut = 1 - Math.max((progress - 0.52) / 0.48, 0);
    const maxOpacity = isDark ? 0.85 : 0.48;
    material.uniforms.uOpacity.value = fadeIn * fadeOut * maxOpacity;
  });

  return <mesh ref={meshRef} visible={false} geometry={geometry} material={material} />;
}

export default function ShootingStars({ tier, isDark, reducedMotion }) {
  const coordinatorRef = useRef({ lastSpawnAt: -2, activeCount: 0 });
  const slotDelays = useMemo(() => {
    if (tier === "low") return [1.5, 4.8];
    if (tier === "mobile") return [1.2, 3.4, 6.0];
    if (tier === "tablet") return [0.9, 2.3, 4.0, 5.8, 7.6];
    if (tier === "laptop") return [0.6, 1.6, 2.8, 4.1, 5.5, 7.0];
    return [0.4, 1.2, 2.1, 3.1, 4.2, 5.3, 6.5, 7.8];
  }, [tier]);

  return (
    <group>
      {slotDelays.map((delay, idx) => (
        <ShootingStarSlot
          key={idx}
          initialDelay={delay}
          tier={tier}
          isDark={isDark}
          reducedMotion={reducedMotion}
          coordinatorRef={coordinatorRef}
        />
      ))}
    </group>
  );
}
