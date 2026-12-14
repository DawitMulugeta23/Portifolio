import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const AXUM_SKY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AXUM_SKY_FRAGMENT = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uIsDark;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // Warm obsidian-bronze sky in dark mode, sunlit parchment-limestone in light mode
    vec3 bottom = uIsDark > 0.5 ? vec3(0.06, 0.04, 0.025) : vec3(0.92, 0.88, 0.80);
    vec3 mid = uIsDark > 0.5 ? vec3(0.045, 0.032, 0.035) : vec3(0.88, 0.85, 0.78);
    vec3 top = uIsDark > 0.5 ? vec3(0.016, 0.018, 0.03) : vec3(0.84, 0.86, 0.90);

    vec3 color = mix(bottom, mid, smoothstep(0.0, 0.5, uv.y));
    color = mix(color, top, smoothstep(0.45, 1.0, uv.y));

    // Warm golden solar glow off-center upper-right
    vec2 sunCenter = vec2(0.76, 0.74 - uScroll * 0.08);
    float sunDist = length((uv - sunCenter) * vec2(1.0, 1.45));
    float sunGlow = exp(-sunDist * 3.1);
    vec3 goldTint = uIsDark > 0.5 ? vec3(0.68, 0.42, 0.14) : vec3(0.95, 0.74, 0.36);
    color += goldTint * sunGlow * (uIsDark > 0.5 ? 0.24 : 0.22);

    // Subtle Ethiopian Aksumite stepped geometric lattice in the far horizon
    vec2 p = (uv - vec2(0.5, 0.38)) * vec2(24.0, 14.0);
    vec2 cell = abs(fract(p) - 0.5);
    float steppedCross = min(
      smoothstep(0.025, 0.0, abs(cell.x - 0.38)) * step(0.18, cell.y),
      1.0
    ) + smoothstep(0.025, 0.0, abs(cell.y - 0.38)) * step(0.18, cell.x);
    float diamond = smoothstep(0.022, 0.0, abs((cell.x + cell.y) - 0.42));
    float pattern = clamp(steppedCross * 0.45 + diamond * 0.55, 0.0, 1.0);
    float horizonMask = smoothstep(0.06, 0.32, uv.y) * (1.0 - smoothstep(0.42, 0.75, uv.y));
    float sideMask = smoothstep(0.18, 0.45, abs(uv.x - 0.5));
    color += goldTint * pattern * horizonMask * sideMask * (uIsDark > 0.5 ? 0.075 : 0.085);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const SUNBEAM_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUNBEAM_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float across = max(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265), 0.0001);
    float along = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
    float shimmer = 0.88 + 0.12 * sin(uTime * 0.35 + vUv.x * 5.0);
    float alpha = pow(across, 2.2) * along * shimmer * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const DUST_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aAlpha;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * aSpeed * 0.45 + aPhase) * 0.85;
    pos.y = mod(pos.y + uTime * aSpeed * 0.16 + 18.0, 36.0) - 18.0;
    pos.z += cos(uTime * aSpeed * 0.35 + aPhase * 1.4) * 0.6;

    vAlpha = aAlpha * (0.72 + 0.28 * sin(uTime * aSpeed + aPhase));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (22.0 / max(-mvPos.z, 2.0)), 1.4, 9.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uGlobalOpacity;
  varying float vAlpha;

  void main() {
    vec2 c = (gl_PointCoord - 0.5) * 2.0;
    float d2 = dot(c, c);
    if (d2 > 1.0) discard;
    float glow = exp(-d2 * 4.5);
    gl_FragColor = vec4(uColor, clamp(glow * vAlpha * uGlobalOpacity, 0.0, 1.0));
  }
