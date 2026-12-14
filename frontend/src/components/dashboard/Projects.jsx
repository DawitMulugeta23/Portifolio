import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { featuredProjects } from "../../data";
import ecommerceImage from "../../assets/ecommerce.png";
import hrmsImage from "../../assets/hrms.jpg";
import examImage from "../../assets/images.jpg";
import videoPostImage from "../../assets/images.png";
import nightBreachImage from "../../assets/night.png";
import SectionHeading from "./SectionHeading";

const normalized = (text = "") => text.toLowerCase().replace(/[^a-z0-9]/g, "");

function getFallbackAsset(title = "") {
  const key = normalized(title);
  if (key.includes("nightbreach")) return { banner: nightBreachImage, bannerType: "emblem" };
  if (key.includes("ecommerce")) return { banner: ecommerceImage, bannerType: "screenshot" };
  if (key.includes("tkinter") || key.includes("hrms")) return { banner: hrmsImage, bannerType: "emblem" };
  if (key.includes("exam")) return { banner: examImage, bannerType: "emblem" };
  if (key.includes("video")) return { banner: videoPostImage, bannerType: "emblem" };
  return { banner: "", bannerType: "emblem" };
}

function getFilterGroup(category = "") {
  const c = category.toLowerCase();
  if (c.includes("security")) return "Security";
  if (c.includes("full-stack") || c.includes("web")) return "Full-Stack";
  return "Systems";
}

