import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { projectsAPI } from "../services/api";

import ecommerceImage from "../assets/ecommerce.png";
import hrmsImage from "../assets/hrms.jpg";
import examImage from "../assets/images.jpg";
import videoPostImage from "../assets/images.png";
import nightBreachImage from "../assets/night.png";

import nightBreachIcon from "../assets/nightbreach_gui_assets/projects/nightbreach_dragon_icon.png";
import phishGuardIcon from "../assets/nightbreach_gui_assets/projects/phishguard_android_icon.png";
import secureVaultIcon from "../assets/nightbreach_gui_assets/projects/securevault_shield_icon.png";


const getProjectIcon = (title = "") => {
  const name = title.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (name.includes("nightbreach")) return nightBreachIcon;
  if (name.includes("phishguard")) return phishGuardIcon;
  if (name.includes("securevault")) return secureVaultIcon;

  return null;
};

const getLocalProjectImage = (title = "") => {
  const name = title.toLowerCase();

  if (name.includes("nightbreach") || name.includes("night breach")) {
    return nightBreachImage;
  }

  if (name.includes("ecommerce") || name.includes("e-commerce")) {
    return ecommerceImage;
  }

  if (
    name.includes("tkinter") ||
    name.includes("hrms") ||
    name.includes("human resource")
  ) {
    return hrmsImage;
  }

  if (name.includes("exam")) {
    return examImage;
  }

  if (name.includes("video post") || name.includes("video-post")) {
    return videoPostImage;
  }

  return null;
};

