import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SCREEN_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Mode 0: Radar / Threat Detection screen
// Mode 1: SIEM Event Timeline & Packet Waveform screen
// Mode 2: Network Telemetry Matrix screen
const SCREEN_FRAGMENT = `
  uniform float uTime;
  uniform float uMode;
  uniform float uOpacity;
  uniform float uIsDark;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 uv = vUv;
    vec3 bg = uIsDark > 0.5 ? vec3(0.018, 0.035, 0.075) : vec3(0.86, 0.90, 0.96);
    vec3 cyan = uIsDark > 0.5 ? vec3(0.13, 0.83, 0.93) : vec3(0.02, 0.45, 0.72);
    vec3 blue = uIsDark > 0.5 ? vec3(0.23, 0.51, 0.96) : vec3(0.15, 0.35, 0.82);
    vec3 alertRed = vec3(0.94, 0.27, 0.27);

    vec3 col = bg;

    // Subtle UI grid lines inside screen
    vec2 g = abs(fract(uv * vec2(12.0, 8.0)) - 0.5);
    float grid = smoothstep(0.03, 0.0, min(g.x, g.y));
    col += blue * grid * 0.14;

    if (uMode < 0.5) {
      // Radar rings + sweeping beam + subtle red threat ping
      vec2 c = (uv - 0.5) * vec2(1.4, 1.0);
      float r = length(c);
      float rings = smoothstep(0.012, 0.0, abs(fract(r * 4.5) - 0.5) * 0.25);
      float axis = smoothstep(0.008, 0.0, min(abs(c.x), abs(c.y))) * step(r, 0.46);
      float angle = atan(c.y, c.x + 0.0001);
      float sweepAngle = mod(-uTime * 0.95, 6.2831853) - 3.1415926;
      float diff = mod(angle - sweepAngle + 6.2831853, 6.2831853);
      float sweep = exp(-diff * 2.6) * step(r, 0.45);

      col += cyan * (rings * 0.32 + axis * 0.2 + sweep * 0.55);

      // Two subtle simulated threat pings
      float p1 = exp(-length(c - vec2(0.18, 0.12)) * 28.0) * (0.45 + 0.55 * sin(uTime * 3.2));
      float p2 = exp(-length(c - vec2(-0.22, -0.14)) * 30.0) * (0.4 + 0.6 * cos(uTime * 2.5));
      col += alertRed * (p1 + p2) * 0.95;
    } else if (uMode < 1.5) {
      // SIEM log stream rows + telemetry waveform
      float rowId = floor(uv.y * 14.0 + uTime * 1.4);
      float rowLine = smoothstep(0.32, 0.0, abs(fract(uv.y * 14.0 + uTime * 1.4) - 0.5));
      float barLen = 0.25 + 0.65 * hash(vec2(rowId, 3.1));
      float rowMask = step(0.08, uv.x) * step(uv.x, barLen) * step(0.38, uv.y);
      float isAlertRow = step(0.84, hash(vec2(rowId, 9.7)));

      col += mix(cyan, alertRed, isAlertRow) * rowLine * rowMask * 0.45;

      // Live anomaly waveform in bottom band
      float waveY = 0.2 + 0.09 * sin(uv.x * 26.0 + uTime * 2.4) * cos(uv.x * 11.0 - uTime * 1.3);
      float wave = smoothstep(0.022, 0.0, abs(uv.y - waveY)) * step(uv.y, 0.36);
      col += cyan * wave * 0.7;
    } else {
      // Network traffic blocks + scanning pulse
      vec2 cellId = floor(uv * vec2(18.0, 10.0));
      float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + hash(cellId) * 6.28);
      vec2 cellUv = fract(uv * vec2(18.0, 10.0)) - 0.5;
      float dotMask = smoothstep(0.28, 0.1, length(cellUv));
      float isRed = step(0.93, hash(cellId + floor(uTime * 0.4)));
      col += mix(blue, alertRed, isRed) * dotMask * pulse * 0.52;
    }

    // Screen border frame glow
    float border = max(
      smoothstep(0.022, 0.0, min(uv.x, 1.0 - uv.x)),
      smoothstep(0.032, 0.0, min(uv.y, 1.0 - uv.y))
    );
    col += cyan * border * 0.55;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

const GRID_FLOOR_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GRID_FLOOR_FRAGMENT = `
  uniform float uTime;
  uniform float uIsDark;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);
    float fade = 1.0 - smoothstep(0.25, 0.98, dist);

    vec2 grid = abs(fract(vUv * 42.0) - 0.5);
    float line = smoothstep(0.032, 0.0, min(grid.x, grid.y));

    // Expanding circular radar scan wave across the SOC floor
    float wavePos = fract(uTime * 0.14);
    float scanRing = exp(-abs(dist - wavePos * 1.1) * 18.0);

    vec3 baseCol = uIsDark > 0.5 ? vec3(0.12, 0.42, 0.85) : vec3(0.18, 0.36, 0.72);
    vec3 scanCol = uIsDark > 0.5 ? vec3(0.13, 0.83, 0.93) : vec3(0.02, 0.45, 0.72);

    vec3 col = mix(baseCol, scanCol, scanRing);
    float alpha = (line * 0.22 + scanRing * 0.22) * fade * (uIsDark > 0.5 ? 0.85 : 0.48);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function SocMonitor({ position, rotation, size, mode, opacity, isDark, reducedMotion }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uMode: { value: mode },
          uOpacity: { value: opacity },
          uIsDark: { value: isDark ? 1.0 : 0.0 },
        },
        vertexShader: SCREEN_VERTEX,
        fragmentShader: SCREEN_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [mode],
  );

  useEffect(() => {
    material.uniforms.uOpacity.value = opacity;
    material.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
  }, [opacity, isDark, material]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={position} rotation={rotation} material={material}>
      <planeGeometry args={size} />
    </mesh>
  );
}

