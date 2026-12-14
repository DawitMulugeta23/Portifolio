import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aBaseAlpha;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Independent per-star twinkle using distinct phase and speed
    float wave = sin(uTime * aSpeed + aPhase);
    float secondary = cos(uTime * (aSpeed * 0.53) + aPhase * 1.7);
    float twinkle = 0.76 + 0.24 * (0.65 * wave + 0.35 * secondary);
    vAlpha = clamp(aBaseAlpha * twinkle, 0.04, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float projected = aSize * uPixelRatio * (20.0 / max(-mvPosition.z, 1.0));
    gl_PointSize = clamp(projected, 0.95 * uPixelRatio, 9.5 * uPixelRatio);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  uniform float uGlobalOpacity;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Crisp pinpoint core with soft radial atmospheric falloff
    float core = smoothstep(0.5, 0.0, dist);
    float glow = pow(core, 1.95);
    float alpha = clamp(glow * vAlpha * uGlobalOpacity, 0.0, 1.0);

    gl_FragColor = vec4(vColor, alpha);
  }
`;

function seededRandom(seed) {
  let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createStarLayerData({
  count,
  seedOffset,
  spreadX,
  spreadY,
  zMin,
  zMax,
  sizeMin,
  sizeMax,
  alphaMin,
  alphaMax,
  twinkleMin,
  twinkleMax,
  palette,
}) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const baseAlphas = new Float32Array(count);

  const parsedPalette = palette.map((hex) => new THREE.Color(hex));

  for (let i = 0; i < count; i += 1) {
    const s = seedOffset + i * 7;
    const rx = seededRandom(s + 1);
    const ry = seededRandom(s + 2);
    const rz = seededRandom(s + 3);
    const rs = seededRandom(s + 4);
    const rp = seededRandom(s + 5);
    const rt = seededRandom(s + 6);
    const ra = seededRandom(s + 7);
    const rc = seededRandom(s + 8);

    positions[i * 3] = (rx - 0.5) * spreadX;
    positions[i * 3 + 1] = (ry - 0.5) * spreadY;
    positions[i * 3 + 2] = zMin + rz * (zMax - zMin);

    sizes[i] = sizeMin + Math.pow(rs, 1.6) * (sizeMax - sizeMin);
    phases[i] = rp * Math.PI * 2;
    // Leave ~30% nearly steady, others gently twinkling
    speeds[i] = rt < 0.3 ? 0.12 : twinkleMin + rt * (twinkleMax - twinkleMin);
    baseAlphas[i] = alphaMin + ra * (alphaMax - alphaMin);

    const color = parsedPalette[Math.floor(rc * parsedPalette.length) % parsedPalette.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aBaseAlpha", new THREE.BufferAttribute(baseAlphas, 1));
  return geometry;
}

function StarLayer({
  config,
  drift,
  parallaxFactor,
  pointerRef,
  scrollRef,
  globalOpacity,
  reducedMotion,
  dpr,
}) {
  const pointsRef = useRef(null);

  const geometry = useMemo(() => createStarLayerData(config), [config]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
          uGlobalOpacity: { value: globalOpacity },
        },
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    material.uniforms.uPixelRatio.value = dpr;
    material.uniforms.uGlobalOpacity.value = globalOpacity;
  }, [dpr, globalOpacity, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
      pointsRef.current.rotation.y += delta * drift.rotY;
      pointsRef.current.rotation.x += delta * drift.rotX;
    }

    const px = reducedMotion ? 0 : pointerRef.current.x * parallaxFactor;
    const py = reducedMotion ? 0 : pointerRef.current.y * parallaxFactor;
    const scrollOffset = reducedMotion ? 0 : scrollRef.current * (parallaxFactor * 2.4);

    pointsRef.current.position.x += (px - pointsRef.current.position.x) * 0.04;
    pointsRef.current.position.y += (-py + scrollOffset - pointsRef.current.position.y) * 0.04;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export default function StarLayers({
  tier,
  isDark,
  reducedMotion,
  pointerRef,
  scrollRef,
  dpr,
}) {
  const counts = useMemo(() => {
    if (tier === "mobile") return { distant: 850, medium: 240, foreground: 55 };
    if (tier === "tablet") return { distant: 1500, medium: 420, foreground: 100 };
    return { distant: 2800, medium: 750, foreground: 180 };
  }, [tier]);

  const distantConfig = useMemo(
    () => ({
      count: counts.distant,
      seedOffset: 101,
      spreadX: 110,
      spreadY: 85,
      zMin: -52,
      zMax: -18,
      sizeMin: 1.0,
      sizeMax: 2.1,
      alphaMin: 0.24,
      alphaMax: 0.56,
      twinkleMin: 0.35,
      twinkleMax: 0.95,
      palette: ["#cbd5e1", "#e2e8f0", "#bfdbfe", "#ddd6fe"],
    }),
    [counts.distant],
  );

  const mediumConfig = useMemo(
    () => ({
      count: counts.medium,
      seedOffset: 4001,
      spreadX: 78,
      spreadY: 62,
      zMin: -22,
      zMax: -4,
      sizeMin: 1.4,
      sizeMax: 3.0,
      alphaMin: 0.4,
      alphaMax: 0.76,
      twinkleMin: 0.55,
      twinkleMax: 1.45,
      palette: ["#f8fafc", "#93c5fd", "#bae6fd", "#c4b5fd"],
    }),
    [counts.medium],
  );

  const foregroundConfig = useMemo(
    () => ({
      count: counts.foreground,
      seedOffset: 9001,
      spreadX: 46,
      spreadY: 36,
      zMin: -5,
      zMax: 4.5,
      sizeMin: 1.8,
      sizeMax: 3.8,
      alphaMin: 0.52,
      alphaMax: 0.88,
      twinkleMin: 0.7,
      twinkleMax: 1.85,
      palette: ["#ffffff", "#60a5fa", "#a5f3fc", "#a78bfa"],
    }),
    [counts.foreground],
  );

  const opacityFactor = isDark ? 0.82 : 0.18;

  return (
    <group>
      <StarLayer
        config={distantConfig}
        drift={{ rotY: 0.0022, rotX: 0.0007 }}
        parallaxFactor={tier === "mobile" ? 0.08 : 0.25}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={0.9 * opacityFactor}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      <StarLayer
        config={mediumConfig}
        drift={{ rotY: -0.0042, rotX: 0.0014 }}
        parallaxFactor={tier === "mobile" ? 0.16 : 0.6}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={0.95 * opacityFactor}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      <StarLayer
        config={foregroundConfig}
        drift={{ rotY: 0.0068, rotX: -0.002 }}
        parallaxFactor={tier === "mobile" ? 0.24 : 1.15}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={1.0 * opacityFactor}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
    </group>
  );
}
