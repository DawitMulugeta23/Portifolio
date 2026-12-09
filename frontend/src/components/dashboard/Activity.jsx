import { motion } from "framer-motion";
import {
  Award,
  BookOpenText,
  CircleCheck,
  Code2,
  Trophy,
} from "lucide-react";
import { activityItems } from "../../data";
import SectionHeading from "./SectionHeading";

const icons = {
  check: CircleCheck,
  trophy: Trophy,
  code: Code2,
  award: Award,
};

export default function Activity() {
  return (
    <motion.section
      className="portfolio-section activity-section"
      id="activity"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeading
        icon={BookOpenText}
        title="Latest Activity"
        subtitle="A few recent milestones from my developer journey"
      />
      <div className="activity-feed">
        {activityItems.map((item) => {
          const Icon = icons[item.icon];
          return (
            <article className="activity-feed-item" key={item.title}>
              <span className={`activity-feed-icon activity-feed-${item.icon}`}>
                <Icon size={17} aria-hidden="true" />
              </span>
              <p>{item.title}</p>
              <time>{item.time}</time>
            </article>
          );
        })}
      </div>
    </motion.section>
  );
}
