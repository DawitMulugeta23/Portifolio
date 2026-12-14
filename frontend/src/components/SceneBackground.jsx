import { useEffect, useRef } from "react";
import * as THREE from "three";

const PALETTE = {
  dark: {
    starA: new THREE.Color("#8b5cf6"),
    starB: new THREE.Color("#22d3ee"),
    starC: new THREE.Color("#93b4ff"),
    wire: new THREE.Color("#8b5cf6"),
    glass: new THREE.Color("#3b82f6"),
    starOpacity: 0.9,
    wireOpacity: 0.22,
    glassOpacity: 0.1,
  },
  light: {
    starA: new THREE.Color("#6d28d9"),
    starB: new THREE.Color("#0891b2"),
    starC: new THREE.Color("#2563eb"),
    wire: new THREE.Color("#6d28d9"),
    glass: new THREE.Color("#2563eb"),
    starOpacity: 0.55,
    wireOpacity: 0.16,
    glassOpacity: 0.08,
  },
};

function buildStars() {
  const count = 1400;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [PALETTE.dark.starA, PALETTE.dark.starB, PALETTE.dark.starC];

  for (let i = 0; i < count; i += 1) {
    const radius = 7 + Math.random() * 16;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
    positions[i * 3 + 2] = radius * Math.cos(phi);

    const color = palette[i % palette.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export default function SceneBackground({ isDark = true }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(isDark);
  themeRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return undefined;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, 11);

    const starsGeometry = buildStars();
    const starMaterial = new THREE.PointsMaterial({
      size: 0.075,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: PALETTE.dark.starOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starsGeometry, starMaterial);
    scene.add(stars);

    const coreGeometry = new THREE.IcosahedronGeometry(3.1, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: PALETTE.dark.wire,
      wireframe: true,
      transparent: true,
      opacity: PALETTE.dark.wireOpacity,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    core.position.set(3.2, 0.4, -2);
    scene.add(core);

    const shellGeometry = new THREE.IcosahedronGeometry(4.6, 0);
    const shellMaterial = new THREE.MeshBasicMaterial({
      color: PALETTE.dark.glass,
      wireframe: true,
      transparent: true,
      opacity: PALETTE.dark.glassOpacity,
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    shell.position.copy(core.position);
    scene.add(shell);

    let palette = PALETTE[themeRef.current ? "dark" : "light"];
    const applyTheme = () => {
      palette = PALETTE[themeRef.current ? "dark" : "light"];
      starMaterial.opacity = palette.starOpacity;
      coreMaterial.color.copy(palette.wire);
      coreMaterial.opacity = palette.wireOpacity;
      shellMaterial.color.copy(palette.glass);
      shellMaterial.opacity = palette.glassOpacity;
    };
    applyTheme();

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let scrollRatio = 0;
    let frame = 0;
    let visible = true;

    const onPointerMove = (event) => {
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollRatio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      onScroll();
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && reduceMotion) renderer.render(scene, camera);
    };

    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.045;
      pointer.y += (target.y - pointer.y) * 0.045;

      camera.position.x = pointer.x * 1.15;
      camera.position.y = -pointer.y * 0.75;
      camera.position.z = 11 - scrollRatio * 2.4;
      camera.lookAt(0, 0, 0);

      stars.rotation.y = elapsed * 0.035 + scrollRatio * 0.9;
      stars.rotation.x = pointer.y * 0.16;

      core.rotation.x = elapsed * 0.16 + pointer.y * 0.3;
      core.rotation.y = elapsed * 0.22 + pointer.x * 0.4;
      core.position.y = 0.4 + Math.sin(elapsed * 0.8) * 0.22;

      shell.rotation.x = -elapsed * 0.1;
      shell.rotation.z = elapsed * 0.14 + scrollRatio * 0.6;
      shell.position.y = core.position.y;

      renderer.render(scene, camera);
    };

    const loop = () => {
      frame = window.requestAnimationFrame(loop);
      if (!visible) return;
      renderFrame();
    };

    applyTheme();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    onScroll();

    if (reduceMotion) {
      renderFrame();
    } else {
      loop();
    }

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      starsGeometry.dispose();
      starMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      shellGeometry.dispose();
      shellMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="scene-background" aria-hidden="true">
      <canvas ref={canvasRef} className="scene-canvas" />
      <span className="scene-glow scene-glow-a" />
      <span className="scene-glow scene-glow-b" />
      <span className="scene-grain" />
    </div>
  );
}
