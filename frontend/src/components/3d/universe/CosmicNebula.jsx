import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const NEBULA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uIntensity;
  uniform float uLayer;
  uniform float uComplexity;
  uniform float uIsDark;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    int octaves = uComplexity > 0.5 ? 4 : 3;
    for (int i = 0; i < 4; i++) {
      if (i >= octaves) break;
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Subtle tilted distant galaxy with soft core and spiral density modulation
  vec2 distantGalaxy(vec2 uv, vec2 center, float angle, float tilt, float scale) {
    vec2 d = (uv - center) * scale;
    float c = cos(angle);
    float s = sin(angle);
    vec2 rotD = vec2(d.x * c - d.y * s, (d.x * s + d.y * c) * tilt);
    float r = length(rotD);
    float theta = atan(rotD.y, rotD.x + 0.00001);
    float spiral = 0.72 + 0.28 * cos(2.0 * theta - log(r + 0.04) * 3.6);
    float disk = exp(-r * 4.4) * spiral;
    float core = exp(-r * 13.5);
    return vec2(disk, core);
  }

  void main() {
    vec2 uv = vUv;
    float scrollDrift = -uScroll * (0.18 + uLayer * 0.14);
    vec2 p = uv * (2.2 + uLayer * 0.7) + vec2(uTime * 0.0055, scrollDrift);

    // Domain warping for natural wispy interstellar cloud filaments
    vec2 warp = vec2(
      fbm(p + vec2(1.3, 4.1)),
      fbm(p + vec2(6.2, 2.8) - vec2(uTime * 0.004, 0.0))
    );
    float n1 = fbm(p + warp * 0.85);
    float n2 = fbm(p * 1.4 - warp * 0.5 + vec2(uTime * 0.003, 3.1));
    float cloud = smoothstep(0.36, 0.84, n1 * 0.62 + n2 * 0.38);

    // Keep central content axis calm so text contrast remains crisp
    float centerMask = 1.0 - 0.38 * exp(-pow((uv.x - 0.5) * 2.4, 2.0));

    vec3 deepNavy = uIsDark > 0.5 ? vec3(0.016, 0.038, 0.11) : vec3(0.84, 0.89, 0.98);
    vec3 darkBlue = uIsDark > 0.5 ? vec3(0.055, 0.16, 0.44) : vec3(0.56, 0.72, 0.96);
    vec3 cosmicViolet = uIsDark > 0.5 ? vec3(0.22, 0.10, 0.44) : vec3(0.67, 0.60, 0.94);
    vec3 restrainedCyan = uIsDark > 0.5 ? vec3(0.045, 0.28, 0.42) : vec3(0.48, 0.79, 0.93);

    vec3 color = mix(deepNavy, darkBlue, cloud * 0.92);
    color = mix(color, cosmicViolet, smoothstep(0.45, 0.88, n2) * 0.72);
    color += restrainedCyan * smoothstep(0.56, 0.95, n1 * n2 * 2.1) * 0.34;

    float alpha = cloud * 0.34 * centerMask;

    // Distant galaxies rendered on the deep backdrop plane only
    if (uLayer < 0.5) {
      vec2 galUv = vec2(uv.x, uv.y + uScroll * 0.08);
      vec2 g1 = distantGalaxy(galUv, vec2(0.15, 0.74), 0.58, 2.35, 3.8);
      vec2 g2 = distantGalaxy(galUv, vec2(0.84, 0.26), -0.44, 2.6, 4.4);
      vec2 g3 = distantGalaxy(galUv, vec2(0.88, 0.79), 0.92, 2.1, 5.4);

      vec3 galBlue = uIsDark > 0.5 ? vec3(0.26, 0.44, 0.82) : vec3(0.32, 0.48, 0.86);
      vec3 galViolet = uIsDark > 0.5 ? vec3(0.42, 0.30, 0.74) : vec3(0.48, 0.36, 0.82);
      vec3 galCore = uIsDark > 0.5 ? vec3(0.74, 0.84, 0.98) : vec3(0.26, 0.40, 0.78);

      color += galBlue * g1.x * 0.24 + galCore * g1.y * 0.16;
      color += galViolet * g2.x * 0.22 + galCore * g2.y * 0.14;
      color += galBlue * g3.x * 0.16 + galCore * g3.y * 0.10;

      alpha += (g1.x * 0.16 + g1.y * 0.12) + (g2.x * 0.14 + g2.y * 0.10) + (g3.x * 0.10);
    }

    alpha = clamp(alpha * uIntensity, 0.0, 0.42);
    gl_FragColor = vec4(color, alpha);
  }
`;

function NebulaPlane({ zPos, size, layerIndex, tier, isDark, reducedMotion, scrollRef, pointerRef }) {
  const meshRef = useRef(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uIntensity: { value: 0.65 },
          uLayer: { value: layerIndex },
          uComplexity: { value: tier === "mobile" || tier === "low" ? 0.0 : 1.0 },
          uIsDark: { value: isDark ? 1.0 : 0.0 },
        },
        vertexShader: NEBULA_VERTEX_SHADER,
        fragmentShader: NEBULA_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [layerIndex],
  );

  useEffect(() => {
    const baseDark =
      tier === "low"
        ? 0.35
        : tier === "mobile"
          ? 0.45
          : layerIndex > 0.5
            ? 0.42
            : 0.68;
    const baseLight =
      tier === "low" || tier === "mobile"
        ? 0.22
        : layerIndex > 0.5
          ? 0.22
          : 0.34;
    material.uniforms.uIntensity.value = isDark ? baseDark : baseLight;
    material.uniforms.uComplexity.value = tier === "mobile" || tier === "low" ? 0.0 : 1.0;
    material.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
  }, [tier, isDark, layerIndex, material]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uScroll.value = scrollRef.current;

      if (meshRef.current && tier !== "mobile" && tier !== "low") {
        const parallax = layerIndex > 0.5 ? 0.55 : 0.25;
        const targetX = pointerRef.current.x * parallax;
        const targetY = -pointerRef.current.y * parallax * 0.6;
        meshRef.current.position.x += (targetX - meshRef.current.position.x) * 0.03;
        meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.03;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, zPos]} material={material}>
      <planeGeometry args={size} />
    </mesh>
  );
}

export default function CosmicNebula({ tier, isDark, reducedMotion, scrollRef, pointerRef }) {
  const showSecondLayer = tier !== "mobile" && tier !== "low";

  return (
    <group>
      <NebulaPlane
        zPos={-68}
        size={[260, 190]}
        layerIndex={0}
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
        scrollRef={scrollRef}
        pointerRef={pointerRef}
      />
      {showSecondLayer && (
        <NebulaPlane
          zPos={-48}
          size={[220, 160]}
          layerIndex={1}
          tier={tier}
          isDark={isDark}
          reducedMotion={reducedMotion}
          scrollRef={scrollRef}
          pointerRef={pointerRef}
        />
      )}
    </group>
  );
}
