import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const LALIBELA_SKY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LALIBELA_SKY_FRAGMENT = `
  uniform float uTime;
  uniform float uScroll;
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

  void main() {
    vec2 uv = vUv;

    // Deep volcanic-tuff dusk & warm sandstone tones
    vec3 bottom = uIsDark > 0.5 ? vec3(0.065, 0.032, 0.025) : vec3(0.92, 0.86, 0.81);
    vec3 top = uIsDark > 0.5 ? vec3(0.018, 0.018, 0.028) : vec3(0.86, 0.87, 0.91);
    vec3 color = mix(bottom, top, smoothstep(0.05, 0.92, uv.y));

    // Subtle horizontal volcanic rock-strata texture in the lower half
    float strata = noise(vec2(uv.x * 6.0, uv.y * 28.0 - uScroll * 2.0));
    float rockMask = 1.0 - smoothstep(0.25, 0.72, uv.y);
    vec3 tuffTint = uIsDark > 0.5 ? vec3(0.16, 0.075, 0.055) : vec3(0.76, 0.62, 0.54);
    color += tuffTint * strata * rockMask * (uIsDark > 0.5 ? 0.25 : 0.14);

    // Warm morning radiance descending from upper-left into the sunken courtyard
    vec2 lightPos = vec2(0.24, 0.84 - uScroll * 0.06);
    float glow = exp(-length((uv - lightPos) * vec2(1.1, 1.5)) * 2.8);
    vec3 amber = uIsDark > 0.5 ? vec3(0.72, 0.44, 0.16) : vec3(0.96, 0.78, 0.45);
    color += amber * glow * (uIsDark > 0.5 ? 0.22 : 0.2);

    // Faint architectural line-art grid on side cliffs
    vec2 gridUv = uv * vec2(20.0, 14.0);
    vec2 cell = abs(fract(gridUv) - 0.5);
    float crossLine = smoothstep(0.018, 0.0, min(abs(cell.x), abs(cell.y)));
    float sideFade = smoothstep(0.18, 0.46, abs(uv.x - 0.5));
    color += amber * crossLine * sideFade * 0.045;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const RAY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAY_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float across = max(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265), 0.0001);
    float along = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
    float breath = 0.86 + 0.14 * sin(uTime * 0.4 + vUv.x * 4.0);
    gl_FragColor = vec4(uColor, pow(across, 2.0) * along * breath * uOpacity);
  }
`;

const MOTES_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aAlpha;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * aSpeed * 0.4 + aPhase) * 0.7;
    pos.y = mod(pos.y + uTime * aSpeed * 0.2 + 16.0, 32.0) - 16.0;
    pos.z += cos(uTime * aSpeed * 0.3 + aPhase * 1.3) * 0.5;

    vAlpha = aAlpha * (0.72 + 0.28 * sin(uTime * aSpeed + aPhase));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (22.0 / max(-mvPos.z, 2.0)), 1.4, 8.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MOTES_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uGlobalOpacity;
  varying float vAlpha;

  void main() {
    vec2 c = (gl_PointCoord - 0.5) * 2.0;
    float d2 = dot(c, c);
    if (d2 > 1.0) discard;
    float glow = exp(-d2 * 4.8);
    gl_FragColor = vec4(uColor, clamp(glow * vAlpha * uGlobalOpacity, 0.0, 1.0));
  }
