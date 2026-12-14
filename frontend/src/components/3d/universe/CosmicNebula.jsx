import { useEffect, useMemo } from "react";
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * 2.4 + vec2(uTime * 0.008, -uScroll * 0.25);

    float n1 = fbm(p);
    float n2 = fbm(p * 1.45 - vec2(uTime * 0.006, 2.3));
    float cloud = smoothstep(0.32, 0.82, n1 * 0.65 + n2 * 0.35);

    // Subtle off-center cosmic regions so center text stays ultra-readable
    float galaxyA = exp(-length((uv - vec2(0.82, 0.76)) * vec2(1.4, 1.8)) * 2.7);
    float galaxyB = exp(-length((uv - vec2(0.16, 0.28)) * vec2(1.5, 1.7)) * 2.9);

    vec3 deepNavy = vec3(0.03, 0.06, 0.16);
    vec3 cosmicBlue = vec3(0.09, 0.24, 0.58);
    vec3 cosmicViolet = vec3(0.28, 0.13, 0.52);
    vec3 softCyan = vec3(0.06, 0.36, 0.52);

    vec3 color = mix(deepNavy, cosmicBlue, cloud * 0.9);
    color = mix(color, cosmicViolet, smoothstep(0.42, 0.86, n2) * 0.72);
    color += cosmicBlue * galaxyA * 0.55;
    color += cosmicViolet * galaxyB * 0.48;
    color += softCyan * smoothstep(0.58, 0.95, n1 * n2 * 2.2) * 0.38;

    float alpha = clamp((cloud * 0.42 + galaxyA * 0.32 + galaxyB * 0.24) * uIntensity, 0.0, 0.44);
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function CosmicNebula({ tier, isDark, reducedMotion, scrollRef }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uIntensity: { value: 0.72 },
        },
        vertexShader: NEBULA_VERTEX_SHADER,
        fragmentShader: NEBULA_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    const base = tier === "mobile" ? 0.44 : 0.64;
    material.uniforms.uIntensity.value = isDark ? base : 0.08;
  }, [tier, isDark, material]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uScroll.value = scrollRef.current;
    }
  });

  return (
    <mesh position={[0, 0, -56]} material={material}>
      <planeGeometry args={[170, 120]} />
    </mesh>
  );
}
