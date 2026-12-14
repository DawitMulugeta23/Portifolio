import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, Cpu, Database, Layers3, Shield, Terminal } from "lucide-react";
import { skillGroups } from "../../data";
import TiltCard from "../ui/TiltCard";
import SectionHeading from "./SectionHeading";

const groupIcons = {
  languages: Code2,
  frontend: Layers3,
  backend: Cpu,
  databases: Database,
  devops: Terminal,
  security: Shield,
};

const normalize = (value = "") => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function classifyCategory(skill, seedIndex) {
  const matched = seedIndex.get(normalize(skill.name));
  if (matched) return matched;

  const cat = (skill.category || "").toLowerCase();
  if (cat.includes("language") || cat.includes("program")) return "languages";
  if (cat.includes("front")) return "frontend";
  if (cat.includes("back") || cat.includes("api")) return "backend";
  if (cat.includes("data") || cat.includes("sql") || cat.includes("mongo")) return "databases";
  if (cat.includes("security") || cat.includes("linux") || cat.includes("network")) return "security";
  return "devops";
}

export default function Skills({ apiSkills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { categories, flattenedSkills } = useMemo(() => {
    const seedIndex = new Map();
    const seedMeta = new Map();

    skillGroups.forEach((group) => {
      group.skills.forEach((skill) => {
        const key = normalize(skill.name);
        seedIndex.set(key, group.id);
        seedMeta.set(key, { ...skill, groupId: group.id, groupName: group.name, accent: group.accent });
      });
    });

    const merged = new Map(seedMeta);

    if (Array.isArray(apiSkills) && apiSkills.length > 0) {
      apiSkills.forEach((item) => {
        if (!item?.name) return;
        const key = normalize(item.name);
        const existing = merged.get(key);
        const groupId = classifyCategory(item, seedIndex);
        const groupObj = skillGroups.find((g) => g.id === groupId) || skillGroups[0];
        merged.set(key, {
          ...(existing || {}),
          _id: item._id,
          name: existing?.name || item.name,
          level: item.level || existing?.level || "",
          groupId,
          groupName: groupObj.name,
          accent: groupObj.accent,
        });
      });
    }

    const list = Array.from(merged.values());
    const cats = skillGroups.map((group) => ({
      ...group,
      count: list.filter((s) => s.groupId === group.id).length,
    }));

    return { categories: cats, flattenedSkills: list };
  }, [apiSkills]);

  const visibleSkills = useMemo(() => {
    if (selectedCategory === "all") return flattenedSkills;
    return flattenedSkills.filter((skill) => skill.groupId === selectedCategory);
  }, [flattenedSkills, selectedCategory]);

  return (
    <section className="portfolio-section skills-section" id="skills">
      <SectionHeading
        index="02"
        eyebrow="Technology Universe"
        title="Tools, runtimes, and infrastructure I build with."
        subtitle="Organized across languages, frontend, backend APIs, databases, DevOps, and Linux security."
      />

      <div className="skills-filter-bar" role="tablist" aria-label="Filter technologies by category">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "all"}
          className={`filter-pill ${selectedCategory === "all" ? "is-active" : ""}`}
          onClick={() => setSelectedCategory("all")}
          data-cursor="interactive"
        >
          <span>All Stack</span>
          <span className="filter-count">{flattenedSkills.length}</span>
        </button>

        {categories.map((cat) => {
          const Icon = groupIcons[cat.id] || Code2;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`filter-pill ${active ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(cat.id)}
              data-cursor="interactive"
            >
              <Icon size={14} aria-hidden="true" />
              <span>{cat.name}</span>
              <span className="filter-count">{cat.count}</span>
            </button>
          );
        })}
      </div>

      <motion.div layout className="skills-universe-grid">
        <AnimatePresence mode="popLayout">
          {visibleSkills.map((skill) => {
            const Icon = skill.Icon;
            return (
              <motion.div
                key={skill._id || skill.name}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.22 }}
              >
                <TiltCard
                  className="tech-universe-card"
                  maxTilt={7}
                  style={{ "--tech-accent": skill.accent || "#3b82f6" }}
                >
                  <div className="tech-card-head">
                    <span className="tech-icon-frame">
                      {skill.image ? (
                        <img
                          src={skill.image}
                          alt={`${skill.name} icon`}
                          loading="lazy"
                        />
                      ) : Icon ? (
                        <Icon
                          size={26}
                          color={skill.color || "#3b82f6"}
                          aria-hidden="true"
                        />
                      ) : (
                        <Code2 size={24} aria-hidden="true" />
                      )}
                    </span>
                    <span className="tech-category-chip">{skill.groupName}</span>
                  </div>

                  <div className="tech-card-body">
                    <h3 className="tech-name">{skill.name}</h3>
                    {skill.level && (
                      <div className="tech-level-badge" aria-label={`Level: ${skill.level}`}>
                        <span className="tech-level-dot" />
                        <span>{skill.level}</span>
                      </div>
                    )}
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