`;

function createCrossExtrude(armLength, armWidth, height) {
  const halfL = armLength * 0.5;
  const halfW = armWidth * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, halfL);
  shape.lineTo(halfW, halfL);
  shape.lineTo(halfW, halfW);
  shape.lineTo(halfL, halfW);
  shape.lineTo(halfL, -halfW);
  shape.lineTo(halfW, -halfW);
  shape.lineTo(halfW, -halfL);
  shape.lineTo(-halfW, -halfL);
  shape.lineTo(-halfW, -halfW);
  shape.lineTo(-halfL, -halfW);
  shape.lineTo(-halfL, halfW);
  shape.lineTo(-halfW, halfW);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function RockHewnMonolith({
  position,
  rotation,
  stoneMaterial,
  lineArtMaterial,
  windowGlowMaterial,
}) {
  const parts = useMemo(() => {
    // Three stepped cruciform plinths + main cruciform church mass + nested roof crosses
    const step1 = createCrossExtrude(9.2, 4.4, 0.45);
    const step2 = createCrossExtrude(8.3, 3.9, 0.45);
    const step3 = createCrossExtrude(7.4, 3.4, 0.45);
    const body = createCrossExtrude(6.5, 2.95, 5.2);
    const roofRim = createCrossExtrude(6.7, 3.08, 0.28);
    const roofCrossOuter = createCrossExtrude(5.9, 2.35, 0.24);
    const roofCrossMid = createCrossExtrude(5.1, 1.65, 0.2);
    const roofCrossInner = createCrossExtrude(4.3, 0.95, 0.16);

    const bodyEdges = new THREE.EdgesGeometry(body, 20);
    const step1Edges = new THREE.EdgesGeometry(step1, 20);
    const roofEdges = new THREE.EdgesGeometry(roofCrossOuter, 20);
    const innerEdges = new THREE.EdgesGeometry(roofCrossInner, 20);

    return {
      step1,
      step2,
      step3,
      body,
      roofRim,
      roofCrossOuter,
      roofCrossMid,
      roofCrossInner,
      bodyEdges,
      step1Edges,
      roofEdges,
      innerEdges,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(parts).forEach((geo) => geo.dispose());
    };
  }, [parts]);

  // Cruciform window panels on visible arm facades
  const windowOffsets = [
    { pos: [0, 4.2, 3.28], rot: [0, 0, 0] },
    { pos: [-3.28, 4.2, 0], rot: [0, -Math.PI / 2, 0] },
    { pos: [1.5, 4.2, 1.5], rot: [0, 0, 0] },
    { pos: [-1.5, 4.2, 1.5], rot: [0, -Math.PI / 2, 0] },
  ];

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, 0]} geometry={parts.step1} material={stoneMaterial} />
      <lineSegments position={[0, 0, 0]} geometry={parts.step1Edges} material={lineArtMaterial} />
      <mesh position={[0, 0.45, 0]} geometry={parts.step2} material={stoneMaterial} />
      <mesh position={[0, 0.9, 0]} geometry={parts.step3} material={stoneMaterial} />

      {/* Main monolithic cruciform facade */}
      <mesh position={[0, 1.35, 0]} geometry={parts.body} material={stoneMaterial} />
      <lineSegments position={[0, 1.35, 0]} geometry={parts.bodyEdges} material={lineArtMaterial} />

      {/* Roof cornice and three concentric nested Greek crosses */}
      <mesh position={[0, 6.55, 0]} geometry={parts.roofRim} material={stoneMaterial} />
      <mesh position={[0, 6.83, 0]} geometry={parts.roofCrossOuter} material={stoneMaterial} />
      <lineSegments position={[0, 6.83, 0]} geometry={parts.roofEdges} material={lineArtMaterial} />
      <mesh position={[0, 6.95, 0]} geometry={parts.roofCrossMid} material={stoneMaterial} />
      <mesh position={[0, 7.08, 0]} geometry={parts.roofCrossInner} material={stoneMaterial} />
      <lineSegments position={[0, 7.08, 0]} geometry={parts.innerEdges} material={lineArtMaterial} />

      {/* Warm subtle candlelit Aksumite/ogival window cutouts */}
      {windowOffsets.map((w, idx) => (
        <group key={idx} position={w.pos} rotation={w.rot}>
          <mesh material={windowGlowMaterial}>
            <planeGeometry args={[0.42, 0.82]} />
          </mesh>
          <mesh position={[0, 0.14, 0.01]} material={windowGlowMaterial}>
            <planeGeometry args={[0.72, 0.2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function LalibelaScene({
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
        vertexShader: LALIBELA_SKY_VERTEX,
        fragmentShader: LALIBELA_SKY_FRAGMENT,
        depthWrite: false,
      }),
    [],
  );

  const rayMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: isDark ? 0.1 : 0.075 },
          uColor: { value: new THREE.Color("#fbbf24") },
        },
        vertexShader: RAY_VERTEX,
        fragmentShader: RAY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [],
  );

  const stoneMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isDark ? "#331a15" : "#9c7464",
        roughness: 0.92,
        metalness: 0.08,
      }),
    [],
  );

  const cliffMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isDark ? "#20110e" : "#8b6758",
        roughness: 0.95,
        metalness: 0.04,
      }),
    [],
  );

  const lineArtMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: isDark ? "#f59e0b" : "#92400e",
        transparent: true,
        opacity: isDark ? 0.3 : 0.34,
      }),
    [],
  );

  const windowGlowMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isDark ? "#fbbf24" : "#b45309",
        transparent: true,
        opacity: isDark ? 0.38 : 0.32,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const motesCount =
    tier === "low" ? 70 : tier === "mobile" ? 120 : tier === "tablet" ? 220 : 380;

  const motesGeometry = useMemo(() => {
    const positions = new Float32Array(motesCount * 3);
    const sizes = new Float32Array(motesCount);
    const phases = new Float32Array(motesCount);
    const speeds = new Float32Array(motesCount);
    const alphas = new Float32Array(motesCount);

    let s = 48271;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < motesCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 44;
      positions[i * 3 + 1] = (rand() - 0.5) * 30;
      positions[i * 3 + 2] = -32 + rand() * 30;
      sizes[i] = 1.5 + Math.pow(rand(), 1.8) * 3.0;
      phases[i] = rand() * Math.PI * 2;
      speeds[i] = 0.35 + rand() * 0.8;
      alphas[i] = 0.16 + rand() * 0.38;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    return geo;
  }, [motesCount]);

  const motesMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
          uColor: { value: new THREE.Color(isDark ? "#fcd34d" : "#92400e") },
          uGlobalOpacity: { value: isDark ? 0.68 : 0.42 },
        },
        vertexShader: MOTES_VERTEX,
        fragmentShader: MOTES_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [],
  );

  useEffect(() => {
    skyMaterial.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    rayMaterial.uniforms.uOpacity.value = isDark ? 0.1 : 0.075;
    rayMaterial.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    rayMaterial.needsUpdate = true;

    stoneMaterial.color.set(isDark ? "#331a15" : "#9c7464");
    cliffMaterial.color.set(isDark ? "#20110e" : "#8b6758");
    lineArtMaterial.color.set(isDark ? "#f59e0b" : "#92400e");
    lineArtMaterial.opacity = isDark ? 0.3 : 0.34;
    windowGlowMaterial.color.set(isDark ? "#fbbf24" : "#b45309");

    motesMaterial.uniforms.uPixelRatio.value = dpr;
    motesMaterial.uniforms.uColor.value.set(isDark ? "#fcd34d" : "#92400e");
    motesMaterial.uniforms.uGlobalOpacity.value = isDark ? 0.68 : 0.42;
    motesMaterial.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    motesMaterial.needsUpdate = true;
  }, [
    isDark,
    dpr,
    skyMaterial,
    rayMaterial,
    stoneMaterial,
    cliffMaterial,
    lineArtMaterial,
    windowGlowMaterial,
    motesMaterial,
  ]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      rayMaterial.dispose();
      stoneMaterial.dispose();
      cliffMaterial.dispose();
      lineArtMaterial.dispose();
      windowGlowMaterial.dispose();
      motesGeometry.dispose();
      motesMaterial.dispose();
    };
  }, [
    skyMaterial,
    rayMaterial,
    stoneMaterial,
    cliffMaterial,
    lineArtMaterial,
    windowGlowMaterial,
    motesGeometry,
    motesMaterial,
  ]);

  useFrame((state) => {
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      skyMaterial.uniforms.uTime.value = t;
      skyMaterial.uniforms.uScroll.value = scrollRef.current;
      rayMaterial.uniforms.uTime.value = t;
      motesMaterial.uniforms.uTime.value = t;
      lineArtMaterial.opacity = (isDark ? 0.27 : 0.31) + Math.sin(t * 0.6) * 0.05;

      if (worldRef.current) {
        const pScale = tier === "mobile" || tier === "low" ? 0.15 : 1.0;
        const targetX = -pointerRef.current.x * 0.6 * pScale;
        const targetY = pointerRef.current.y * 0.35 * pScale + scrollRef.current * 1.3;
        worldRef.current.position.x += (targetX - worldRef.current.position.x) * 0.04;
        worldRef.current.position.y += (targetY - worldRef.current.position.y) * 0.04;
      }
    }
  });

  const fogColor = isDark ? "#0d0605" : "#efe7df";

  return (
    <group>
      <fog attach="fog" args={[fogColor, 14, 58]} />

      <ambientLight intensity={isDark ? 0.45 : 1.1} color="#fde68a" />
      <directionalLight position={[-12, 20, 8]} intensity={isDark ? 1.85 : 1.5} color="#fbbf24" />
      <directionalLight position={[14, 6, -10]} intensity={isDark ? 0.65 : 0.7} color="#d97706" />

      {/* Volcanic tuff & sunken light sky */}
      <mesh position={[0, 0, -54]} material={skyMaterial}>
        <planeGeometry args={[220, 150]} />
      </mesh>

      <group ref={worldRef}>
        {/* Cruciform rock-hewn monolith nestled into the right-hand sunken courtyard */}
        <RockHewnMonolith
          position={[9.8, -5.8, -19]}
          rotation={[0.24, -0.56, 0]}
          stoneMaterial={stoneMaterial}
          lineArtMaterial={lineArtMaterial}
          windowGlowMaterial={windowGlowMaterial}
        />

        {/* Sunken courtyard trench floor */}
        <mesh position={[0, -7.2, -22]} rotation={[-Math.PI / 2, 0, 0]} material={cliffMaterial}>
          <planeGeometry args={[120, 75]} />
        </mesh>

        {/* Left & back carved volcanic rock cliff ledges */}
        <mesh position={[-16, -2.2, -26]} material={cliffMaterial}>
          <boxGeometry args={[10, 14, 18]} />
        </mesh>
        <mesh position={[-12, -4.4, -22]} material={cliffMaterial}>
          <boxGeometry args={[7, 8, 16]} />
        </mesh>
        <mesh position={[19, -1.5, -28]} material={cliffMaterial}>
          <boxGeometry args={[10, 16, 20]} />
        </mesh>

        {/* Golden light rays descending into the sunken courtyard */}
        <mesh position={[-5, 5, -21]} rotation={[0, 0, -0.38]} material={rayMaterial}>
          <planeGeometry args={[7.5, 36]} />
        </mesh>
        {tier !== "mobile" && tier !== "low" && (
          <mesh position={[7, 6, -24]} rotation={[0, 0, -0.32]} material={rayMaterial}>
            <planeGeometry args={[6.2, 34]} />
          </mesh>
        )}

        {/* Floating golden courtyard dust motes */}
        <points geometry={motesGeometry} material={motesMaterial} frustumCulled={false} />
      </group>
    </group>
  );
}
