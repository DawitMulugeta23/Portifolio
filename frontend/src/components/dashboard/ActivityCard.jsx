import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  CircleCheck,
  Code2,
  Trophy,
  Zap,
} from "lucide-react";
import { activityItems } from "../../data";

const activityIcons = {
  check: CircleCheck,
  trophy: Trophy,
  code: Code2,
  award: Award,
};

export default function ActivityCard() {
  return (
    <motion.article
      className="dashboard-card activity-card"
      id="activity"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.45, delay: 0.05 }}
    >
      <div className="card-heading card-heading-spread">
        <div className="heading-with-icon">
          <Zap size={20} className="icon-amber" aria-hidden="true" />
          <h2>Latest Activity</h2>
        </div>
        <a
          href="https://github.com/DawitMulugeta23"
          target="_blank"
          rel="noreferrer"
          className="text-link"
        >
          View All <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <ul className="activity-list">
        {activityItems.map((item) => {
          const Icon = activityIcons[item.icon];
          return (
            <li className="activity-row" key={item.title}>
              <Icon size={18} className={`activity-icon activity-${item.icon}`} aria-hidden="true" />
              <span className="activity-title">{item.title}</span>
              <time>{item.time}</time>
            </li>
          );
        })}
      </ul>
    </motion.article>
  );
}
