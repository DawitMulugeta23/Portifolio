import "./App.css";
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import ScrollProgress from "./components/ScrollProgress";
import UniverseBackground from "./components/3d/universe/UniverseBackground";
import About from "./components/dashboard/About";
import Certifications from "./components/dashboard/Certifications";
import Contact from "./components/dashboard/Contact";
import Experience from "./components/dashboard/Experience";
import Footer from "./components/dashboard/Footer";
import Hero from "./components/dashboard/Hero";
import Navbar from "./components/dashboard/Navbar";
import Projects from "./components/dashboard/Projects";
import Skills from "./components/dashboard/Skills";
import CustomCursor from "./components/ui/CustomCursor";
import {
  CV_FALLBACK_URL,
  PROFILE_FALLBACK_URL,
  REMOVED_VISIBLE_SKILLS,
  featuredCertifications,
  featuredProjects,
  skillGroups,
} from "./data";
import useMediaCapabilities from "./hooks/useMediaCapabilities";
import {
  certificatesAPI,
  projectsAPI,
  settingsAPI,
  skillsAPI,
} from "./services/api";

gsap.registerPlugin(ScrollTrigger);

const AdminPanel = lazy(() => import("./components/AdminPanel"));

function getNormalizedRoute() {
  if (typeof window === "undefined") return "/";
  const hash = window.location.hash || "";
  if (hash.startsWith("#/")) {
    return hash.slice(1).split("?")[0].replace(/\/+$/, "") || "/";
  }
  const path = window.location.pathname || "/";
  if (path.endsWith("/love") || path.endsWith("/admin")) {
    return path.slice(path.lastIndexOf("/"));
  }
  return "/";
}

function MainApp({
  isDark,
  workStatus,
  cvUrl,
  profileImage,
  adminPath,
  apiProjects,
  apiSkills,
  apiCertificates,
}) {
  const { isFinePointer, prefersReducedMotion } = useMediaCapabilities();

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.utils.toArray(".portfolio-section .section-header-block").forEach((header) => {
        gsap.from(header, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: header,
            start: "top 86%",
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const totalSkillsCount = useMemo(() => {
    const normalize = (v = "") => v.toLowerCase().replace(/[^a-z0-9]/g, "");
    const names = new Set();
    skillGroups.forEach((g) => g.skills.forEach((s) => names.add(normalize(s.name))));
    if (Array.isArray(apiSkills)) {
      apiSkills.forEach((s) => {
        if (!s?.name) return;
        const key = normalize(s.name);
        if (!REMOVED_VISIBLE_SKILLS.has(key)) names.add(key);
      });
    }
    return names.size;
  }, [apiSkills]);

  const totalProjectsCount = Math.max(featuredProjects.length, apiProjects.length || 0);
  const totalCertsCount = Math.max(
    featuredCertifications.length,
    apiCertificates.length || 0,
  );

  return (
    <div className={`app-shell ${isDark ? "theme-dark" : "theme-light"}`}>
      <UniverseBackground isDark={isDark} />
      <CustomCursor enabled={isFinePointer && !prefersReducedMotion} />
      <ScrollProgress />
      <Navbar cvUrl={cvUrl} />

      <div className="page-frame">
        <Hero isDark={isDark} workStatus={workStatus} cvUrl={cvUrl} />

        <main className="portfolio-main" aria-label="Portfolio content">
          <About
            profileImage={profileImage}
            projectsCount={totalProjectsCount}
            skillsCount={totalSkillsCount}
            certificatesCount={totalCertsCount}
          />
          <Skills apiSkills={apiSkills} />
          <Projects apiProjects={apiProjects} />
          <div className="dual-section-band">
            <Experience />
            <Certifications apiCertificates={apiCertificates} />
          </div>
          <Contact workStatus={workStatus} />
        </main>

        <Footer adminPath={adminPath} />
      </div>
    </div>
  );
}

export default function App() {
  const isDark = useSelector((state) => state.nav.darkMode);
  const [route, setRoute] = useState(getNormalizedRoute);
  const [adminPath, setAdminPath] = useState("love");
  const [workStatus, setWorkStatus] = useState(true);
  const [cvUrl, setCvUrl] = useState(CV_FALLBACK_URL);
  const [profileImage, setProfileImage] = useState(PROFILE_FALLBACK_URL);
  const [apiProjects, setApiProjects] = useState([]);
  const [apiSkills, setApiSkills] = useState([]);
  const [apiCertificates, setApiCertificates] = useState([]);

  useEffect(() => {
    const theme = isDark ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const syncRoute = () => setRoute(getNormalizedRoute());
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  const loadRemoteData = useCallback(async () => {
    const [statusRes, cvRes, profRes, pathRes, projRes, skillRes, certRes] =
      await Promise.allSettled([
        settingsAPI.getWorkStatus(),
        settingsAPI.getCV(),
        settingsAPI.getProfileImage(),
        settingsAPI.getAdminPath(),
        projectsAPI.getAll(),
        skillsAPI.getAll(),
        certificatesAPI.getAll(),
      ]);

    if (statusRes.status === "fulfilled" && statusRes.value) {
      setWorkStatus(Boolean(statusRes.value.workStatus));
    }
    if (cvRes.status === "fulfilled" && cvRes.value?.cvUrl) {
      const val = cvRes.value.cvUrl;
      if (val.startsWith("http")) setCvUrl(val);
    }
    if (profRes.status === "fulfilled" && profRes.value?.profileImage) {
      const val = profRes.value.profileImage;
      if (val.startsWith("http")) setProfileImage(val);
    }
    if (pathRes.status === "fulfilled" && pathRes.value?.adminPath) {
      setAdminPath(pathRes.value.adminPath);
    }
    if (projRes.status === "fulfilled" && Array.isArray(projRes.value)) {
      setApiProjects(projRes.value);
    }
    if (skillRes.status === "fulfilled" && Array.isArray(skillRes.value)) {
      setApiSkills(skillRes.value);
    }
    if (certRes.status === "fulfilled" && Array.isArray(certRes.value)) {
      setApiCertificates(certRes.value);
    }
  }, []);

  useEffect(() => {
    loadRemoteData();
  }, [loadRemoteData]);

  const isAdminRoute =
    route === "/love" ||
    route === "/admin" ||
    (adminPath && route === `/${adminPath}`);

  if (isAdminRoute) {
    return (
      <div className={`app-shell ${isDark ? "theme-dark" : "theme-light"}`}>
        <Suspense
          fallback={
            <div className="admin-loading-screen">
              <p>Loading Admin Console...</p>
            </div>
          }
        >
          <AdminPanel onDataChanged={loadRemoteData} />
        </Suspense>
      </div>
    );
  }

  return (
    <MainApp
      isDark={isDark}
      workStatus={workStatus}
      cvUrl={cvUrl}
      profileImage={profileImage}
      adminPath={adminPath}
      apiProjects={apiProjects}
      apiSkills={apiSkills}
      apiCertificates={apiCertificates}
    />
  );
}
