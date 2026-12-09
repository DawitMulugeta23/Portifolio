import { motion } from "framer-motion";
import {
  BookOpenCheck,
  Database,
  Layers3,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import SectionHeading from "./SectionHeading";

const interests = [
  {
    title: "Backend Development",
    description:
      "Building scalable server-side applications, RESTful APIs, and efficient backend systems.",
    icon: Server,
  },
  {
    title: "Full-Stack Development",
    description:
      "Creating modern web applications and integrating frontend interfaces with backend services.",
    icon: Layers3,
  },
  {
    title: "Cybersecurity",
    description:
      "Exploring web application security, ethical hacking, penetration testing, and secure software development.",
    icon: ShieldCheck,
  },
  {
    title: "Database Engineering",
    description:
      "Learning database design, optimization, data management, and efficient query processing.",
    icon: Database,
  },
  {
    title: "Linux & System Administration",
    description:
      "Exploring Linux environments, server management, networking, and system configuration.",
    icon: Terminal,
  },
  {
    title: "Continuous Learning",
    description:
      "Exploring emerging technologies, improving programming skills, and solving real-world technical problems.",
    icon: BookOpenCheck,
  },
];

export default function Interests() {
  return (
    <motion.section
      className="portfolio-section interests-section"
      id="interests"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeading
        icon={BookOpenCheck}
        title="Interests"
        subtitle="Topics I enjoy exploring and developing further"
      />
      <div className="interest-grid">
        {interests.map(({ title, description, icon: Icon }) => (
          <article className="interest-card" key={title}>
            <span className="interest-icon">
              <Icon size={18} aria-hidden="true" />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
    </motion.section>
  );
}
