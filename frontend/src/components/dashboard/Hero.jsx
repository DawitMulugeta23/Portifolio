import { useState } from "react";
import { motion } from "framer-motion";
import {
  Code2,
  Rocket,
  Trophy,
} from "lucide-react";
import profilePhoto from "../../assets/download.png";
import TopBar from "./TopBar";

const statistics = [
  { value: "15+", label: "Projects", icon: Code2 },
  { value: "5+", label: "Certifications", icon: Trophy },
];

export default function Hero() {
  const [portraitUrl, setPortraitUrl] = useState(profilePhoto);

  const handlePortraitError = () => {
    if (portraitUrl !== profilePhoto) {
      setPortraitUrl(profilePhoto);
    } else {
      setPortraitUrl("");
    }
  };

  return (
    <section className="hero-section" id="home">
      <TopBar />
      <div className="hero-content">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p className="hero-greeting">Hello, I’m <span aria-hidden="true">👋</span></p>
          <h1 className="hero-name">
            Dawit <span>Mulugeta</span>
          </h1>
          <p className="hero-role">Full Stack Developer &amp; Cybersecurity Enthusiast</p>
          <p className="hero-description">
            I build secure, scalable, and innovative solutions for the web,
            with a passion for cybersecurity, problem-solving, and technology.
            Let’s create something amazing together!
          </p>

          <div className="hero-actions">
            <button
              className="button-primary"
              type="button"
              onClick={() =>
                document.getElementById("projects")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              <Rocket size={17} aria-hidden="true" />
              View My Projects <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="hero-statistics" aria-label="Portfolio statistics">
            {statistics.map(({ value, label, icon: Icon }) => (
              <div className="hero-stat" key={label}>
                <Icon size={20} aria-hidden="true" />
                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="hero-visual" aria-label="Developer portrait illustration">
          <div className="monitor-glow" aria-hidden="true">
            <span className="monitor-code-line" />
            <span className="monitor-code-line" />
            <span className="monitor-code-line" />
            <span className="monitor-code-line" />
          </div>
          <motion.div
            className="hero-hexagon"
            animate={{ y: [0, -8, 0], rotate: [0, 1.2, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          />
          <div className="hero-earth-glow" aria-hidden="true" />
          <div className="portrait-frame">
            {portraitUrl ? (
              <img
                className="hero-portrait"
                src={portraitUrl}
                alt="Dawit Mulugeta"
                onError={handlePortraitError}
              />
            ) : (
              <div className="portrait-placeholder">
                <Code2 size={54} strokeWidth={1.2} aria-hidden="true" />
                <span>Portrait coming soon</span>
                <code>&lt;developer /&gt;</code>
              </div>
            )}
          </div>
          <div className="hero-handwritten" aria-hidden="true">
            <span>Code.</span>
            <span>Hack.</span>
            <span>Innovate.</span>
            <i />
          </div>
          <div className="hero-focus-tag">
            <span className="focus-tag-icon">&lt;/&gt;</span>
            <span>
              <small>BUILDING WITH PURPOSE</small>
              <strong>Secure by design</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
