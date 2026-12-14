import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTwinkleAmp;
  attribute float aBaseAlpha;
  attribute vec3 aColor;
  attribute vec3 aVelocity;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uBoundsMin;
  uniform vec3 uBoundsSpan;
  uniform float uIsDust;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Independent GPU-wrapped 3D drift so stars move at varied speeds/directions
    // without ever leaving empty edges in the viewport
    vec3 drifted = position + aVelocity * uTime;
    if (uIsDust > 0.5) {
      drifted.x += sin(uTime * 0.18 + aPhase) * 0.55;
      drifted.y += cos(uTime * 0.14 + aPhase * 1.3) * 0.45;
    }
    vec3 wrapped = mod(drifted - uBoundsMin, uBoundsSpan) + uBoundsMin;

    // Subtle multi-harmonic twinkling per star
    float waveA = sin(uTime * aSpeed + aPhase);
    float waveB = cos(uTime * (aSpeed * 0.61) + aPhase * 1.73);
    float combined = 0.62 * waveA + 0.38 * waveB;
    float twinkle = 1.0 - aTwinkleAmp * 0.5 + aTwinkleAmp * 0.5 * combined;
    vAlpha = clamp(aBaseAlpha * twinkle, 0.03, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(wrapped, 1.0);
    float distScale = 28.0 / max(-mvPosition.z, 1.5);
    float projected = aSize * uPixelRatio * distScale;
    float minSize = (uIsDust > 0.5 ? 2.2 : 1.25) * uPixelRatio;
    float maxSize = (uIsDust > 0.5 ? 16.0 : 12.0) * uPixelRatio;
    gl_PointSize = clamp(projected, minSize, maxSize);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  uniform float uGlobalOpacity;
  uniform float uHaloWeight;
  uniform float uIsDust;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = (gl_PointCoord - vec2(0.5)) * 2.0;
    float d2 = dot(centered, centered);
    if (d2 > 1.0) discard;

    float shape;
    if (uIsDust > 0.5) {
      float d = sqrt(d2);
      shape = pow(max(0.0001, 1.0 - d), 2.4) * exp(-d2 * 1.35);
    } else {
      float core = exp(-d2 * 7.8);
      float halo = exp(-d2 * 2.1) * uHaloWeight;
      shape = core + halo;
    }

    float alpha = clamp(shape * vAlpha * uGlobalOpacity, 0.0, 1.0);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

// SplitMix32 deterministic PRNG for organic, artifact-free cosmic distribution
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let t = state ^ (state >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t = t ^ (t >>> 15);
    t = Math.imul(t, 0x735a2d97);
    t = t ^ (t >>> 15);
    return (t >>> 0) / 4294967296;
  };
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
  baseDrift,
  driftVariance,
  palette,
  isDust = false,
}) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const twinkleAmps = new Float32Array(count);
  const baseAlphas = new Float32Array(count);

  const rand = createRng(seedOffset);
  const parsedPalette = palette.map((hex) => new THREE.Color(hex));

  // Subtle organic cluster centers so stars form natural sky density variations
  const clusterCount = isDust ? 3 : 5;
  const clusters = Array.from({ length: clusterCount }, () => ({
    x: (rand() - 0.5) * spreadX * 0.72,
    y: (rand() - 0.5) * spreadY * 0.72,
    radiusX: spreadX * (0.14 + rand() * 0.16),
    radiusY: spreadY * (0.14 + rand() * 0.16),
  }));

  for (let i = 0; i < count; i += 1) {
    let x;
    let y;
    // ~24% gently biased toward loose galactic filaments/clusters, ~76% uniform organic sky
    if (rand() < 0.24) {
      const c = clusters[Math.floor(rand() * clusters.length)];
      const angle = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 0.75);
      x = c.x + Math.cos(angle) * c.radiusX * dist;
      y = c.y + Math.sin(angle) * c.radiusY * dist;
      // Wrap inside bounds
      x = ((((x + spreadX * 0.5) % spreadX) + spreadX) % spreadX) - spreadX * 0.5;
      y = ((((y + spreadY * 0.5) % spreadY) + spreadY) % spreadY) - spreadY * 0.5;
    } else {
      x = (rand() - 0.5) * spreadX;
      y = (rand() - 0.5) * spreadY;
    }

    const z = zMin + rand() * (zMax - zMin);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Individual velocity vectors (varied angle & speed per star)
    const dirAngle = rand() * Math.PI * 2;
    const speedMag = driftVariance * (0.35 + rand() * 0.95);
    velocities[i * 3] = baseDrift.x + Math.cos(dirAngle) * speedMag;
    velocities[i * 3 + 1] = baseDrift.y + Math.sin(dirAngle) * speedMag * 0.75;
    velocities[i * 3 + 2] = (rand() - 0.5) * driftVariance * 0.25;

    // Power-law size distribution (many small stars, fewer prominent ones)
    const sizeWeight = Math.pow(rand(), 2.15);
    sizes[i] = sizeMin + sizeWeight * (sizeMax - sizeMin);
    phases[i] = rand() * Math.PI * 2;

    const twinkleRoll = rand();
    if (isDust) {
      speeds[i] = 0.18 + rand() * 0.25;
      twinkleAmps[i] = 0.14;
    } else if (twinkleRoll < 0.35) {
      // ~35% remain almost constant
      speeds[i] = 0.15 + rand() * 0.2;
      twinkleAmps[i] = 0.04;
    } else if (twinkleRoll < 0.88) {
      // ~53% subtle atmospheric twinkle
      speeds[i] = twinkleMin + rand() * (twinkleMax - twinkleMin);
      twinkleAmps[i] = 0.15 + rand() * 0.14;
    } else {
      // ~12% brighter stars with more noticeable shimmer
      speeds[i] = twinkleMin * 1.15 + rand() * (twinkleMax - twinkleMin);
      twinkleAmps[i] = 0.30 + rand() * 0.14;
    }

    baseAlphas[i] = alphaMin + Math.pow(rand(), 1.2) * (alphaMax - alphaMin);

    const color = parsedPalette[Math.floor(rand() * parsedPalette.length) % parsedPalette.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aVelocity", new THREE.BufferAttribute(velocities, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aTwinkleAmp", new THREE.BufferAttribute(twinkleAmps, 1));
  geometry.setAttribute("aBaseAlpha", new THREE.BufferAttribute(baseAlphas, 1));

  // Set generous bounding sphere so frustum culling never clips wrapped points
  geometry.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, (zMin + zMax) * 0.5),
    Math.hypot(spreadX, spreadY, zMax - zMin),
  );

  return geometry;
}

