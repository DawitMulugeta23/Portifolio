import { motion } from "framer-motion";
import { Landmark, Mountain, ShieldCheck, Sparkles } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setBackgroundScene } from "../../../features/navSlice";
import useMediaCapabilities from "../../../hooks/useMediaCapabilities";

const SCENES = [
  {
    id: "axum",
    label: "AXUM",
    shortLabel: "Axum",
    accent: "#f59e0b",
    Icon: Landmark,
  },
  {
    id: "lalibela",
    label: "LALIBELA",
    shortLabel: "Lalibela",
    accent: "#d97706",
    Icon: Mountain,
  },
  {
    id: "soc",
    label: "CYBERSECURITY SOC",
    shortLabel: "SOC",
    accent: "#22d3ee",
    Icon: ShieldCheck,
  },
  {
    id: "universe",
    label: "DIGITAL UNIVERSE",
    shortLabel: "Universe",
    accent: "#3b82f6",
    Icon: Sparkles,
  },
];

export default function SceneSelector() {
  const activeScene = useSelector((state) => state.nav.backgroundScene);
  const dispatch = useDispatch();
  const { isMobile, prefersReducedMotion } = useMediaCapabilities();

  return (
    <aside className="scene-selector-dock" aria-label="Background environment selector">
      <div className="scene-selector-pill" role="tablist" aria-label="Choose background scene">
        {SCENES.map((scene) => {
          const isActive = activeScene === scene.id;
          const Icon = scene.Icon;

          return (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Switch background to ${scene.label}`}
              className={`scene-selector-btn ${isActive ? "is-active" : ""}`}
              style={{ "--scene-accent": scene.accent }}
              onClick={() => dispatch(setBackgroundScene(scene.id))}
              data-cursor="interactive"
            >
              {isActive && (
                <motion.span
                  layoutId="sceneSelectorPill"
                  className="scene-selector-active-bg"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  aria-hidden="true"
                />
              )}
              <Icon size={13} className="scene-selector-icon" aria-hidden="true" />
              <span className="scene-selector-label">
                {isMobile ? scene.shortLabel : scene.label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
