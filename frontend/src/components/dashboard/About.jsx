import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowUpRight,
  BookOpenCheck,
  Code2,
  Database,
  GraduationCap,
  Layers3,
  Lightbulb,
  MapPin,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import aboutIllustration from "../../assets/nightbreach_gui_assets/illustrations/about_cybersecurity_laptop.png";
import {
  LOCATION,
  PROFILE_FALLBACK_URL,
  technicalInterests,
} from "../../data";
import TiltCard from "../ui/TiltCard";
import SectionHeading from "./SectionHeading";

const focusPillars = [
  {
    title: "Backend Architecture",
    description: "Designing structured REST APIs, authentication flows, and scalable data models.",
    icon: Server,
  },
  {
    title: "Cybersecurity Mindset",
    description: "Building secure applications with defense-in-depth and ethical security awareness.",
    icon: ShieldCheck,
  },
  {
    title: "Full-Stack Execution",
    description: "Connecting responsive React interfaces cleanly with reliable backend services.",
    icon: Code2,
  },
  {
    title: "Problem Solving",
    description: "Turning complex technical constraints into clean, maintainable systems.",
    icon: Lightbulb,
  },
];

const interestIcons = {
  server: Server,
  layers: Layers3,
  shield: ShieldCheck,
  database: Database,
  terminal: Terminal,
  book: BookOpenCheck,
};

function AnimatedCounter({ value, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimated.current) return undefined;
    hasAnimated.current = true;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return undefined;
    }

    const duration = 700;
    const start = performance.now();
    let frame = 0;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export default function About({
  profileImage = PROFILE_FALLBACK_URL,
  projectsCount = 5,
  skillsCount = 18,
  certificatesCount = 2,
}) {
  const [activeTab, setActiveTab] = useState("focus");
  const [imgSrc, setImgSrc] = useState(profileImage || PROFILE_FALLBACK_URL);

  useEffect(() => {
    setImgSrc(profileImage || PROFILE_FALLBACK_URL);
  }, [profileImage]);

  const stats = [
    { label: "Featured Projects", value: projectsCount, suffix: "" },
    { label: "Core Technologies", value: skillsCount, suffix: "" },
    { label: "Certifications", value: certificatesCount, suffix: "" },
    { label: "CS Studies Started", value: 2024, suffix: "" },
  ];

  return (
    <section className="portfolio-section about-section" id="about">
      <SectionHeading
        index="01"
        eyebrow="Digital Profile"
        title="Engineering systems that are scalable by design and secure at the core."
        subtitle="Computer Science student and Backend-Focused Full-Stack Developer."
      />

      <div className="about-editorial-grid">
        <TiltCard className="about-profile-card" maxTilt={4}>
          <div className="about-profile-media">
            <div className="about-portrait-wrap">
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt="Dawit Mulugeta"
                  className="about-portrait-img"
                  loading="lazy"
                  onError={() => {
                    if (imgSrc !== PROFILE_FALLBACK_URL) {
                      setImgSrc(PROFILE_FALLBACK_URL);
                    } else {
                      setImgSrc("");
                    }
                  }}
                />
              ) : (
                <div className="about-portrait-fallback">
                  <Code2 size={42} aria-hidden="true" />
                </div>
              )}
              <span className="about-portrait-badge">
                <span className="about-badge-dot" />
                CS &apos;24
              </span>
            </div>

            <div className="about-security-chip">
              <img
                src={aboutIllustration}
                alt="Cybersecurity workstation"
                loading="lazy"
              />
              <div>
                <small>PRIMARY DISCIPLINE</small>
                <strong>Backend &amp; AppSec</strong>
              </div>
            </div>
          </div>

          <div className="about-profile-meta">
            <div className="about-meta-row">
              <GraduationCap size={16} aria-hidden="true" />
              <span>B.Sc. Computer Science Student (2024 – Present)</span>
            </div>
            <div className="about-meta-row">
              <MapPin size={16} aria-hidden="true" />
              <span>{LOCATION}</span>
            </div>
          </div>

          <div className="about-stats-grid" aria-label="Portfolio overview metrics">
            {stats.map((stat) => (
              <div className="about-stat-cell" key={stat.label}>
                <strong className="about-stat-value">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </strong>
                <span className="about-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </TiltCard>

        <div className="about-narrative-card">
          <div className="about-narrative-copy">
            <p className="about-lead">
              I&apos;m <strong>Dawit Mulugeta</strong>, a Computer Science student and
              Full-Stack Developer with a strong focus on backend engineering and
              cybersecurity.
            </p>
            <p className="about-body">
              I enjoy architecting reliable APIs, relational and document databases,
              authentication pipelines, and clean React frontends — applying hands-on
              cybersecurity internship experience to write software that is resilient
              from the server up.
            </p>
          </div>

          <div className="about-tab-bar" role="tablist" aria-label="Profile details">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "focus"}
              className={`about-tab-btn ${activeTab === "focus" ? "is-active" : ""}`}
              onClick={() => setActiveTab("focus")}
              data-cursor="interactive"
            >
              Engineering Focus
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "interests"}
              className={`about-tab-btn ${activeTab === "interests" ? "is-active" : ""}`}
              onClick={() => setActiveTab("interests")}
              data-cursor="interactive"
            >
              Technical Interests
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "focus" ? (
              <motion.div
                key="focus"
                className="about-pillars-grid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {focusPillars.map(({ title, description, icon: Icon }) => (
                  <div className="about-pillar-item" key={title}>
                    <span className="about-pillar-icon">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="interests"
                className="about-interests-grid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {technicalInterests.map(({ title, description, icon }) => {
                  const Icon = interestIcons[icon] || Code2;
                  return (
                    <div className="about-interest-item" key={title}>
                      <span className="about-interest-icon">
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <h3>{title}</h3>
                        <p>{description}</p>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="about-footer-cta">
            <button
              type="button"
              className="btn-inline-link"
              onClick={() =>
                document.getElementById("experience")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              data-cursor="interactive"
            >
              <span>Explore Education &amp; Experience</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
