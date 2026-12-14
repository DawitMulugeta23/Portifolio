import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, CodeXml, Database, Monitor, Server, Workflow } from "lucide-react";
import { REMOVED_VISIBLE_SKILLS, skillGroups } from "../../data";
import SectionHeading from "./SectionHeading";

const groupIcons = {
  languages: CodeXml,
  frontend: Monitor,
  backend: Server,
  databases: Database,
  tools: Workflow,
};

const normalize = (value = "") => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function classifyCategory(skill, seedIndex) {
  const matched = seedIndex.get(normalize(skill.name));
  if (matched) return matched;

  const cat = (skill.category || "").toLowerCase();
  if (cat.includes("language") || cat.includes("program")) return "languages";
  if (cat.includes("front") || cat.includes("css") || cat.includes("html")) return "frontend";
  if (cat.includes("back") || cat.includes("api") || cat.includes("net")) return "backend";
  if (cat.includes("data") || cat.includes("sql") || cat.includes("mongo")) return "databases";
  return "tools";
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
        seedMeta.set(key, {
          ...skill,
          groupId: group.id,
          groupName: group.name,
          accent: group.accent,
        });
      });
    });

    const merged = new Map(seedMeta);

    if (Array.isArray(apiSkills) && apiSkills.length > 0) {
      apiSkills.forEach((item) => {
        if (!item?.name) return;
        const key = normalize(item.name);
        if (REMOVED_VISIBLE_SKILLS.has(key)) return;

        const existing = merged.get(key);
        const groupId = classifyCategory(item, seedIndex);
        const groupObj = skillGroups.find((g) => g.id === groupId) || skillGroups[0];
        merged.set(key, {
          ...(existing || {}),
          _id: item._id,
          name: existing?.name || item.name,
          groupId,
          groupName: groupObj.name,
          accent: groupObj.accent,
        });
      });
    }

    const list = Array.from(merged.values()).filter(
      (item) => !REMOVED_VISIBLE_SKILLS.has(normalize(item.name)),
    );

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
        eyebrow="Technology Stack"
        title="Languages, frameworks, and data systems."
        subtitle="Core technologies I work with across backend services, databases, interfaces, and deployment tooling."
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
          <span>All</span>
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

      <motion.div layout className="skills-editorial-grid">
        <AnimatePresence mode="popLayout">
          {visibleSkills.map((skill) => {
            const Icon = skill.Icon;
            return (
              <motion.article
                key={skill._id || skill.name}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="skill-editorial-cell"
                style={{ "--skill-accent": skill.accent || "#3b82f6" }}
              >
                <div className="skill-cell-icon">
                  {skill.image ? (
                    <img
                      src={skill.image}
                      alt={`${skill.name} icon`}
                      loading="lazy"
                    />
                  ) : Icon ? (
                    <Icon
                      size={28}
                      color={skill.color || "#60a5fa"}
                      aria-hidden="true"
                    />
                  ) : (
                    <Code2 size={26} aria-hidden="true" />
                  )}
                </div>

                <div className="skill-cell-meta">
                  <h3 className="skill-cell-name">{skill.name}</h3>
                  <span className="skill-cell-category">{skill.groupName}</span>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