`;

// Builds an authentic Aksumite monolithic stele with rounded crescent apex,
// stepped offering plinth, horizontal Aksumite timber-beam bands, and recessed false-door/windows.
function AxumStele({
  position,
  rotation = [0, 0, 0],
  height = 14,
  baseWidth = 1.65,
  depth = 0.72,
  tiers = 6,
  stoneMaterial,
  reliefMaterial,
  outlineMaterial,
}) {
  const shaftGeometries = useMemo(() => {
    const topWidth = baseWidth * 0.66;
    const topDepth = depth * 0.68;

    // Tapered monolithic shaft using 8-vertex BufferGeometry or Extrude/Cylinder?
    // Using tapered box via vertex displacement keeps clean sharp Aksumite edges
    const shaft = new THREE.BoxGeometry(1, height, 1, 1, 1, 1);
    const pos = shaft.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const yNorm = (pos.getY(i) + height * 0.5) / height;
      const w = THREE.MathUtils.lerp(baseWidth, topWidth, yNorm);
      const d = THREE.MathUtils.lerp(depth, topDepth, yNorm);
      pos.setX(i, pos.getX(i) * w);
      pos.setZ(i, pos.getZ(i) * d);
    }
    shaft.computeVertexNormals();

    // Characteristic Aksumite rounded semicircular apex
    const apexShape = new THREE.Shape();
    const rx = topWidth * 0.5;
    apexShape.moveTo(-rx, 0);
    apexShape.absarc(0, 0, rx, Math.PI, 0, true);
    apexShape.lineTo(-rx, 0);

    const apex = new THREE.ExtrudeGeometry(apexShape, {
      depth: topDepth,
      bevelEnabled: false,
      curveSegments: 20,
    });
    apex.translate(0, 0, -topDepth * 0.5);

    const shaftEdges = new THREE.EdgesGeometry(shaft, 22);
    const apexEdges = new THREE.EdgesGeometry(apex, 24);

    // Stepped Aksumite pedestal base
    const plinthA = new THREE.BoxGeometry(baseWidth * 1.65, 0.45, depth * 2.1);
    const plinthB = new THREE.BoxGeometry(baseWidth * 2.15, 0.35, depth * 2.65);

    // Horizontal story beams + recessed window bays
    const storyData = [];
    for (let t = 0; t < tiers; t += 1) {
      const frac = 0.14 + (t / tiers) * 0.72;
      const y = -height * 0.5 + frac * height;
      const wAtY = THREE.MathUtils.lerp(baseWidth, topWidth, frac);
      const dAtY = THREE.MathUtils.lerp(depth, topDepth, frac);
      storyData.push({ y, wAtY, dAtY, isPortal: t === 0 });
    }

    return {
      shaft,
      apex,
      shaftEdges,
      apexEdges,
      plinthA,
      plinthB,
      storyData,
      topWidth,
      topDepth,
    };
  }, [baseWidth, depth, height, tiers]);

  useEffect(() => {
    return () => {
      shaftGeometries.shaft.dispose();
      shaftGeometries.apex.dispose();
      shaftGeometries.shaftEdges.dispose();
      shaftGeometries.apexEdges.dispose();
      shaftGeometries.plinthA.dispose();
      shaftGeometries.plinthB.dispose();
    };
  }, [shaftGeometries]);

  return (
    <group position={position} rotation={rotation}>
      {/* Monolithic Shaft */}
      <mesh geometry={shaftGeometries.shaft} material={stoneMaterial} />
      <lineSegments geometry={shaftGeometries.shaftEdges} material={outlineMaterial} />

      {/* Rounded Aksumite Apex */}
      <mesh
        position={[0, height * 0.5, 0]}
        geometry={shaftGeometries.apex}
        material={stoneMaterial}
      />
      <lineSegments
        position={[0, height * 0.5, 0]}
        geometry={shaftGeometries.apexEdges}
        material={outlineMaterial}
      />

      {/* Solar/Crescent Emblem Relief near Apex */}
      <mesh
        position={[0, height * 0.5 + shaftGeometries.topWidth * 0.16, shaftGeometries.topDepth * 0.52]}
        material={reliefMaterial}
      >
        <ringGeometry args={[shaftGeometries.topWidth * 0.1, shaftGeometries.topWidth * 0.17, 24]} />
      </mesh>

      {/* Stepped Plinth Base */}
      <mesh
        position={[0, -height * 0.5 - 0.22, 0]}
        geometry={shaftGeometries.plinthA}
        material={stoneMaterial}
      />
      <mesh
        position={[0, -height * 0.5 - 0.58, 0]}
        geometry={shaftGeometries.plinthB}
        material={stoneMaterial}
      />

      {/* Aksumite False-Timber Stringcourses & Recessed Windows */}
      {shaftGeometries.storyData.map((story, idx) => (
        <group key={idx} position={[0, story.y, 0]}>
          {/* Horizontal projecting band with Aksumite corner beam-ends */}
          <mesh material={stoneMaterial}>
            <boxGeometry args={[story.wAtY * 1.07, 0.14, story.dAtY * 1.12]} />
          </mesh>
          <mesh
            position={[0, story.isPortal ? 0.45 : 0.42, story.dAtY * 0.51]}
            material={reliefMaterial}
          >
            <planeGeometry
              args={[
                story.wAtY * (story.isPortal ? 0.54 : 0.44),
                story.isPortal ? 0.95 : 0.48,
              ]}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function AxumScene({
  tier,
  isDark,
  reducedMotion,
  pointerRef,
  scrollRef,
  dpr,
}) {
  const worldRef = useRef(null);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uIsDark: { value: isDark ? 1.0 : 0.0 },
        },
        vertexShader: AXUM_SKY_VERTEX,
        fragmentShader: AXUM_SKY_FRAGMENT,
        depthWrite: false,
      }),
    [],
  );

  const beamMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: isDark ? 0.11 : 0.09 },
          uColor: { value: new THREE.Color("#f59e0b") },
        },
        vertexShader: SUNBEAM_VERTEX,
        fragmentShader: SUNBEAM_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [],
  );

  const stoneMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isDark ? "#241d17" : "#a89882",
        roughness: 0.88,
        metalness: 0.12,
      }),
    [],
  );

  const reliefMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isDark ? "#d97706" : "#92400e",
        transparent: true,
        opacity: isDark ? 0.24 : 0.28,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const outlineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: isDark ? "#f59e0b" : "#b45309",
        transparent: true,
        opacity: isDark ? 0.28 : 0.3,
      }),
    [],
  );

  const dustCount =
    tier === "low" ? 80 : tier === "mobile" ? 130 : tier === "tablet" ? 240 : 420;

  const dustGeometry = useMemo(() => {
    const positions = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const phases = new Float32Array(dustCount);
    const speeds = new Float32Array(dustCount);
    const alphas = new Float32Array(dustCount);

    let s = 13379;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < dustCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 48;
      positions[i * 3 + 1] = (rand() - 0.5) * 34;
      positions[i * 3 + 2] = -34 + rand() * 32;
      sizes[i] = 1.6 + Math.pow(rand(), 1.8) * 3.2;
      phases[i] = rand() * Math.PI * 2;
      speeds[i] = 0.4 + rand() * 0.9;
      alphas[i] = 0.18 + rand() * 0.42;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    return geo;
  }, [dustCount]);

  const dustMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
          uColor: { value: new THREE.Color(isDark ? "#fbbf24" : "#b45309") },
          uGlobalOpacity: { value: isDark ? 0.72 : 0.45 },
        },
        vertexShader: DUST_VERTEX,
        fragmentShader: DUST_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [],
  );

  useEffect(() => {
    skyMaterial.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    beamMaterial.uniforms.uOpacity.value = isDark ? 0.11 : 0.08;
    beamMaterial.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    beamMaterial.needsUpdate = true;

    stoneMaterial.color.set(isDark ? "#241d17" : "#a89882");
    reliefMaterial.color.set(isDark ? "#d97706" : "#92400e");
    reliefMaterial.opacity = isDark ? 0.24 : 0.28;
    outlineMaterial.color.set(isDark ? "#f59e0b" : "#b45309");
    outlineMaterial.opacity = isDark ? 0.26 : 0.28;

    dustMaterial.uniforms.uPixelRatio.value = dpr;
    dustMaterial.uniforms.uColor.value.set(isDark ? "#fbbf24" : "#b45309");
    dustMaterial.uniforms.uGlobalOpacity.value = isDark ? 0.72 : 0.45;
    dustMaterial.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    dustMaterial.needsUpdate = true;
  }, [
    isDark,
    dpr,
    skyMaterial,
    beamMaterial,
    stoneMaterial,
    reliefMaterial,
    outlineMaterial,
    dustMaterial,
  ]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      beamMaterial.dispose();
      stoneMaterial.dispose();
      reliefMaterial.dispose();
      outlineMaterial.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
    };
  }, [
    skyMaterial,
    beamMaterial,
    stoneMaterial,
    reliefMaterial,
    outlineMaterial,
    dustGeometry,
    dustMaterial,
  ]);

  useFrame((state) => {
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      skyMaterial.uniforms.uTime.value = t;
      skyMaterial.uniforms.uScroll.value = scrollRef.current;
      beamMaterial.uniforms.uTime.value = t;
      dustMaterial.uniforms.uTime.value = t;
      outlineMaterial.opacity = (isDark ? 0.24 : 0.26) + Math.sin(t * 0.7) * 0.06;

      if (worldRef.current) {
        const pScale = tier === "mobile" || tier === "low" ? 0.15 : 1.0;
        const targetX = -pointerRef.current.x * 0.65 * pScale;
        const targetY = pointerRef.current.y * 0.35 * pScale + scrollRef.current * 1.4;
        worldRef.current.position.x += (targetX - worldRef.current.position.x) * 0.04;
        worldRef.current.position.y += (targetY - worldRef.current.position.y) * 0.04;
      }
    }
  });

  const fogColor = isDark ? "#0a0705" : "#efe8dc";

  return (
    <group>
      <fog attach="fog" args={[fogColor, 14, 62]} />

      {/* Warm Aksumite lighting */}
      <ambientLight intensity={isDark ? 0.45 : 1.1} color="#fef3c7" />
      <directionalLight
        position={[16, 18, 8]}
        intensity={isDark ? 1.8 : 1.6}
        color="#fbbf24"
      />
      <directionalLight
        position={[-14, 6, -6]}
        intensity={isDark ? 0.55 : 0.65}
        color="#d97706"
      />

      {/* Distant sky & geometric Aksumite frieze */}
      <mesh position={[0, 0, -55]} material={skyMaterial}>
        <planeGeometry args={[220, 150]} />
      </mesh>

      <group ref={worldRef}>
        {/* Primary monumental Axum stele on right flank */}
        <AxumStele
          position={[11.2, -1.8, -19]}
          rotation={[0, -0.34, 0]}
          height={18.5}
          baseWidth={1.95}
          depth={0.82}
          tiers={7}
          stoneMaterial={stoneMaterial}
          reliefMaterial={reliefMaterial}
          outlineMaterial={outlineMaterial}
        />

        {/* Secondary distant stele on left flank */}
        <AxumStele
          position={[-12.6, -2.5, -24]}
          rotation={[0, 0.38, 0.025]}
          height={15}
          baseWidth={1.6}
          depth={0.7}
          tiers={6}
          stoneMaterial={stoneMaterial}
          reliefMaterial={reliefMaterial}
          outlineMaterial={outlineMaterial}
        />

        {/* Third historical monolith deeper in the valley */}
        {tier !== "mobile" && tier !== "low" && (
          <AxumStele
            position={[4.8, -3.4, -36]}
            rotation={[0, -0.18, -0.02]}
            height={12.5}
            baseWidth={1.35}
            depth={0.6}
            tiers={5}
            stoneMaterial={stoneMaterial}
            reliefMaterial={reliefMaterial}
            outlineMaterial={outlineMaterial}
          />
        )}

        {/* Stone terrace horizon */}
        <mesh position={[0, -11.5, -26]} rotation={[-Math.PI / 2, 0, 0]} material={stoneMaterial}>
          <planeGeometry args={[120, 70]} />
        </mesh>

        {/* Warm golden sunbeam shafts */}
        <mesh position={[12, 5, -22]} rotation={[0, 0, 0.42]} material={beamMaterial}>
          <planeGeometry args={[7.5, 36]} />
        </mesh>
        {tier !== "mobile" && tier !== "low" && (
          <mesh position={[-8, 4, -27]} rotation={[0, 0, 0.36]} material={beamMaterial}>
            <planeGeometry args={[6.0, 34]} />
          </mesh>
        )}

        {/* Floating golden dust motes */}
        <points geometry={dustGeometry} material={dustMaterial} frustumCulled={false} />
      </group>
    </group>
  );
}
