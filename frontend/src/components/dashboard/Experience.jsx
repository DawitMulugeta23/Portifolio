import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BriefcaseBusiness, ChevronDown, GraduationCap } from "lucide-react";
import { experienceTimeline } from "../../data";
import SectionHeading from "./SectionHeading";

export default function Experience() {
  const [expandedId, setExpandedId] = useState(experienceTimeline[0]?.id || null);

  return (
    <section className="portfolio-section experience-section" id="experience">
      <SectionHeading
        index="04"
        eyebrow="Trajectory"
        title="Education & experience."
        subtitle="Computer Science foundation at Debre Berhan University paired with practical security engineering."
      />

      <div className="timeline-container">
        <div className="timeline-rail" aria-hidden="true" />
        <ol className="timeline-list">
          {experienceTimeline.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const Icon = item.type === "Education" ? GraduationCap : BriefcaseBusiness;

            return (
              <motion.li
                key={item.id || item.period}
                className={`timeline-item ${isExpanded ? "is-expanded" : ""}`}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <span className="timeline-marker" aria-hidden="true">
                  <Icon size={15} />
                </span>

                <button
                  type="button"
                  className="timeline-card"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  aria-expanded={isExpanded}
                  data-cursor="interactive"
                >
                  <div className="timeline-card-head">
                    <div className="timeline-meta">
                      <span className="timeline-period">{item.period}</span>
                      <span className="timeline-type">{item.type}</span>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`timeline-chevron ${isExpanded ? "is-rotated" : ""}`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="timeline-title">{item.title}</h3>
                  {item.organization && (
                    <span className="mt-1 block font-mono text-xs text-ink-muted">
                      {item.organization}
                    </span>
                  )}
                  <p className="timeline-desc">{item.description}</p>

                  <AnimatePresence initial={false}>
                    {isExpanded && Array.isArray(item.details) && (
                      <motion.ul
                        className="timeline-details"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24 }}
                      >
                        {item.details.map((detail) => (
                          <li key={detail}>{detail}</li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