function ServerRack({ position, rackMaterial, ledCyanMaterial, ledRedMaterial }) {
  const leds = useMemo(() => [3.2, 2.2, 1.2, 0.2, -0.8, -1.8, -2.8], []);
  return (
    <group position={position}>
      <mesh material={rackMaterial}>
        <boxGeometry args={[2.1, 9.2, 1.6]} />
      </mesh>
      {leds.map((y, idx) => (
        <mesh
          key={y}
          position={[0, y, 0.82]}
          material={idx === 2 ? ledRedMaterial : ledCyanMaterial}
        >
          <planeGeometry args={[1.4, 0.09]} />
        </mesh>
      ))}
    </group>
  );
}

export default function CyberSocScene({
  tier,
  isDark,
  reducedMotion,
  pointerRef,
  scrollRef,
}) {
  const worldRef = useRef(null);
  const packetPointsRef = useRef(null);

  const floorMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIsDark: { value: isDark ? 1.0 : 0.0 },
        },
        vertexShader: GRID_FLOOR_VERTEX,
        fragmentShader: GRID_FLOOR_FRAGMENT,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const rackMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isDark ? "#080d1a" : "#cbd5e1",
        roughness: 0.65,
        metalness: 0.45,
      }),
    [],
  );

  const ledCyanMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isDark ? "#22d3ee" : "#0284c7",
        transparent: true,
        opacity: isDark ? 0.55 : 0.5,
      }),
    [],
  );

  const ledRedMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ef4444",
        transparent: true,
        opacity: 0.72,
      }),
    [],
  );

  // 3D simulated network topology nodes & connections
  const nodeCount = tier === "mobile" || tier === "low" ? 14 : 26;
  const { nodeGeo, edgeGeo, alertNodeGeo, edgePairs, nodes } = useMemo(() => {
    let s = 918273;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const pts = [];
    for (let i = 0; i < nodeCount; i += 1) {
      // Bias slightly toward outer wings to preserve center readability
      const side = i % 2 === 0 ? 1 : -1;
      const x = side * (4.5 + rand() * 14.5);
      const y = -4.5 + rand() * 10.5;
      const z = -26 + rand() * 14;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const linePts = [];
    const pairs = [];
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        if (pts[i].distanceTo(pts[j]) < 10.5) {
          linePts.push(pts[i], pts[j]);
          pairs.push([pts[i], pts[j]]);
        }
      }
    }

    const nGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const eGeo = new THREE.BufferGeometry().setFromPoints(linePts);
    const aGeo = new THREE.BufferGeometry().setFromPoints([
      pts[1] || new THREE.Vector3(8, 2, -16),
      pts[4] || new THREE.Vector3(-9, 1, -18),
    ]);

    return { nodeGeo: nGeo, edgeGeo: eGeo, alertNodeGeo: aGeo, edgePairs: pairs, nodes: pts };
  }, [nodeCount]);

  // Simulated traveling traffic packets along network edges
  const packetCount = Math.min(edgePairs.length, tier === "mobile" || tier === "low" ? 10 : 22);
  const packetPositions = useMemo(() => new Float32Array(packetCount * 3), [packetCount]);
  const packetGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(packetPositions, 3));
    return geo;
  }, [packetPositions]);

  useEffect(() => {
    floorMaterial.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    rackMaterial.color.set(isDark ? "#080d1a" : "#cbd5e1");
    ledCyanMaterial.color.set(isDark ? "#22d3ee" : "#0284c7");
  }, [isDark, floorMaterial, rackMaterial, ledCyanMaterial]);

  useEffect(() => {
    return () => {
      floorMaterial.dispose();
      rackMaterial.dispose();
      ledCyanMaterial.dispose();
      ledRedMaterial.dispose();
      nodeGeo.dispose();
      edgeGeo.dispose();
      alertNodeGeo.dispose();
      packetGeo.dispose();
    };
  }, [
    floorMaterial,
    rackMaterial,
    ledCyanMaterial,
    ledRedMaterial,
    nodeGeo,
    edgeGeo,
    alertNodeGeo,
    packetGeo,
  ]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      floorMaterial.uniforms.uTime.value = t;
      ledRedMaterial.opacity = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.4));

      // Animate simulated network packets smoothly along topology edges
      if (packetPointsRef.current && packetCount > 0) {
        const attr = packetGeo.attributes.position;
        for (let i = 0; i < packetCount; i += 1) {
          const [a, b] = edgePairs[i];
          const progress = (t * (0.28 + (i % 4) * 0.07) + i * 0.23) % 1;
          attr.setXYZ(
            i,
            THREE.MathUtils.lerp(a.x, b.x, progress),
            THREE.MathUtils.lerp(a.y, b.y, progress),
            THREE.MathUtils.lerp(a.z, b.z, progress),
          );
        }
        attr.needsUpdate = true;
      }

      if (worldRef.current) {
        const pScale = tier === "mobile" || tier === "low" ? 0.15 : 1.0;
        const targetX = -pointerRef.current.x * 0.65 * pScale;
        const targetY = pointerRef.current.y * 0.35 * pScale + scrollRef.current * 1.25;
        worldRef.current.position.x += (targetX - worldRef.current.position.x) * 0.04;
        worldRef.current.position.y += (targetY - worldRef.current.position.y) * 0.04;
      }
    } else if (packetCount > 0 && nodes.length > 0) {
      const attr = packetGeo.attributes.position;
      for (let i = 0; i < packetCount; i += 1) {
        const [a, b] = edgePairs[i];
        attr.setXYZ(i, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5);
      }
      attr.needsUpdate = true;
    }
  });

  const fogColor = isDark ? "#030712" : "#e8eef8";

  return (
    <group>
      <fog attach="fog" args={[fogColor, 14, 58]} />

      <ambientLight intensity={isDark ? 0.45 : 1.05} color="#93c5fd" />
      <directionalLight position={[0, 12, 6]} intensity={isDark ? 1.1 : 1.4} color="#38bdf8" />

      <group ref={worldRef}>
        {/* Curved panoramic SOC monitoring screens */}
        <SocMonitor
          position={[-11.8, 1.4, -18]}
          rotation={[0, 0.42, 0]}
          size={[10.2, 6.2]}
          mode={0}
          opacity={isDark ? 0.58 : 0.42}
          isDark={isDark}
          reducedMotion={reducedMotion}
        />
        <SocMonitor
          position={[11.8, 1.4, -18]}
          rotation={[0, -0.42, 0]}
          size={[10.2, 6.2]}
          mode={1}
          opacity={isDark ? 0.58 : 0.42}
          isDark={isDark}
          reducedMotion={reducedMotion}
        />
        {tier !== "mobile" && tier !== "low" && (
          <SocMonitor
            position={[0, 3.8, -28]}
            rotation={[0.08, 0, 0]}
            size={[15.5, 6.4]}
            mode={2}
            opacity={isDark ? 0.34 : 0.24}
            isDark={isDark}
            reducedMotion={reducedMotion}
          />
        )}

        {/* Abstract dark server racks on the outer flanks */}
        <ServerRack
          position={[-18.5, -2.4, -22]}
          rackMaterial={rackMaterial}
          ledCyanMaterial={ledCyanMaterial}
          ledRedMaterial={ledRedMaterial}
        />
        <ServerRack
          position={[18.5, -2.4, -22]}
          rackMaterial={rackMaterial}
          ledCyanMaterial={ledCyanMaterial}
          ledRedMaterial={ledRedMaterial}
        />

        {/* 3D network topology lines & nodes */}
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial
            color={isDark ? "#3b82f6" : "#2563eb"}
            transparent
            opacity={isDark ? 0.28 : 0.24}
          />
        </lineSegments>
        <points geometry={nodeGeo}>
          <pointsMaterial
            size={0.26}
            color={isDark ? "#22d3ee" : "#0284c7"}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </points>
        <points geometry={alertNodeGeo}>
          <pointsMaterial
            size={0.34}
            color="#ef4444"
            transparent
            opacity={0.85}
            depthWrite={false}
          />
        </points>
        <points ref={packetPointsRef} geometry={packetGeo}>
          <pointsMaterial
            size={0.22}
            color={isDark ? "#93c5fd" : "#1d4ed8"}
            transparent
            opacity={0.9}
            depthWrite={false}
          />
        </points>

        {/* Cyber floor grid with circular radar scan */}
        <mesh position={[0, -7.2, -20]} rotation={[-Math.PI / 2, 0, 0]} material={floorMaterial}>
          <planeGeometry args={[110, 70]} />
        </mesh>
      </group>
    </group>
  );
}