function StarLayer({
  config,
  parallaxFactor,
  haloWeight,
  pointerRef,
  scrollRef,
  globalOpacity,
  isDark,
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
          uHaloWeight: { value: haloWeight },
          uIsDust: { value: config.isDust ? 1.0 : 0.0 },
          uBoundsMin: {
            value: new THREE.Vector3(-config.spreadX * 0.5, -config.spreadY * 0.5, config.zMin),
          },
          uBoundsSpan: {
            value: new THREE.Vector3(
              config.spreadX,
              config.spreadY,
              Math.max(config.zMax - config.zMin, 1),
            ),
          },
        },
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [config],
  );

  useEffect(() => {
    material.uniforms.uPixelRatio.value = dpr;
    material.uniforms.uGlobalOpacity.value = globalOpacity;
    material.uniforms.uHaloWeight.value = haloWeight;
    const targetBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== targetBlending) {
      material.blending = targetBlending;
      material.needsUpdate = true;
    }
  }, [dpr, globalOpacity, haloWeight, isDark, material]);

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

  useFrame((state) => {
    if (!pointsRef.current) return;
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }

    const px = reducedMotion ? 0 : pointerRef.current.x * parallaxFactor;
    const py = reducedMotion ? 0 : pointerRef.current.y * parallaxFactor;
    const scrollOffset = reducedMotion ? 0 : scrollRef.current * (parallaxFactor * 2.5);

    pointsRef.current.position.x += (px - pointsRef.current.position.x) * 0.045;
    pointsRef.current.position.y += (-py + scrollOffset - pointsRef.current.position.y) * 0.045;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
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
    if (tier === "low") return { distant: 700, medium: 180, foreground: 45, dust: 60 };
    if (tier === "mobile") return { distant: 900, medium: 240, foreground: 60, dust: 90 };
    if (tier === "tablet") return { distant: 1550, medium: 420, foreground: 105, dust: 180 };
    if (tier === "laptop") return { distant: 2400, medium: 640, foreground: 165, dust: 300 };
    return { distant: 3400, medium: 880, foreground: 230, dust: 440 };
  }, [tier]);

  const distantConfig = useMemo(
    () => ({
      count: counts.distant,
      seedOffset: 104729,
      spreadX: 148,
      spreadY: 112,
      zMin: -66,
      zMax: -28,
      sizeMin: isDark ? 1.35 : 1.65,
      sizeMax: isDark ? 2.6 : 3.1,
      alphaMin: 0.22,
      alphaMax: 0.56,
      twinkleMin: 0.32,
      twinkleMax: 0.9,
      baseDrift: { x: 0.035, y: 0.012 },
      driftVariance: 0.03,
      palette: isDark
        ? ["#e2e8f0", "#cbd5e1", "#bfdbfe", "#ddd6fe", "#fef3c7"]
        : ["#475569", "#64748b", "#3b82f6", "#6366f1", "#334155"],
    }),
    [counts.distant, isDark],
  );

  const mediumConfig = useMemo(
    () => ({
      count: counts.medium,
      seedOffset: 224737,
      spreadX: 98,
      spreadY: 76,
      zMin: -28,
      zMax: -8,
      sizeMin: isDark ? 1.65 : 1.9,
      sizeMax: isDark ? 3.4 : 3.8,
      alphaMin: 0.36,
      alphaMax: 0.78,
      twinkleMin: 0.55,
      twinkleMax: 1.4,
      baseDrift: { x: -0.055, y: 0.024 },
      driftVariance: 0.065,
      palette: isDark
        ? ["#f8fafc", "#93c5fd", "#bae6fd", "#c4b5fd", "#e0e7ff"]
        : ["#1d4ed8", "#4f46e5", "#6d28d9", "#0284c7", "#334155"],
    }),
    [counts.medium, isDark],
  );

  const foregroundConfig = useMemo(
    () => ({
      count: counts.foreground,
      seedOffset: 350377,
      spreadX: 42,
      spreadY: 32,
      zMin: -8,
      zMax: 4.0,
      sizeMin: isDark ? 1.9 : 2.1,
      sizeMax: isDark ? 3.9 : 4.2,
      alphaMin: 0.45,
      alphaMax: 0.86,
      twinkleMin: 0.72,
      twinkleMax: 1.75,
      baseDrift: { x: 0.085, y: -0.038 },
      driftVariance: 0.11,
      palette: isDark
        ? ["#ffffff", "#7dd3fc", "#93c5fd", "#c4b5fd"]
        : ["#1e40af", "#2563eb", "#5b21b6", "#0369a1"],
    }),
    [counts.foreground, isDark],
  );

  const dustConfig = useMemo(
    () => ({
      count: counts.dust,
      seedOffset: 479001,
      spreadX: 68,
      spreadY: 52,
      zMin: -32,
      zMax: 2.5,
      sizeMin: isDark ? 4.5 : 5.8,
      sizeMax: isDark ? 10.5 : 13.5,
      alphaMin: 0.045,
      alphaMax: 0.13,
      twinkleMin: 0.2,
      twinkleMax: 0.4,
      baseDrift: { x: 0.11, y: 0.04 },
      driftVariance: 0.09,
      palette: isDark
        ? ["#1e3a8a", "#312e81", "#1d4ed8", "#4c1d95", "#0e7490"]
        : ["#3b82f6", "#6366f1", "#7c3aed", "#0284c7", "#475569"],
      isDust: true,
    }),
    [counts.dust, isDark],
  );

  const parallaxScale =
    tier === "mobile" || tier === "low" ? 0.15 : tier === "tablet" ? 0.55 : 1.0;

  return (
    <group>
      {/* Layer 1: Distant deep-space stars / particles */}
      <StarLayer
        config={distantConfig}
        parallaxFactor={0.22 * parallaxScale}
        haloWeight={isDark ? 0.08 : 0.14}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={isDark ? 0.81 : 0.56}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 2: Medium-distance stars / particles */}
      <StarLayer
        config={mediumConfig}
        parallaxFactor={0.58 * parallaxScale}
        haloWeight={isDark ? 0.22 : 0.28}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={isDark ? 0.84 : 0.65}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 3: Gentle movable cosmic dust */}
      <StarLayer
        config={dustConfig}
        parallaxFactor={0.72 * parallaxScale}
        haloWeight={0}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={isDark ? 0.85 : 2.35}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 4: Foreground star / dust particles */}
      <StarLayer
        config={foregroundConfig}
        parallaxFactor={1.15 * parallaxScale}
        haloWeight={isDark ? 0.42 : 0.36}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        globalOpacity={isDark ? 0.85 : 0.72}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
    </group>
  );
}