function ProjectPreview({ project, interactive = true }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slides = useMemo(() => {
    if (Array.isArray(project.banner)) return project.banner.filter(Boolean);
    if (project.image && project.image !== "#") return [project.image];
    if (typeof project.banner === "string" && project.banner && project.banner !== "#") {
      return [project.banner];
    }
    const fallback = getFallbackAsset(project.title);
    return fallback.banner ? [fallback.banner] : [];
  }, [project]);

  const bannerType =
    project.bannerType || getFallbackAsset(project.title).bannerType || "screenshot";

  useEffect(() => {
    if (slides.length < 2) {
      setSlideIndex(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides]);

  const currentSlide = slides[slideIndex] || "";

  const prevSlide = (event) => {
    event.stopPropagation();
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = (event) => {
    event.stopPropagation();
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  if (bannerType === "emblem" || !currentSlide) {
    return (
      <div className="project-visual-stage is-emblem">
        <div className="project-emblem-shell">
          {currentSlide ? (
            <img
              src={currentSlide}
              alt={`${project.title} preview`}
              loading="lazy"
              className="project-emblem-img"
            />
          ) : (
            <Layers size={42} className="project-emblem-fallback" aria-hidden="true" />
          )}
        </div>
        <span className="project-stage-caption">
          {project.role || project.category || "Software Architecture"}
        </span>
      </div>
    );
  }

  return (
    <div className="project-visual-stage is-screenshot">
      <AnimatePresence mode="wait">
        <motion.img
          key={currentSlide}
          src={currentSlide}
          alt={`${project.title} screenshot`}
          loading="lazy"
          className="project-screenshot-img"
          initial={{ opacity: 0.4, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.35 }}
        />
      </AnimatePresence>

      {interactive && slides.length > 1 && (
        <div className="project-slide-controls">
          <button
            type="button"
            className="project-slide-btn"
            onClick={prevSlide}
            aria-label="Previous preview"
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <span className="project-slide-dots" aria-hidden="true">
            {slides.map((_, idx) => (
              <span
                key={idx}
                className={`project-slide-dot ${idx === slideIndex ? "is-active" : ""}`}
              />
            ))}
          </span>
          <button
            type="button"
            className="project-slide-btn"
            onClick={nextSlide}
            aria-label="Next preview"
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const FILTER_OPTIONS = ["All", "Full-Stack", "Security", "Systems", "Live Demo"];

export default function Projects({ apiProjects = [] }) {
  const [filter, setFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = useMemo(() => {
    const byKey = new Map();

    featuredProjects.forEach((proj) => {
      byKey.set(normalized(proj.title), proj);
    });

    if (Array.isArray(apiProjects) && apiProjects.length > 0) {
      apiProjects.forEach((proj) => {
        if (!proj?.title) return;
        const key = normalized(proj.title);
        const existing = byKey.get(key);
        byKey.set(key, {
          ...(existing || {}),
          ...proj,
          githubUrl:
            existing?.githubUrl ||
            (proj.link && proj.link !== "#" ? proj.link : ""),
          liveUrl: existing?.liveUrl || proj.liveUrl || "",
          category: existing?.category || "Software System",
          index: existing?.index || String(byKey.size + 1).padStart(2, "0"),
        });
      });
    }

    return Array.from(byKey.values());
  }, [apiProjects]);

  const filteredProjects = useMemo(() => {
    if (filter === "All") return projects;
    if (filter === "Live Demo") return projects.filter((p) => Boolean(p.liveUrl));
    return projects.filter((p) => getFilterGroup(p.category) === filter);
  }, [projects, filter]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelectedProject(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject]);

  return (
    <section className="portfolio-section projects-section" id="projects">
      <SectionHeading
        index="03"
        eyebrow="Selected Works"
        title="Projects & engineering case studies."
        subtitle="Production-oriented applications built with Node.js, FastAPI, React, MongoDB, Java, and MySQL."
        action={
          <a
            href="https://github.com/DawitMulugeta23"
            target="_blank"
            rel="noreferrer"
            className="btn-inline-link"
            data-cursor="interactive"
            data-cursor-label="GITHUB"
          >
            <FaGithub size={15} aria-hidden="true" />
            <span>GitHub Profile</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        }
      />

      <div className="projects-filter-bar" role="tablist" aria-label="Filter projects">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={filter === option}
            className={`filter-pill ${filter === option ? "is-active" : ""}`}
            onClick={() => setFilter(option)}
            data-cursor="interactive"
          >
            <span>{option}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="projects-editorial-list">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project, idx) => {
            const tags = Array.isArray(project.tech)
              ? project.tech
              : (project.tech || "")
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean);
            const githubUrl =
              project.githubUrl ||
              (project.link && project.link !== "#" ? project.link : "");
            const isReversed = idx % 2 === 1;

            return (
              <motion.article
                key={project._id || project.id || project.title}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.28 }}
                className={`project-case-row ${isReversed ? "is-reversed" : ""}`}
                data-cursor="project"
                data-cursor-label="VIEW"
              >
                <div
                  className="project-case-media"
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${project.title} details`}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                >
                  <ProjectPreview project={project} />
                </div>

                <div className="project-case-body">
                  <div className="project-card-meta">
                    <span className="project-index">
                      {project.index || String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="project-category-pill">
                      {project.category || "Software"}
                    </span>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent-violet/40 bg-accent-violet/10 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-accent-violet">
                        <Sparkles size={11} aria-hidden="true" />
                        Featured
                      </span>
                    )}
                    {project.role && (
                      <span className="project-role-label">{project.role}</span>
                    )}
                  </div>

                  <h3 className="project-case-title">{project.title}</h3>
                  <p className="project-case-desc">{project.desc}</p>

                  {project.architecture && (
                    <p className="text-xs leading-relaxed text-ink-quiet">
                      {project.architecture}
                    </p>
                  )}

                  <div className="project-tech-list">
                    {tags.map((tag) => (
                      <span className="project-tech-chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="project-card-actions">
                    <button
                      type="button"
                      className="project-action-details"
                      onClick={() => setSelectedProject(project)}
                      data-cursor="interactive"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="project-action-live"
                        data-cursor="interactive"
                        data-cursor-label="LIVE"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    )}

                    {githubUrl && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="project-action-github"
                        data-cursor="interactive"
                        data-cursor-label="CODE"
                      >
                        <FaGithub size={15} aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                className="modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedProject(null)}
                role="dialog"
                aria-modal="true"
                aria-label={`${selectedProject.title} case study`}
              >
                <motion.div
                  className="project-modal-card"
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ duration: 0.22 }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className="modal-close-btn"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>

                  <ProjectPreview project={selectedProject} interactive />

                  <div className="project-modal-body">
                    <div className="project-card-meta">
                      <span className="project-index">{selectedProject.index || "01"}</span>
                      <span className="project-category-pill">
                        {selectedProject.role || selectedProject.category || "Project"}
                      </span>
                    </div>

                    <h3>{selectedProject.title}</h3>
                    <p className="project-modal-desc">{selectedProject.desc}</p>

                    {selectedProject.architecture && (
                      <div className="rounded-xl border border-line bg-surface p-4">
                        <span className="font-mono text-[10.5px] uppercase tracking-widest text-electric">
                          Architecture
                        </span>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {selectedProject.architecture}
                        </p>
                      </div>
                    )}

                    {Array.isArray(selectedProject.highlights) &&
                      selectedProject.highlights.length > 0 && (
                        <ul className="project-modal-highlights">
                          {selectedProject.highlights.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}

                    <div className="project-tech-list">
                      {(Array.isArray(selectedProject.tech)
                        ? selectedProject.tech
                        : (selectedProject.tech || "")
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean)
                      ).map((tag) => (
                        <span className="project-tech-chip" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="project-card-actions">
                      {selectedProject.liveUrl && (
                        <a
                          href={selectedProject.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="project-action-live"
                        >
                          <ExternalLink size={15} aria-hidden="true" />
                          <span>Open Live Deployment</span>
                        </a>
                      )}
                      {(selectedProject.githubUrl ||
                        (selectedProject.link && selectedProject.link !== "#")) && (
                        <a
                          href={selectedProject.githubUrl || selectedProject.link}
                          target="_blank"
                          rel="noreferrer"
                          className="project-action-github"
                        >
                          <FaGithub size={15} aria-hidden="true" />
                          <span>View Source on GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