const ProjectImage = ({ project, imageSrc, onError, featured = false }) => {
  const isDark = useSelector((state) => state.nav.darkMode);

  return (
    <div
      className={`group/image relative w-full overflow-hidden ${
        featured
          ? "h-[220px] sm:h-[260px] lg:h-[300px] lg:self-center"
          : "h-[150px] sm:h-[170px]"
      } ${
        isDark ? "bg-[#111e33]" : "bg-slate-100"
      }`}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={`${project.title} project preview`}
          loading="lazy"
          onError={onError}
          className="h-full w-full object-contain transition-transform duration-700 group-hover/image:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-950">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-mono text-2xl font-black text-blue-300">
              {project.title?.slice(0, 2).toUpperCase() || "P"}
            </div>
            <p className="text-sm font-semibold text-white">
              {project.title}
            </p>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

      <div className="absolute left-5 top-5">
        <span className="rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md">
          {featured ? "Featured project" : "Selected work"}
        </span>
      </div>

      {featured && (
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
              Cybersecurity platform
            </p>
            <p className="mt-1 text-2xl font-black text-white sm:text-3xl">
              NightBreach
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/30 text-xl text-white backdrop-blur-md">
            ↗
          </span>
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const isDark = useSelector((state) => state.nav.darkMode);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const displayedProjects = [...projects].sort((a, b) => {
    const aFeatured = a.title?.toLowerCase().includes("nightbreach");
    const bFeatured = b.title?.toLowerCase().includes("nightbreach");
    return Number(Boolean(bFeatured)) - Number(Boolean(aFeatured));
  });

  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      try {
        const response = await projectsAPI.getAll();

        if (active) {
          setProjects(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error("Error fetching projects:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProjects();

    return () => {
      active = false;
    };
  }, []);

  const theme = isDark
    ? {
        section: "bg-[#080b14] text-white",
        muted: "text-slate-400",
        subtle: "text-slate-500",
        card: "border-white/[0.08] bg-[#101827]",
        divider: "border-white/10",
        tag: "border-blue-400/15 bg-blue-500/10 text-blue-300",
      }
    : {
        section: "bg-[#f5f7fc] text-slate-950",
        muted: "text-slate-600",
        subtle: "text-slate-500",
        card: "border-slate-200 bg-white",
        divider: "border-slate-200",
        tag: "border-blue-100 bg-blue-50 text-blue-700",
      };

  const getImageData = (project) => {
    const localImage = getLocalProjectImage(project.title);
    const imageStatus = failedImages[project._id] || {};
    const databaseImage =
      project.image && project.image !== "#" ? project.image : null;

    if (localImage && !imageStatus.local) {
      return localImage;
    }

    if (databaseImage && !imageStatus.database) {
      return databaseImage;
    }

    return null;
  };

  const handleImageError = (project) => {
    const localImage = getLocalProjectImage(project.title);
    const imageStatus = failedImages[project._id] || {};

    setFailedImages((previous) => ({
      ...previous,
      [project._id]: {
        ...previous[project._id],
        ...(localImage && !imageStatus.local
          ? { local: true }
          : { database: true }),
      },
    }));
  };

  const getTechnologies = (project) =>
    (project.tech || "")
      .split(",")
      .map((technology) => technology.trim())
      .filter(Boolean);

  const renderProjectLink = (project, featured = false) => {
    if (!project.link || project.link === "#") {
      return (
        <span className={`text-xs ${theme.subtle}`}>
          Link unavailable
        </span>
      );
    }

    return (
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition duration-200 hover:-translate-y-0.5 ${
          featured
            ? "bg-blue-600 text-white hover:bg-blue-500"
            : isDark
              ? "border border-white/10 bg-white/[0.04] text-slate-200 hover:border-blue-400/40 hover:text-blue-300"
              : "border border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:text-blue-700"
        }`}
      >
        View source code
        <span aria-hidden="true">↗</span>
      </a>
    );
  };

  if (loading) {
    return (
      <section
        id="projects"
        className={`flex min-h-[450px] items-center justify-center px-6 py-24 ${theme.section}`}
      >
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />
          <p className={`mt-5 text-sm ${theme.muted}`}>
            Loading selected projects...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      className={`relative overflow-hidden px-5 py-24 transition-colors duration-300 sm:px-8 sm:py-28 lg:px-12 ${theme.section}`}
    >
      <div className="pointer-events-none absolute -left-48 top-40 h-[450px] w-[450px] rounded-full bg-blue-600/[0.07] blur-[140px]" />
      <div className="pointer-events-none absolute -right-48 bottom-0 h-[450px] w-[450px] rounded-full bg-violet-600/[0.07] blur-[140px]" />

      <div className="relative mx-auto max-w-[1450px]">
        {/* Section heading */}
        <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-blue-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-blue-500">
                05 / Selected work
              </span>
            </div>

            <h2 className="text-4xl font-black leading-tight tracking-[-0.055em] sm:text-5xl lg:text-7xl">
              Ideas turned
              <span className="block bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">
                into products.
              </span>
            </h2>

            <p className={`mt-6 max-w-2xl text-base leading-8 ${theme.muted}`}>
              A selection of software projects, experiments, and applications
              built through practical development and continuous learning.
            </p>
          </div>

          <a
            href="https://github.com/DawitMulugeta23"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex w-fit items-center gap-3 rounded-xl border px-5 py-4 text-sm font-bold transition hover:-translate-y-1 hover:border-blue-500 hover:text-blue-500 ${theme.card}`}
          >
            Explore GitHub
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {error && (
          <div className="mb-8 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-500">
            Projects could not be loaded from the server. Please try again later.
          </div>
        )}

        {/* Unified project collection */}
        <div className="grid gap-8 md:grid-cols-2">
          {displayedProjects.map((project, index) => (
            <article
              key={project._id || project.title}
              className={`group overflow-hidden rounded-[1.75rem] border transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-2xl ${
                theme.card
              } ${
                isDark ? "hover:shadow-blue-950/20" : "hover:shadow-blue-100"
              } ${
                project.title?.toLowerCase().includes("nightbreach")
                  ? "md:col-span-2"
                  : ""
              }`}
            >
              <div
                className={
                  project.title?.toLowerCase().includes("nightbreach")
                    ? "lg:grid lg:grid-cols-[1.15fr_0.85fr]"
                    : ""
                }
              >
                <ProjectImage
                  project={project}
                  imageSrc={getImageData(project)}
                  onError={() => handleImageError(project)}
                  featured={project.title?.toLowerCase().includes("nightbreach")}
                />

                <div className="p-7 sm:p-9">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-500">
                    Project {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={`text-xs ${theme.subtle}`}>
                    Selected work
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {getProjectIcon(project.title) && (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-blue-500/15 bg-blue-500/[0.07] p-3">
                      <img
                        src={getProjectIcon(project.title)}
                        alt={`${project.title} logo`}
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <h3 className="text-2xl font-black tracking-tight transition-colors group-hover:text-blue-500 sm:text-3xl">
                    {project.title}
                  </h3>
                </div>

                <p className={`mt-4 min-h-[84px] text-sm leading-8 sm:text-base ${theme.muted}`}>
                  {project.desc}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {getTechnologies(project).map((technology) => (
                    <span
                      key={technology}
                      className={`rounded-lg border px-3 py-2 text-[10px] font-bold ${theme.tag}`}
                    >
                      {technology}
                    </span>
                  ))}
                </div>

                <div className={`mt-8 border-t pt-6 ${theme.divider}`}>
                  {renderProjectLink(project)}
                </div>
              </div>
              </div>
            </article>
          ))}
        </div>

        <div className={`mt-16 flex flex-col justify-between gap-4 border-t pt-7 sm:flex-row sm:items-center ${theme.divider}`}>
          <p className={`text-sm ${theme.muted}`}>
            Always learning. Always building. Always improving.
          </p>
          <p className={`text-xs ${theme.subtle}`}>
            Designed & developed by Dawit Mulugeta
          </p>
        </div>
      </div>
    </section>
  );
};

export default Projects;
