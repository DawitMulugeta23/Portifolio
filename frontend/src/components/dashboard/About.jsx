import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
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
import {
  LOCATION,
  PROFILE_FALLBACK_URL,
  UNIVERSITY,
  technicalInterests,
} from "../../data";
import { fadeUp, viewportOnce } from "../../utils/animations";
import SectionHeading from "./SectionHeading";

const interestIcons = {
  server: Server,
  layers: Layers3,
  shield: ShieldCheck,
  database: Database,
  terminal: Terminal,
  book: BookOpenCheck,
};

function AnimatedCounter({ value }) {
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

    const duration = 650;
    const start = performance.now();
    let frame = 0;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export default function About({
  profileImage = PROFILE_FALLBACK_URL,
  projectsCount = 5,
  skillsCount = 21,
  certificatesCount = 2,
}) {
  const [imgSrc, setImgSrc] = useState(profileImage || PROFILE_FALLBACK_URL);

  useEffect(() => {
    setImgSrc(profileImage || PROFILE_FALLBACK_URL);
  }, [profileImage]);

  const metrics = [
    { label: "Projects", value: projectsCount },
    { label: "Technologies", value: skillsCount },
    { label: "Certifications", value: certificatesCount },
    { label: "CS Cohort", value: 2016, suffix: " E.C" },
  ];

  const pillars = [
    {
      label: "Who I Am",
      title: "Computer Science Student",
      detail: `${UNIVERSITY} · 2016 E.C – Present`,
      icon: GraduationCap,
    },
    {
      label: "What I Build",
      title: "Backend & Full-Stack Systems",
      detail: "RESTful APIs, authentication flows, and structured databases",
      icon: Server,
    },
    {
      label: "What I Practice",
      title: "Security-First Engineering",
      detail: "Applying cybersecurity internship lessons to application design",
      icon: ShieldCheck,
    },
    {
      label: "Philosophy",
      title: "Clarity & Reliability",
      detail: "Maintainable code, clean architecture, and real-world utility",
      icon: Lightbulb,
    },
  ];

  return (
    <section className="portfolio-section about-section" id="about">
      <SectionHeading
        index="01"
        eyebrow="About Me"
        title="Backend discipline meets modern product engineering."
        subtitle="A little about my journey, academic foundation, and focus in software engineering."
      />

      <div className="about-editorial-layout">
        <motion.div
          className="about-editorial-main"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <p className="about-statement">
            I&apos;m <strong>Dawit Mulugeta</strong>, a Computer Science student at{" "}
            {UNIVERSITY} and a Full-Stack Developer focused on backend architecture,
            APIs, and reliable software systems.
          </p>

          <p className="about-prose">
            Since starting my Computer Science studies in 2016 E.C, I have combined
            foundational computer science principles with hands-on full-stack
            engineering and cybersecurity internship experience — building
            applications with clean API contracts, structured databases, and
            dependable authentication.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pillars.map(({ label, title, detail, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-line bg-surface p-4 transition-colors duration-normal hover:border-line-strong"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-electric">
                  <Icon size={14} aria-hidden="true" />
                  <span>{label}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-ink">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{detail}</p>
              </div>
            ))}
          </div>

          <div className="about-facts-bar">
            <div className="about-fact-item">
              <GraduationCap size={16} aria-hidden="true" />
              <span>{UNIVERSITY} · 2016 E.C – Present</span>
            </div>
            <div className="about-fact-item">
              <MapPin size={16} aria-hidden="true" />
              <span>{LOCATION}</span>
            </div>
          </div>

          <div className="about-metrics-strip" aria-label="Portfolio overview metrics">
            {metrics.map((metric) => (
              <div className="about-metric-item" key={metric.label}>
                <strong className="about-metric-value">
                  <AnimatedCounter value={metric.value} />
                  {metric.suffix && (
                    <span className="text-[0.55em] font-semibold text-ink-muted">
                      {metric.suffix}
                    </span>
                  )}
                </strong>
                <span className="about-metric-label">{metric.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="about-portrait-column"
          variants={fadeUp}
          custom={0.08}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <div className="about-portrait-frame">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt="Dawit Mulugeta"
                className="about-portrait-photo"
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
            <div className="about-portrait-caption">
              <span>DAWIT MULUGETA</span>
              <span>DEBRE BERHAN UNIVERSITY</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="about-interests-band">
        <div className="about-interests-header">
          <span className="about-interests-label">Technical Interests</span>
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
            <span>Education &amp; Experience</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="about-interests-editorial-grid">
          {technicalInterests.map(({ title, description, icon }, index) => {
            const Icon = interestIcons[icon] || Code2;
            return (
              <div className="about-interest-row" key={title}>
                <span className="about-interest-num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="about-interest-content">
                  <div className="about-interest-title">
                    <Icon size={15} aria-hidden="true" />
                    <h3>{title}</h3>
                  </div>
                  <p>{description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
