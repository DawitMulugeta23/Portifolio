import { useEffect, useRef, useState } from "react";

export default function CustomCursor({ enabled = true }) {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return undefined;

    let rafId = 0;
    const pointer = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let active = false;

    const updateTargetState = (target) => {
      if (!(target instanceof Element)) {
        setMode("default");
        setLabel("");
        return;
      }

      const cursorEl = target.closest("[data-cursor]");
      if (cursorEl) {
        setMode(cursorEl.getAttribute("data-cursor") || "interactive");
        setLabel(cursorEl.getAttribute("data-cursor-label") || "");
        return;
      }

      if (target.closest("a, button, [role='button'], input, textarea, select")) {
        setMode("interactive");
        setLabel("");
        return;
      }

      setMode("default");
      setLabel("");
    };

    const onMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!active) {
        active = true;
        current.x = pointer.x;
        current.y = pointer.y;
        setVisible(true);
      }
      updateTargetState(event.target);
    };

    const onLeave = () => {
      active = false;
      setVisible(false);
    };

    const render = () => {
      current.x += (pointer.x - current.x) * 0.2;
      current.y += (pointer.y - current.y) * 0.2;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className={`custom-cursor-layer ${visible ? "is-visible" : ""}`}
      aria-hidden="true"
    >
      <div ref={ringRef} className={`custom-cursor-ring is-${mode}`}>
        {label && <span className="custom-cursor-label">{label}</span>}
      </div>
      <div ref={dotRef} className={`custom-cursor-dot is-${mode}`} />
    </div>
  );
}
