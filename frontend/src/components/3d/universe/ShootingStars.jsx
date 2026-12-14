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
  varying vec2 vUv;

  void main() {
    // vUv.x: 0.0 = tail end, 1.0 = bright leading head
    float lengthFade = pow(clamp(vUv.x, 0.0, 1.0), 2.8);
    float edgeFade = 1.0 - smoothstep(0.0, 0.5, abs(vUv.y - 0.5));
    float headGlow = smoothstep(0.84, 1.0, vUv.x) * 0.9;

    vec3 color = mix(uColor, vec3(1.0), smoothstep(0.72, 1.0, vUv.x));
    float alpha = (lengthFade + headGlow * 0.4) * pow(edgeFade, 1.6) * uOpacity;

    gl_FragColor = vec4(color, alpha);
  }
`;

function ShootingStarSlot({ delayOffset, tier, isDark, reducedMotion }) {
  const meshRef = useRef(null);
  const stateRef = useRef({
    active: false,
    cooldown: delayOffset,
    elapsed: 0,
    duration: 1.05,
    startX: 0,
    startY: 0,
    startZ: -12,
    dirX: 1,
    dirY: -0.55,
    distance: 22,
  });

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#93c5fd") },
        },
        vertexShader: SHOOTING_VERTEX,
        fragmentShader: SHOOTING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (reducedMotion || !isDark) {
      mesh.visible = false;
      return;
    }

    const s = stateRef.current;

    if (!s.active) {
      mesh.visible = false;
      s.cooldown -= delta;
      if (s.cooldown <= 0) {
        const fromLeft = Math.random() > 0.42;
        s.active = true;
        s.elapsed = 0;
        s.duration = 0.85 + Math.random() * 0.45;
        s.startX = fromLeft ? -16 - Math.random() * 6 : 16 + Math.random() * 6;
        s.startY = 4 + Math.random() * 9;
        s.startZ = -18 + Math.random() * 8;
        s.dirX = fromLeft ? 1 : -1;
        s.dirY = -(0.38 + Math.random() * 0.34);
        s.distance = 22 + Math.random() * 10;

        const angle = Math.atan2(s.dirY, s.dirX);
        mesh.rotation.z = angle;
      }
      return;
    }

    s.elapsed += delta;
    const progress = Math.min(s.elapsed / s.duration, 1);

    if (progress >= 1) {
      s.active = false;
      s.cooldown = tier === "mobile" ? 7.5 + Math.random() * 6.5 : 3.5 + Math.random() * 4.5;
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

    const fadeIn = Math.min(progress / 0.14, 1);
    const fadeOut = 1 - Math.max((progress - 0.55) / 0.45, 0);
    material.uniforms.uOpacity.value = fadeIn * fadeOut * 0.75;
  });

  return (
    <mesh ref={meshRef} visible={false} material={material}>
      <planeGeometry args={[4.2, 0.095]} />
    </mesh>
  );
}

export default function ShootingStars({ tier, isDark, reducedMotion }) {
  return (
    <group>
      <ShootingStarSlot
        delayOffset={3.2}
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
      />
      {tier !== "mobile" && (
        <ShootingStarSlot
          delayOffset={8.7}
          tier={tier}
          isDark={isDark}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}
