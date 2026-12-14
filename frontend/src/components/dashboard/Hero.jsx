import { Suspense, lazy } from "react";
import { ArrowDown, ArrowUpRight, Compass, Download } from "lucide-react";
import { CV_FALLBACK_URL } from "../../data";
import useMediaCapabilities from "../../hooks/useMediaCapabilities";
import HeroSceneFallback from "../3d/HeroSceneFallback";
import MagneticButton from "../ui/MagneticButton";
import SocialLinks from "../ui/SocialLinks";

const HeroScene = lazy(() => import("../3d/HeroScene"));

export default function Hero({
  isDark = true,
  workStatus = true,
  cvUrl = CV_FALLBACK_URL,
}) {
  const { isMobile, isTablet, prefersReducedMotion } = useMediaCapabilities();
  const resolvedCvUrl = cvUrl || CV_FALLBACK_URL;

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="hero-section" id="home" aria-label="Introduction">
      <div className="hero-grid-overlay" aria-hidden="true" />
      <div className="hero-ambient-a" aria-hidden="true" />
      <div className="hero-ambient-b" aria-hidden="true" />

      <div className="hero-container">
        <div className="hero-layout">
          <div className="hero-editorial">
            <div className="hero-status-bar hero-reveal">
              <span className={`hero-status-dot ${workStatus ? "is-live" : "is-busy"}`} />
              <span className="hero-status-text">
                {workStatus ? "Available for backend & full-stack opportunities" : "Currently focused on active engagements"}
              </span>
            </div>

            <div className="hero-kicker hero-reveal">
              <span className="hero-kicker-tag">FULL-STACK DEVELOPER</span>
              <span className="hero-kicker-sep" aria-hidden="true">/</span>
              <span className="hero-kicker-accent">BACKEND FOCUSED</span>
            </div>

            <h1 className="hero-headline hero-reveal">
              <span className="hero-headline-line">DAWIT</span>
              <span className="hero-headline-line hero-headline-gradient">MULUGETA</span>
            </h1>

            <p className="hero-summary hero-reveal">
              I build scalable applications, powerful APIs, and secure digital experiences.
            </p>

            <div className="hero-cta-group hero-reveal">
              <MagneticButton
                type="button"
                className="btn-primary-glow"
                onClick={() => scrollTo("projects")}
                data-cursor="interactive"
                data-cursor-label="WORK"
              >
                <span>View My Work</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                type="button"
                className="btn-secondary-glass"
                onClick={() => scrollTo("about")}
                data-cursor="interactive"
              >
                <Compass size={16} aria-hidden="true" />
                <span>Explore My World</span>
              </MagneticButton>

              <MagneticButton
                as="a"
                href={resolvedCvUrl}
                download="Dawit-Mulugeta-CV"
                target="_blank"
                rel="noreferrer"
                className="btn-ghost-outline"
                data-cursor="interactive"
                data-cursor-label="CV"
              >
                <Download size={16} aria-hidden="true" />
                <span>Download CV</span>
              </MagneticButton>
            </div>

            <div className="hero-meta-row hero-reveal">
              <SocialLinks showLabels size={16} />
            </div>
          </div>

          <div className="hero-stage" aria-label="Interactive 3D digital sculpture">
            <div className="hero-stage-frame">
              <Suspense fallback={<HeroSceneFallback />}>
                <HeroScene
                  isDark={isDark}
                  isMobile={isMobile}
                  isTablet={isTablet}
                  reducedMotion={prefersReducedMotion}
                />
              </Suspense>

              <div className="hero-hud-card hero-hud-top" aria-hidden="true">
                <span className="hero-hud-label">ARCHITECTURE</span>
                <strong>API · Auth · Cloud</strong>
              </div>

              <div className="hero-hud-card hero-hud-bottom" aria-hidden="true">
                <span className="hero-hud-dot" />
                <span>Interactive 3D Core</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero-scroll-cue"
          onClick={() => scrollTo("about")}
          aria-label="Scroll down to About section"
          data-cursor="interactive"
        >
          <span className="hero-scroll-text">Scroll to explore</span>
          <span className="hero-scroll-pill">
            <ArrowDown size={14} className="hero-scroll-arrow" aria-hidden="true" />
          </span>
        </button>
      </div>
    </section>
  );
}
