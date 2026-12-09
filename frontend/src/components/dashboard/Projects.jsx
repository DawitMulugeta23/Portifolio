import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, LockKeyhole, FolderOpen } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { featuredProjects } from "../../data";
import ecommerceImage from "../../assets/ecommerce.png";
import hrmsImage from "../../assets/hrms.jpg";
import examImage from "../../assets/images.jpg";
import videoPostImage from "../../assets/images.png";
import nightBreachImage from "../../assets/night.png";
import SectionHeading from "./SectionHeading";

const priority = ["nightbreach"];
const normalized = (text = "") => text.toLowerCase().replace(/[^a-z0-9]/g, "");

function getSeedProject(title = "") {
  const key = priority.find((name) => normalized(title).includes(name));
  return featuredProjects.find(
    (project) => normalized(project.title) === key,
  );
}

function getLocalProjectBanner(title = "") {
  const name = normalized(title);
  if (name.includes("nightbreach")) return nightBreachImage;
  if (name.includes("ecommerce") || name.includes("ecommerce")) return ecommerceImage;
  if (name.includes("tkinter") || name.includes("hrms")) return hrmsImage;
  if (name.includes("exam")) return examImage;
  if (name.includes("videopost") || name.includes("video")) return videoPostImage;
  return "";
}

function ProjectBanner({ project }) {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const bannerImages = Array.isArray(project.banner) ? project.banner : null;
  const customImage = project.image && project.image !== "#" ? project.image : null;
  const fallbackImage =
    getLocalProjectBanner(project.title) ||
    (typeof project.banner === "string" && project.banner !== "#"
      ? project.banner
      : "");
  const banner = bannerImages?.[currentBannerIndex] || fallbackImage || customImage;
  const bannerType = project.bannerType || getSeedProject(project.title)?.bannerType;

  useEffect(() => {
    if (!bannerImages || bannerImages.length < 2) {
      setCurrentBannerIndex(0);
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setCurrentBannerIndex((index) => (index + 1) % bannerImages.length);
    }, 20_000);

    return () => window.clearInterval(intervalId);
  }, [bannerImages]);

  if (bannerType === "lock" && !banner) {
    return (
      <div className="project-banner project-banner-lock">
        <div className="code-pattern" aria-hidden="true">
          01011010 00101101 101001
          <br />
          &lt;secure data /&gt; 011010
          <br />
          encrypt(); protect(); verify();
        </div>
        <LockKeyhole size={57} strokeWidth={1.3} aria-hidden="true" />
      </div>
    );
  }

  if (bannerType === "cybersecurity" && !customImage) {
    return (
      <div className="project-banner project-banner-cyber">
        {banner && (
          <img
            src={banner}
            alt="Cybersecurity shield icon"
            loading="lazy"
            className="project-banner-shield"
          />
        )}
        <span className="project-banner-orbit" aria-hidden="true" />
      </div>
    );
  }

  if (banner) {
    return (
      <div className={`project-banner ${bannerType === "cloud" ? "project-banner-cloud" : ""}`}>
        <img
          src={banner}
          alt={`${project.title} project banner`}
          loading="lazy"
          className="project-banner-image"
          onError={(event) => {
            if (fallbackImage && !event.currentTarget.dataset.fallbackApplied) {
              event.currentTarget.dataset.fallbackApplied = "true";
              event.currentTarget.src = fallbackImage;
            } else {
              event.currentTarget.hidden = true;
            }
          }}
        />
        {bannerType === "cloud" && (
          <span className="project-banner-glow" aria-hidden="true" />
        )}
      </div>
    );
  }

  return (
    <div className="project-banner project-banner-lock">
      <div className="code-pattern" aria-hidden="true">
        {project.title || "Project"}
      </div>
      <FolderOpen size={57} strokeWidth={1.3} aria-hidden="true" />
    </div>
  );
}

function ProjectCard({ project }) {
  const tags = Array.isArray(project.tech)
    ? project.tech
    : (project.tech || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const githubUrl =
    project.githubUrl ||
    project.github ||
    (project.link && project.link !== "#" ? project.link : "");
  const liveUrl = project.liveUrl || project.demoUrl || project.demo || "";

  return (
    <article className="featured-project-card">
      <ProjectBanner project={project} />
      <div className="featured-project-body">
        <div className="featured-project-title-line">
          <h3>{project.title || "Untitled project"}</h3>
          <span className="project-status-dot" aria-label="Featured project" />
        </div>
        <p>{project.desc || "A software project built with a focus on practical solutions."}</p>
        <div className="project-tech-tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="project-actions">
          {liveUrl ? (
            <a className="project-live-link" href={liveUrl} target="_blank" rel="noreferrer">
              Live Demo <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="project-live-link is-disabled" aria-disabled="true">
              Live Demo <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          )}
          {githubUrl ? (
            <a className="project-github-link" href={githubUrl} target="_blank" rel="noreferrer">
              <FaGithub size={15} aria-hidden="true" /> GitHub
            </a>
          ) : (
            <span className="project-github-link is-disabled" aria-disabled="true">
              <FaGithub size={15} aria-hidden="true" /> GitHub
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const orderedProjects = useMemo(
    () =>
      [...featuredProjects].sort((a, b) => {
        const getPriority = (title) => {
          const index = priority.findIndex((key) => normalized(title).includes(key));
          return index < 0 ? priority.length : index;
        };
        return getPriority(a.title) - getPriority(b.title);
      }),
    [],
  );

  return (
    <motion.section
      className="portfolio-section projects-section"
      id="projects"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.5 }}
    >
      <SectionHeading
        icon={FolderOpen}
        title="Featured Projects"
        subtitle="Real-world projects showcasing my skills and creativity"
        action={
          <a
            className="section-action-link"
            href="https://github.com/DawitMulugeta23"
            target="_blank"
            rel="noreferrer"
          >
            View All Projects <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        }
      />
      <div className="featured-project-grid">
        {orderedProjects.length ? (
          orderedProjects.map((project, index) => (
            <ProjectCard key={project._id || `${project.title}-${index}`} project={project} />
          ))
        ) : (
          <p className="empty-section-state">No projects have been added yet.</p>
        )}
      </div>
    </motion.section>
  );
}
