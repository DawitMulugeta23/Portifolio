import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Code2, Database, Layers3, Zap } from "lucide-react";
import { skillGroups } from "../../data";
import SectionHeading from "./SectionHeading";

const groupIcons = {
  "Programming Languages": Code2,
  "Frontend & Backend": Layers3,
  Frameworks: Layers3,
  "Databases & Tools": Database,
};

const normalize = (value = "") => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const seedSkills = skillGroups.flatMap((group) =>
  group.skills.map((skill) => ({ ...skill, group: group.name })),
);
const canonicalGroups = new Map(
  seedSkills.map((skill) => [normalize(skill.name), skill.group]),
);

function getGroupName(skill) {
  const knownGroup = canonicalGroups.get(normalize(skill.name));
  if (knownGroup) return knownGroup;
  const category = (skill.category || "").toLowerCase();
  if (category.includes("program") || category.includes("language")) {
    return "Programming Languages";
  }
  if (category.includes("front") || category.includes("back") || category.includes("web")) {
    return "Frontend & Backend";
  }
  return "Databases & Tools";
}

function getSeedSkill(skillName) {
  return seedSkills.find((skill) => normalize(skill.name) === normalize(skillName));
}

function SkillTile({ skill }) {
  const fallback = getSeedSkill(skill.name);
  const Icon = fallback?.Icon;
  return (
    <div className="skill-brand-tile" title={skill.level ? `${skill.name} · ${skill.level}` : skill.name}>
      <span className="skill-brand-mark">
        {skill.image || fallback?.image ? (
          <img
            src={skill.image || fallback.image}
            alt={`${skill.name} logo`}
            loading="lazy"
          />
        ) : Icon ? (
          <Icon
            size={32}
            color={fallback.color}
            aria-label={`${skill.name} logo`}
          />
        ) : (
          <Code2 size={30} aria-hidden="true" />
        )}
      </span>
      <span className="skill-brand-name">{skill.name}</span>
      {skill.level && <small>{skill.level}</small>}
    </div>
  );
}

export default function Skills() {
  const groupedSkills = useMemo(() => {
    const groups = skillGroups.map((group) => ({ ...group, skills: [] }));
    seedSkills.forEach((skill) => {
      const group = groups.find((item) => item.name === getGroupName(skill));
      group?.skills.push(skill);
    });
    return groups;
  }, []);

  return (
    <motion.section
      className="portfolio-section skills-section"
      id="skills"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeading
        icon={Zap}
        title="My Skills"
        subtitle="A blend of technical expertise and hands-on experience"
        action={
          <button
            className="section-action-link"
            type="button"
            onClick={() =>
              document.getElementById("skill-groups")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            View All Skills <ArrowRight size={14} aria-hidden="true" />
          </button>
        }
      />
      <div className="skills-groups" id="skill-groups">
        {groupedSkills.map(({ name, icon: iconName, skills: items }) => {
          const Icon = groupIcons[name];
          return (
            <article className="skill-group-card" key={name}>
              <div className="skill-group-heading">
                <span className={`skill-group-icon skill-group-${iconName}`}>
                  <Icon size={17} aria-hidden="true" />
                </span>
                <div>
                  <h3>{name}</h3>
                  <p>{items.length} skills</p>
                </div>
              </div>
              <div className="skill-brand-grid">
                {items.map((skill, index) => (
                  <SkillTile
                    key={skill._id || `${skill.name}-${index}`}
                    skill={skill}
                  />
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </motion.section>
  );
}
