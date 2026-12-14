import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const LIGHT_JEWEL_PALETTE = [
  "#12A878", // Emerald green
  "#2878E8", // Sapphire blue
  "#13BFC0", // Turquoise
  "#D94B69", // Ruby red
  "#D6A12B", // Golden yellow
  "#8856D8", // Violet
  "#4056C8", // Deep royal blue
];

const DARK_JEWEL_PALETTE = [
  "#34D399", // Luminous emerald
  "#60A5FA", // Luminous sapphire
  "#22D3EE", // Luminous turquoise
  "#FB7185", // Luminous ruby
  "#FBBF24", // Luminous gold
  "#A78BFA", // Luminous violet
  "#818CF8", // Luminous royal blue
];

const DARK_DISTANT_PALETTE = [
  "#E2E8F0",
  "#CBD5E1",
  "#93C5FD",
  "#67E8F9",
  "#A7F3D0",
  "#DDD6FE",
  "#FDE68A",
];

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTwinkleAmp;
  attribute float aBaseAlpha;
  attribute float aShape;
  attribute vec3 aColorDark;
  attribute vec3 aColorLight;
  attribute vec3 aVelocity;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uThemeMix;
  uniform vec3 uBoundsMin;
  uniform vec3 uBoundsSpan;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vShape;
  varying float vTwinkle;

  void main() {
    vec3 baseCol = mix(aColorLight, aColorDark, uThemeMix);
    // Subtle jewel shimmer in color intensity without harsh flashing
    float hueWave = sin(uTime * (aSpeed * 0.45) + aPhase * 1.3);
    vColor = clamp(baseCol * (1.0 + hueWave * 0.06), 0.0, 1.0);
    vShape = aShape;

    // Independent GPU-wrapped 3D drift across depth
    vec3 drifted = position + aVelocity * uTime;
    vec3 wrapped = mod(drifted - uBoundsMin, uBoundsSpan) + uBoundsMin;

    // Gentle multi-harmonic twinkling
    float waveA = sin(uTime * aSpeed + aPhase);
    float waveB = cos(uTime * (aSpeed * 0.61) + aPhase * 1.73);
    float combined = 0.62 * waveA + 0.38 * waveB;
    float twinkle = 1.0 - aTwinkleAmp * 0.5 + aTwinkleAmp * 0.5 * combined;
    vTwinkle = twinkle;
    vAlpha = clamp(aBaseAlpha * twinkle, 0.08, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(wrapped, 1.0);
    float distScale = 28.0 / max(-mvPosition.z, 1.5);
    float shapeBoost = aShape > 0.5 ? 1.45 : 1.0;
    float themeScale = mix(1.06, 1.0, uThemeMix);
    float projected = aSize * shapeBoost * themeScale * uPixelRatio * distScale;
    float minSize = (aShape > 0.5 ? 4.5 : 1.45) * uPixelRatio;
    float maxSize = (aShape > 0.5 ? 13.5 : 8.5) * uPixelRatio;
    gl_PointSize = clamp(projected, minSize, maxSize);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  uniform float uGlobalOpacity;
  uniform float uHaloWeight;
  uniform float uThemeMix;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vShape;
  varying float vTwinkle;

  void main() {
    vec2 centered = (gl_PointCoord - vec2(0.5)) * 2.0;
    float d2 = dot(centered, centered);
    if (d2 > 1.0) discard;

    vec3 finalColor = vColor;
    float shape = 0.0;

    if (vShape > 0.5) {
      // Crisp 4-point diamond star
      vec2 uv = abs(centered);
      float diamond = smoothstep(0.42, 0.08, uv.x + uv.y);
      float armX = exp(-uv.y * 13.5) * smoothstep(0.95, 0.06, uv.x);
      float armY = exp(-uv.x * 13.5) * smoothstep(0.95, 0.06, uv.y);
      shape = clamp(diamond * 0.92 + (armX + armY) * 0.78, 0.0, 1.0);

      // Subtle jewel center specular highlight
      float glint = exp(-d2 * 18.0) * 0.35;
      finalColor = mix(finalColor, vec3(1.0), glint * (0.45 + 0.55 * uThemeMix));
    } else {
      float r = sqrt(d2);
      // Light mode: crisp, clean jewel pinpoint without blurry bacterial halos
      float lightCore = smoothstep(0.62, 0.16, r);
      float lightRim = exp(-d2 * 4.5) * 0.12;
      float lightShape = clamp(lightCore + lightRim, 0.0, 1.0);

      // Dark mode: luminous pinpoint with controlled cosmic glow
      float darkCore = exp(-d2 * 8.2);
      float darkHalo = exp(-d2 * 2.3) * uHaloWeight;
      float darkShape = clamp(darkCore + darkHalo, 0.0, 1.0);

      shape = mix(lightShape, darkShape, uThemeMix);

      // Tiny crisp jewel highlight at star center
      float spec = exp(-d2 * 20.0) * mix(0.22, 0.35, uThemeMix);
      finalColor = mix(finalColor, vec3(1.0), spec);
    }

    float alpha = clamp(shape * vAlpha * uGlobalOpacity, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const FAST_STAR_VERTEX_SHADER = `
  attribute vec3 aOrigin;
  attribute vec3 aVelocity;
  attribute float aTrailLen;
  attribute float aThickness;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aBaseAlpha;
  attribute vec3 aColorDark;
  attribute vec3 aColorLight;

  uniform float uTime;
  uniform float uThemeMix;
  uniform vec3 uBoundsMin;
  uniform vec3 uBoundsSpan;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vUv = uv;
    vec3 baseCol = mix(aColorLight, aColorDark, uThemeMix);
    float shimmer = sin(uTime * (aSpeed * 0.55) + aPhase * 1.4);
    vColor = clamp(baseCol * (1.0 + shimmer * 0.08), 0.0, 1.0);

    vec3 drifted = aOrigin + aVelocity * uTime;
    vec3 center = mod(drifted - uBoundsMin, uBoundsSpan) + uBoundsMin;

    vec2 dir = normalize(aVelocity.xy);
    vec2 perp = vec2(-dir.y, dir.x);

    float zDist = max(12.0 - center.z, 3.0);
    float distBias = clamp(zDist / 26.0, 0.72, 1.65);

    float along = (position.x - 0.14) * aTrailLen * mix(0.95, 1.15, distBias - 0.72);
    float across = position.y * aThickness * distBias;

    vec3 worldPos = center + vec3(dir * along + perp * across, 0.0);

    float twinkle = 0.84 + 0.16 * sin(uTime * aSpeed + aPhase);
    vAlpha = clamp(aBaseAlpha * twinkle, 0.12, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
  }
`;

const FAST_STAR_FRAGMENT_SHADER = `
  uniform float uGlobalOpacity;
  uniform float uThemeMix;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float headX = 0.86;
    float tailProgress = clamp(vUv.x / headX, 0.0001, 1.0);

    // Tapered glowing trail behind the leading jewel core
    float halfWidth = mix(0.025, 0.24, pow(tailProgress, 1.35));
    float yDist = abs(vUv.y - 0.5);
    float tailCore = (1.0 - smoothstep(0.0, halfWidth, yDist)) * pow(tailProgress, 2.7);
    float tailStartFade = smoothstep(0.0, 0.18, vUv.x);
    float trail = tailCore * tailStartFade;

    // Crisp jewel star head + delicate cross-glint
    vec2 headDelta = vec2((vUv.x - headX) * 4.2, (vUv.y - 0.5) * 1.45);
    float d2 = dot(headDelta, headDelta);
    float headCore = exp(-d2 * 24.0);
    float headHalo = exp(-d2 * 6.0) * mix(0.18, 0.42, uThemeMix);

    float tipFade = 1.0 - smoothstep(0.92, 1.0, vUv.x);

    vec3 coreTint = mix(vColor * 0.72, mix(vec3(1.0), vColor, 0.35), uThemeMix);
    vec3 color = mix(vColor, coreTint, clamp(headCore * 0.72, 0.0, 1.0));

    float trailWeight = mix(0.46, 0.68, uThemeMix);
    float shape = trail * trailWeight + headCore + headHalo;
    float alpha = clamp(shape * tipFade * vAlpha * uGlobalOpacity, 0.0, 1.0);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

// SplitMix32 deterministic PRNG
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
  diamondRatio,
  darkPalette,
  lightPalette,
}) {
  const positions = new Float32Array(count * 3);
  const colorsDark = new Float32Array(count * 3);
  const colorsLight = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const twinkleAmps = new Float32Array(count);
  const baseAlphas = new Float32Array(count);
  const shapes = new Float32Array(count);

  const rand = createRng(seedOffset);
  const parsedDark = darkPalette.map((hex) => new THREE.Color(hex));
  const parsedLight = lightPalette.map((hex) => new THREE.Color(hex));

  for (let i = 0; i < count; i += 1) {
    // Organic uniform distribution without dense bacterial clumping
    positions[i * 3] = (rand() - 0.5) * spreadX;
    positions[i * 3 + 1] = (rand() - 0.5) * spreadY;
    positions[i * 3 + 2] = zMin + rand() * (zMax - zMin);

    const dirAngle = rand() * Math.PI * 2;
    const speedMag = driftVariance * (0.35 + rand() * 0.9);
    velocities[i * 3] = baseDrift.x + Math.cos(dirAngle) * speedMag;
    velocities[i * 3 + 1] = baseDrift.y + Math.sin(dirAngle) * speedMag * 0.75;
    velocities[i * 3 + 2] = (rand() - 0.5) * driftVariance * 0.22;

    const sizeWeight = Math.pow(rand(), 2.0);
    sizes[i] = sizeMin + sizeWeight * (sizeMax - sizeMin);
    phases[i] = rand() * Math.PI * 2;

    // Assign occasional 4-point diamond stars
    shapes[i] = rand() < diamondRatio ? 1.0 : 0.0;

    const twinkleRoll = rand();
    if (twinkleRoll < 0.35) {
      speeds[i] = 0.16 + rand() * 0.18;
      twinkleAmps[i] = 0.05;
    } else if (twinkleRoll < 0.86) {
      speeds[i] = twinkleMin + rand() * (twinkleMax - twinkleMin);
      twinkleAmps[i] = 0.16 + rand() * 0.14;
    } else {
      speeds[i] = twinkleMin * 1.15 + rand() * (twinkleMax - twinkleMin);
      twinkleAmps[i] = 0.28 + rand() * 0.14;
    }

    baseAlphas[i] = alphaMin + Math.pow(rand(), 1.15) * (alphaMax - alphaMin);

    // Balanced jewel palette distribution across every star
    const colorIdx = (i + Math.floor(rand() * 3)) % parsedLight.length;
    const cDark = parsedDark[colorIdx % parsedDark.length];
    const cLight = parsedLight[colorIdx];

    colorsDark[i * 3] = cDark.r;
    colorsDark[i * 3 + 1] = cDark.g;
    colorsDark[i * 3 + 2] = cDark.b;

    colorsLight[i * 3] = cLight.r;
    colorsLight[i * 3 + 1] = cLight.g;
    colorsLight[i * 3 + 2] = cLight.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColorDark", new THREE.BufferAttribute(colorsDark, 3));
  geometry.setAttribute("aColorLight", new THREE.BufferAttribute(colorsLight, 3));
  geometry.setAttribute("aVelocity", new THREE.BufferAttribute(velocities, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aTwinkleAmp", new THREE.BufferAttribute(twinkleAmps, 1));
  geometry.setAttribute("aBaseAlpha", new THREE.BufferAttribute(baseAlphas, 1));
  geometry.setAttribute("aShape", new THREE.BufferAttribute(shapes, 1));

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
  darkOpacity,
  lightOpacity,
  isDark,
  reducedMotion,
  dpr,
}) {
  const pointsRef = useRef(null);
  const themeMixRef = useRef(isDark ? 1.0 : 0.0);

  const geometry = useMemo(() => createStarLayerData(config), [config]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
          uGlobalOpacity: { value: isDark ? darkOpacity : lightOpacity },
          uHaloWeight: { value: haloWeight },
          uThemeMix: { value: isDark ? 1.0 : 0.0 },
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
    material.uniforms.uHaloWeight.value = haloWeight;
    if (reducedMotion) {
      themeMixRef.current = isDark ? 1.0 : 0.0;
      material.uniforms.uThemeMix.value = themeMixRef.current;
      material.uniforms.uGlobalOpacity.value = isDark ? darkOpacity : lightOpacity;
    }
    const targetBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== targetBlending) {
      material.blending = targetBlending;
      material.needsUpdate = true;
    }
  }, [dpr, darkOpacity, lightOpacity, haloWeight, isDark, reducedMotion, material]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const targetMix = isDark ? 1.0 : 0.0;
    const mixEase = 1 - Math.exp(-6.5 * Math.min(delta, 0.1));
    themeMixRef.current += (targetMix - themeMixRef.current) * mixEase;
    material.uniforms.uThemeMix.value = themeMixRef.current;
    material.uniforms.uGlobalOpacity.value = THREE.MathUtils.lerp(
      lightOpacity,
      darkOpacity,
      themeMixRef.current,
    );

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

function createFastStarLayerData({ count, seedOffset, spreadX, spreadY, zMin, zMax }) {
  const instGeo = new THREE.InstancedBufferGeometry();
  const quadPositions = new Float32Array([
    -0.5, -0.5, 0,
     0.5, -0.5, 0,
     0.5,  0.5, 0,
    -0.5,  0.5, 0,
  ]);
  const quadUvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);
  instGeo.setIndex([0, 1, 2, 0, 2, 3]);
  instGeo.setAttribute("position", new THREE.BufferAttribute(quadPositions, 3));
  instGeo.setAttribute("uv", new THREE.BufferAttribute(quadUvs, 2));
  instGeo.instanceCount = count;

  const origins = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const trailLens = new Float32Array(count);
  const thicknesses = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const baseAlphas = new Float32Array(count);
  const colorsDark = new Float32Array(count * 3);
  const colorsLight = new Float32Array(count * 3);

  const rand = createRng(seedOffset);
  const parsedDark = DARK_JEWEL_PALETTE.map((h) => new THREE.Color(h));
  const parsedLight = LIGHT_JEWEL_PALETTE.map((h) => new THREE.Color(h));

  // Varied cosmic stream directions so trajectories stay rich without uniform rain streaks
  const baseAngles = [-0.42, -2.55, 0.36, 2.72, -0.78, -2.28, 0.14, -3.02];

  for (let i = 0; i < count; i += 1) {
    origins[i * 3] = (rand() - 0.5) * spreadX;
    origins[i * 3 + 1] = (rand() - 0.5) * spreadY;
    origins[i * 3 + 2] = zMin + rand() * (zMax - zMin);

    // Rich directional spread combined with subtle stream coherence
    const angle =
      baseAngles[i % baseAngles.length] + (rand() - 0.5) * 1.15;
    const speedMag = 0.72 + Math.pow(rand(), 1.35) * 2.45;
    velocities[i * 3] = Math.cos(angle) * speedMag;
    velocities[i * 3 + 1] = Math.sin(angle) * speedMag;
    velocities[i * 3 + 2] = (rand() - 0.5) * 0.28;

    // Subtle crisp trail proportional to velocity without inflating star size
    const sizeNorm = Math.pow(rand(), 1.65);
    trailLens[i] = 0.34 + speedMag * 0.22 + sizeNorm * 0.36;
    thicknesses[i] = 0.068 + sizeNorm * 0.095;

    phases[i] = rand() * Math.PI * 2;
    speeds[i] = 1.1 + rand() * 1.9;
    baseAlphas[i] = 0.36 + Math.pow(rand(), 1.15) * 0.56;

    const cIdx = (i + Math.floor(rand() * parsedLight.length)) % parsedLight.length;
    const cD = parsedDark[cIdx];
    const cL = parsedLight[cIdx];
    colorsDark[i * 3] = cD.r;
    colorsDark[i * 3 + 1] = cD.g;
    colorsDark[i * 3 + 2] = cD.b;
    colorsLight[i * 3] = cL.r;
    colorsLight[i * 3 + 1] = cL.g;
    colorsLight[i * 3 + 2] = cL.b;
  }

  instGeo.setAttribute("aOrigin", new THREE.InstancedBufferAttribute(origins, 3));
  instGeo.setAttribute("aVelocity", new THREE.InstancedBufferAttribute(velocities, 3));
  instGeo.setAttribute("aTrailLen", new THREE.InstancedBufferAttribute(trailLens, 1));
  instGeo.setAttribute("aThickness", new THREE.InstancedBufferAttribute(thicknesses, 1));
  instGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  instGeo.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speeds, 1));
  instGeo.setAttribute("aBaseAlpha", new THREE.InstancedBufferAttribute(baseAlphas, 1));
  instGeo.setAttribute("aColorDark", new THREE.InstancedBufferAttribute(colorsDark, 3));
  instGeo.setAttribute("aColorLight", new THREE.InstancedBufferAttribute(colorsLight, 3));
  instGeo.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, (zMin + zMax) * 0.5),
    Math.hypot(spreadX, spreadY, zMax - zMin),
  );

  return instGeo;
}

function FastTrailedStarLayer({
  count,
  pointerRef,
  scrollRef,
  parallaxFactor,
  isDark,
  reducedMotion,
}) {
  const meshRef = useRef(null);
  const themeMixRef = useRef(isDark ? 1.0 : 0.0);

  const bounds = useMemo(
    () => ({ spreadX: 124, spreadY: 94, zMin: -52, zMax: 2.5 }),
    [],
  );

  const geometry = useMemo(
    () =>
      createFastStarLayerData({
        count,
        seedOffset: 774193,
        ...bounds,
      }),
    [count, bounds],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uGlobalOpacity: { value: isDark ? 0.88 : 0.78 },
          uThemeMix: { value: isDark ? 1.0 : 0.0 },
          uBoundsMin: {
            value: new THREE.Vector3(-bounds.spreadX * 0.5, -bounds.spreadY * 0.5, bounds.zMin),
          },
          uBoundsSpan: {
            value: new THREE.Vector3(
              bounds.spreadX,
              bounds.spreadY,
              Math.max(bounds.zMax - bounds.zMin, 1),
            ),
          },
        },
        vertexShader: FAST_STAR_VERTEX_SHADER,
        fragmentShader: FAST_STAR_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [bounds],
  );

  useEffect(() => {
    if (reducedMotion) {
      themeMixRef.current = isDark ? 1.0 : 0.0;
      material.uniforms.uThemeMix.value = themeMixRef.current;
      material.uniforms.uGlobalOpacity.value = isDark ? 0.88 : 0.78;
    }
    const targetBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== targetBlending) {
      material.blending = targetBlending;
      material.needsUpdate = true;
    }
  }, [isDark, reducedMotion, material]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const targetMix = isDark ? 1.0 : 0.0;
    const mixEase = 1 - Math.exp(-6.5 * Math.min(delta, 0.1));
    themeMixRef.current += (targetMix - themeMixRef.current) * mixEase;
    material.uniforms.uThemeMix.value = themeMixRef.current;
    material.uniforms.uGlobalOpacity.value = THREE.MathUtils.lerp(0.78, 0.88, themeMixRef.current);

    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }

    const px = reducedMotion ? 0 : pointerRef.current.x * parallaxFactor;
    const py = reducedMotion ? 0 : pointerRef.current.y * parallaxFactor;
    const scrollOffset = reducedMotion ? 0 : scrollRef.current * (parallaxFactor * 2.5);

    meshRef.current.position.x += (px - meshRef.current.position.x) * 0.045;
    meshRef.current.position.y += (-py + scrollOffset - meshRef.current.position.y) * 0.045;
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} frustumCulled={false} />;
}

// Small, tasteful Enqawerqit jewel-colored constellation connections in selected sky regions
function JewelConstellations({ tier, isDark, reducedMotion, pointerRef, scrollRef }) {
  const groupRef = useRef(null);
  const clusterCount = tier === "low" || tier === "mobile" ? 3 : tier === "tablet" ? 5 : 7;

  const { lineGeo, nodeGeo } = useMemo(() => {
    const rand = createRng(912873);
    const parsedLight = LIGHT_JEWEL_PALETTE.map((h) => new THREE.Color(h));
    const parsedDark = DARK_JEWEL_PALETTE.map((h) => new THREE.Color(h));

    const linePositions = [];
    const lineColorsLight = [];
    const lineColorsDark = [];
    const nodePositions = [];
    const nodeColorsLight = [];
    const nodeColorsDark = [];

    for (let c = 0; c < clusterCount; c += 1) {
      // Place constellations in outer sky bands so center headlines stay calm
      const side = c % 2 === 0 ? -1 : 1;
      const cx = side * (9 + rand() * 14);
      const cy = (rand() - 0.5) * 17;
      const cz = -24 + rand() * 14;
      const pts = [];

      const starsInCluster = 4;
      for (let s = 0; s < starsInCluster; s += 1) {
        const pt = new THREE.Vector3(
          cx + (rand() - 0.5) * 5.2,
          cy + (rand() - 0.5) * 4.2,
          cz + (rand() - 0.5) * 2.4,
        );
        pts.push(pt);
        const idx = (c + s) % parsedLight.length;
        nodePositions.push(pt.x, pt.y, pt.z);
        nodeColorsLight.push(parsedLight[idx].r, parsedLight[idx].g, parsedLight[idx].b);
        nodeColorsDark.push(parsedDark[idx].r, parsedDark[idx].g, parsedDark[idx].b);
      }

      for (let s = 0; s < pts.length - 1; s += 1) {
        const a = pts[s];
        const b = pts[s + 1];
        const idxA = (c + s) % parsedLight.length;
        const idxB = (c + s + 1) % parsedLight.length;

        linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        lineColorsLight.push(
          parsedLight[idxA].r,
          parsedLight[idxA].g,
          parsedLight[idxA].b,
          parsedLight[idxB].r,
          parsedLight[idxB].g,
          parsedLight[idxB].b,
        );
        lineColorsDark.push(
          parsedDark[idxA].r,
          parsedDark[idxA].g,
          parsedDark[idxA].b,
          parsedDark[idxB].r,
          parsedDark[idxB].g,
          parsedDark[idxB].b,
        );
      }
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    lGeo.setAttribute("aColorLight", new THREE.Float32BufferAttribute(lineColorsLight, 3));
    lGeo.setAttribute("aColorDark", new THREE.Float32BufferAttribute(lineColorsDark, 3));

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute("position", new THREE.Float32BufferAttribute(nodePositions, 3));
    nGeo.setAttribute("aColorLight", new THREE.Float32BufferAttribute(nodeColorsLight, 3));
    nGeo.setAttribute("aColorDark", new THREE.Float32BufferAttribute(nodeColorsDark, 3));

    return { lineGeo: lGeo, nodeGeo: nGeo };
  }, [clusterCount]);

  const lineMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uThemeMix: { value: isDark ? 1.0 : 0.0 },
          uOpacity: { value: isDark ? 0.22 : 0.26 },
        },
        vertexShader: `
          attribute vec3 aColorDark;
          attribute vec3 aColorLight;
          uniform float uThemeMix;
          varying vec3 vColor;
          void main() {
            vColor = mix(aColorLight, aColorDark, uThemeMix);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec3 vColor;
          void main() {
            gl_FragColor = vec4(vColor, uOpacity);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uThemeMix: { value: isDark ? 1.0 : 0.0 },
          uOpacity: { value: isDark ? 0.72 : 0.78 },
        },
        vertexShader: `
          attribute vec3 aColorDark;
          attribute vec3 aColorLight;
          uniform float uThemeMix;
          varying vec3 vColor;
          void main() {
            vColor = mix(aColorLight, aColorDark, uThemeMix);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(125.0 / max(-mv.z, 2.0), 3.0, 6.5);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec3 vColor;
          void main() {
            vec2 c = (gl_PointCoord - 0.5) * 2.0;
            float r = length(c);
            if (r > 1.0) discard;
            float alpha = smoothstep(0.85, 0.25, r) * uOpacity;
            gl_FragColor = vec4(vColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const mixRef = useRef(isDark ? 1.0 : 0.0);

  useEffect(() => {
    if (reducedMotion) {
      mixRef.current = isDark ? 1.0 : 0.0;
      lineMat.uniforms.uThemeMix.value = mixRef.current;
      nodeMat.uniforms.uThemeMix.value = mixRef.current;
      lineMat.uniforms.uOpacity.value = isDark ? 0.2 : 0.28;
      nodeMat.uniforms.uOpacity.value = isDark ? 0.7 : 0.82;
    }
  }, [isDark, reducedMotion, lineMat, nodeMat]);

  useEffect(() => () => lineGeo.dispose(), [lineGeo]);
  useEffect(() => () => nodeGeo.dispose(), [nodeGeo]);
  useEffect(() => () => lineMat.dispose(), [lineMat]);
  useEffect(() => () => nodeMat.dispose(), [nodeMat]);

  useFrame((_, delta) => {
    const targetMix = isDark ? 1.0 : 0.0;
    const ease = 1 - Math.exp(-6.5 * Math.min(delta, 0.1));
    mixRef.current += (targetMix - mixRef.current) * ease;
    lineMat.uniforms.uThemeMix.value = mixRef.current;
    nodeMat.uniforms.uThemeMix.value = mixRef.current;
    lineMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.28, 0.2, mixRef.current);
    nodeMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.82, 0.7, mixRef.current);

    if (groupRef.current) {
      const pScale = reducedMotion || tier === "mobile" || tier === "low" ? 0.12 : 0.52;
      const px = reducedMotion ? 0 : pointerRef.current.x * pScale;
      const py = reducedMotion ? 0 : -pointerRef.current.y * pScale + scrollRef.current * 1.3;
      groupRef.current.position.x += (px - groupRef.current.position.x) * 0.04;
      groupRef.current.position.y += (py - groupRef.current.position.y) * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <points geometry={nodeGeo} material={nodeMat} />
    </group>
  );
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
    if (tier === "low") return { distant: 520, medium: 160, foreground: 48, fast: 220 };
    if (tier === "mobile") return { distant: 720, medium: 220, foreground: 64, fast: 320 };
    if (tier === "tablet") return { distant: 1250, medium: 360, foreground: 100, fast: 600 };
    if (tier === "laptop") return { distant: 1950, medium: 520, foreground: 145, fast: 900 };
    return { distant: 2700, medium: 700, foreground: 195, fast: 1180 };
  }, [tier]);

  const distantConfig = useMemo(
    () => ({
      count: counts.distant,
      seedOffset: 104729,
      spreadX: 148,
      spreadY: 112,
      zMin: -66,
      zMax: -26,
      sizeMin: 1.25,
      sizeMax: 2.35,
      alphaMin: 0.34,
      alphaMax: 0.72,
      twinkleMin: 0.35,
      twinkleMax: 0.9,
      baseDrift: { x: 0.032, y: 0.012 },
      driftVariance: 0.028,
      diamondRatio: 0.0,
      darkPalette: DARK_DISTANT_PALETTE,
      lightPalette: LIGHT_JEWEL_PALETTE,
    }),
    [counts.distant],
  );

  const mediumConfig = useMemo(
    () => ({
      count: counts.medium,
      seedOffset: 224737,
      spreadX: 98,
      spreadY: 76,
      zMin: -26,
      zMax: -7,
      sizeMin: 1.55,
      sizeMax: 3.1,
      alphaMin: 0.52,
      alphaMax: 0.9,
      twinkleMin: 0.55,
      twinkleMax: 1.35,
      baseDrift: { x: -0.048, y: 0.02 },
      driftVariance: 0.055,
      diamondRatio: 0.18,
      darkPalette: DARK_JEWEL_PALETTE,
      lightPalette: LIGHT_JEWEL_PALETTE,
    }),
    [counts.medium],
  );

  const foregroundConfig = useMemo(
    () => ({
      count: counts.foreground,
      seedOffset: 350377,
      spreadX: 44,
      spreadY: 34,
      zMin: -7,
      zMax: 4.0,
      sizeMin: 1.75,
      sizeMax: 3.4,
      alphaMin: 0.64,
      alphaMax: 0.96,
      twinkleMin: 0.7,
      twinkleMax: 1.65,
      baseDrift: { x: 0.072, y: -0.032 },
      driftVariance: 0.085,
      diamondRatio: 0.34,
      darkPalette: DARK_JEWEL_PALETTE,
      lightPalette: LIGHT_JEWEL_PALETTE,
    }),
    [counts.foreground],
  );

  const parallaxScale =
    tier === "mobile" || tier === "low" ? 0.16 : tier === "tablet" ? 0.55 : 1.0;

  return (
    <group>
      {/* Layer 1: Distant miniature jewel & cosmic stars */}
      <StarLayer
        config={distantConfig}
        parallaxFactor={0.22 * parallaxScale}
        haloWeight={0.08}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        darkOpacity={0.82}
        lightOpacity={0.58}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 2: Medium-distance jewel stars + diamond accents */}
      <StarLayer
        config={mediumConfig}
        parallaxFactor={0.56 * parallaxScale}
        haloWeight={0.2}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        darkOpacity={0.88}
        lightOpacity={0.8}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 3: Foreground crisp jewel stars + 4-point diamond stars */}
      <StarLayer
        config={foregroundConfig}
        parallaxFactor={1.08 * parallaxScale}
        haloWeight={0.34}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        darkOpacity={0.92}
        lightOpacity={0.88}
        isDark={isDark}
        reducedMotion={reducedMotion}
        dpr={dpr}
      />
      {/* Layer 4: Fast-moving jewel stars with smooth directional glowing trails */}
      <FastTrailedStarLayer
        count={counts.fast}
        parallaxFactor={0.82 * parallaxScale}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        isDark={isDark}
        reducedMotion={reducedMotion}
      />
      {/* Layer 5: Subtle colorful constellation connections */}
      <JewelConstellations
        tier={tier}
        isDark={isDark}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
      />
    </group>
  );
}
