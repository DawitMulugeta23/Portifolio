import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, FileText, Mail } from "lucide-react";
import { CV_FALLBACK_URL, portfolioStackBadges } from "../../data";
import useMediaCapabilities from "../../hooks/useMediaCapabilities";
import HeroSceneFallback from "../3d/HeroSceneFallback";
import { HeroGlobeRadar, HeroTerminalFrame } from "./HeroHeritageSocBg";
import MagneticButton from "../ui/MagneticButton";
import SocialLinks from "../ui/SocialLinks";

const HeroScene = lazy(() => import("../3d/HeroScene"));
const MOBILE_EMBLEM_DURATION_MS = 2000;
const MOBILE_EMBLEM_INTERVAL_MS = 2.5 * 60 * 1000;

export default function Hero({
  isDark = true,
  workStatus = true,
  cvUrl = CV_FALLBACK_URL,
}) {
  const { isMobile, isTablet, prefersReducedMotion } = useMediaCapabilities();
  const [showMobileEmblem, setShowMobileEmblem] = useState(false);
  const mobileEmblemTimerRef = useRef(null);
  const resolvedCvUrl = cvUrl || CV_FALLBACK_URL;

  const triggerMobileEmblem = useCallback(() => {
    if (mobileEmblemTimerRef.current) {
      window.clearTimeout(mobileEmblemTimerRef.current);
    }
    setShowMobileEmblem(true);
    mobileEmblemTimerRef.current = window.setTimeout(() => {
      setShowMobileEmblem(false);
      mobileEmblemTimerRef.current = null;
    }, MOBILE_EMBLEM_DURATION_MS);
  }, []);

  useEffect(() => {
    if (!isMobile) {
      if (mobileEmblemTimerRef.current) {
        window.clearTimeout(mobileEmblemTimerRef.current);
        mobileEmblemTimerRef.current = null;
      }
      setShowMobileEmblem(false);
      return undefined;
    }

    triggerMobileEmblem();
    const intervalId = window.setInterval(triggerMobileEmblem, MOBILE_EMBLEM_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (mobileEmblemTimerRef.current) {
        window.clearTimeout(mobileEmblemTimerRef.current);
        mobileEmblemTimerRef.current = null;
      }
    };
  }, [isMobile, triggerMobileEmblem]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleGlobePointerMove = (event) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;
    const rootFontSize =
      parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
    const radiusPx = 12 * rootFontSize;
    const dist = Math.hypot(event.clientX - centerX, event.clientY - centerY);

    if (dist <= radiusPx) {
      if (el.getAttribute("data-cursor") !== "globe") {
        el.setAttribute("data-cursor", "globe");
        el.setAttribute("data-cursor-label", "D🌷E");
      }
    } else if (el.hasAttribute("data-cursor")) {
      el.removeAttribute("data-cursor");
      el.removeAttribute("data-cursor-label");
    }
  };

  const handleGlobePointerLeave = (event) => {
    event.currentTarget.removeAttribute("data-cursor");
    event.currentTarget.removeAttribute("data-cursor-label");
  };

  return (
    <section className="hero-section" id="home" aria-label="Introduction">
      <div className="hero-ambient-a" aria-hidden="true" />
      <div className="hero-ambient-b" aria-hidden="true" />

      <div className="hero-container">
        <div className="hero-layout">
          <div className="hero-editorial">
            <div className="hero-status-line hero-reveal">
              <span className={`hero-status-dot ${workStatus ? "is-live" : "is-busy"}`} />
              <span className="hero-status-text">
                {workStatus
                  ? "Available for software development opportunities"
                  : "Currently focused on active engagements"}
              </span>
            </div>

            <div className="hero-role-kicker hero-reveal">
              <span>FULL-STACK DEVELOPER</span>
              <span className="hero-kicker-divider" aria-hidden="true">/</span>
              <span className="hero-kicker-muted">BACKEND FOCUSED</span>
              <span className="hero-kicker-divider" aria-hidden="true">/</span>
              <span className="hero-kicker-muted">Cyber Security</span>
            </div>

            <h1 className="hero-headline hero-reveal">
              <span>DAWIT</span>
              <span className="hero-headline-accent">MULUGETA.</span>
            </h1>

            <p className="hero-summary hero-reveal">
              I build modern applications, scalable APIs, and reliable software
              experiences with a strong focus on backend engineering.
            </p>

            <div className="hero-cta-group hero-reveal">
              <MagneticButton
                type="button"
                className="btn-editorial-primary"
                onClick={() => scrollTo("projects")}
                data-cursor="interactive"
                data-cursor-label="WORK"
              >
                <span>Explore My Work</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                type="button"
                className="btn-editorial-secondary"
                onClick={() => scrollTo("contact")}
                data-cursor="interactive"
              >
                <Mail size={15} aria-hidden="true" />
                <span>Let&apos;s Connect</span>
              </MagneticButton>

              <MagneticButton
                as="a"
                href={resolvedCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial-ghost"
                data-cursor="interactive"
                data-cursor-label="CV"
              >
                <FileText size={15} aria-hidden="true" />
                <span>View CV</span>
              </MagneticButton>
            </div>

            <div className="hero-meta-row hero-reveal flex flex-col gap-4">
              <SocialLinks showLabels size={15} />
              <div
                className="flex flex-wrap items-center gap-2 pt-1"
                aria-label="Core portfolio stack"
              >
                {portfolioStackBadges.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 py-1 font-mono text-[11px] text-ink-muted"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: item.accent }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="hero-stage" aria-label="Interactive 3D digital sculpture">
            <div
              className="hero-stage-frame"
              onPointerMove={handleGlobePointerMove}
              onPointerLeave={handleGlobePointerLeave}
              onClick={isMobile ? triggerMobileEmblem : undefined}
            >
              <HeroGlobeRadar />
              <Suspense fallback={<HeroSceneFallback />}>
                <HeroScene
                  isDark={isDark}
                  isMobile={isMobile}
                  isTablet={isTablet}
                  reducedMotion={prefersReducedMotion}
                />
              </Suspense>
              <HeroTerminalFrame />
              {isMobile && (
                <div
                  className={`hero-globe-mobile-badge ${showMobileEmblem ? "is-visible" : ""}`}
                  aria-hidden="true"
                >
                  <span>D🌹E</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className="hero-heritage-slogan hero-reveal"
          aria-label="Our Creativity Comes from the Legacy of Our Forefathers."
        >
          <span className="slogan-ornament" aria-hidden="true">
            <span className="slogan-line" />
            <span className="slogan-diamond" />
          </span>
          <p className="slogan-quote" aria-hidden="true">
            <span className="slogan-word" style={{ "--word-i": 0 }}>Our</span>{" "}
            <span className="slogan-word is-accent" style={{ "--word-i": 1 }}>Creativity</span>{" "}
            <span className="slogan-word" style={{ "--word-i": 2 }}>Comes</span>{" "}
            <span className="slogan-word" style={{ "--word-i": 3 }}>from</span>{" "}
            <span className="slogan-word" style={{ "--word-i": 4 }}>the</span>{" "}
            <span className="slogan-word is-accent" style={{ "--word-i": 5 }}>Legacy</span>{" "}
            <span className="slogan-word" style={{ "--word-i": 6 }}>of</span>{" "}
            <span className="slogan-word" style={{ "--word-i": 7 }}>Our</span>{" "}
            <span className="slogan-word is-accent" style={{ "--word-i": 8 }}>Forefathers.</span>
          </p>
          <span className="slogan-ornament is-right" aria-hidden="true">
            <span className="slogan-diamond" />
            <span className="slogan-line" />
          </span>
        </div>

        <button
          type="button"
          className="hero-scroll-cue"
          onClick={() => scrollTo("about")}
          aria-label="Scroll down to About section"
          data-cursor="interactive"
        >
          <span>Scroll</span>
          <span className="hero-scroll-line" aria-hidden="true" />
          <ArrowDown size={13} className="hero-scroll-arrow" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
