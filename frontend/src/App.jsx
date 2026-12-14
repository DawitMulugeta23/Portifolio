import "./App.css";
import { useEffect, useMemo } from "react";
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
import HeroHeritageSocBg from "./components/dashboard/HeroHeritageSocBg";
import Navbar from "./components/dashboard/Navbar";
import Projects from "./components/dashboard/Projects";
import Skills from "./components/dashboard/Skills";
import CustomCursor from "./components/ui/CustomCursor";
import {
  CV_FALLBACK_URL,
  PROFILE_FALLBACK_URL,
  featuredCertifications,
  featuredProjects,
  skillGroups,
} from "./data";
import useMediaCapabilities from "./hooks/useMediaCapabilities";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const isDark = useSelector((state) => state.nav.darkMode);
  const { isFinePointer, prefersReducedMotion } = useMediaCapabilities();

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

  const totalSkillsCount = useMemo(
    () => skillGroups.reduce((sum, group) => sum + group.skills.length, 0),
    [],
  );

  return (
    <div className={`app-shell ${isDark ? "theme-dark" : "theme-light"}`}>
      <UniverseBackground isDark={isDark} />
      <HeroHeritageSocBg />
      <CustomCursor enabled={isFinePointer && !prefersReducedMotion} />
      <ScrollProgress />
      <Navbar cvUrl={CV_FALLBACK_URL} />

      <div className="page-frame">
        <Hero isDark={isDark} workStatus cvUrl={CV_FALLBACK_URL} />

        <main className="portfolio-main" aria-label="Portfolio content">
          <About
            profileImage={PROFILE_FALLBACK_URL}
            projectsCount={featuredProjects.length}
            skillsCount={totalSkillsCount}
            certificatesCount={featuredCertifications.length}
          />
          <Skills />
          <Projects />
          <div className="dual-section-band">
            <Experience />
            <Certifications />
          </div>
          <Contact workStatus />
        </main>

        <Footer />
      </div>
    </div>
  );
}
