import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, Moon, Sun, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import demLogo from "../../assets/nightbreach_gui_assets/branding/dem_logo.png";
import { CV_FALLBACK_URL, navigationItems } from "../../data";
import { setActiveSection, toggleDarkMode } from "../../features/navSlice";
import SocialLinks from "../ui/SocialLinks";

function ThemeSwitch() {
  const darkMode = useSelector((state) => state.nav.darkMode);
  const dispatch = useDispatch();

  return (
    <button
      type="button"
      className="nav-theme-switch"
      onClick={() => dispatch(toggleDarkMode())}
      role="switch"
      aria-checked={darkMode}
      aria-label={`Switch to ${darkMode ? "light" : "dark"} theme`}
      title={`Switch to ${darkMode ? "light" : "dark"} mode`}
      data-cursor="interactive"
    >
      <span className="nav-theme-track">
        <span className={`nav-theme-thumb ${darkMode ? "is-dark" : "is-light"}`}>
          {darkMode ? <Moon size={12} aria-hidden="true" /> : <Sun size={12} aria-hidden="true" />}
        </span>
      </span>
    </button>
  );
}

export default function Navbar({ cvUrl = CV_FALLBACK_URL }) {
  const activeSection = useSelector((state) => state.nav.activeSection);
  const dispatch = useDispatch();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navigationItems
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return undefined;

    const updateActive = () => {
      const marker = window.innerHeight * 0.34;
      const matched = sections
        .map((section) => ({ id: section.id, rect: section.getBoundingClientRect() }))
        .filter(({ rect }) => rect.top <= marker && rect.bottom > marker)
        .sort((a, b) => b.rect.top - a.rect.top)[0];
      if (matched) {
        dispatch(setActiveSection(matched.id));
      }
    };

    const observer = new IntersectionObserver(updateActive, {
      rootMargin: "-15% 0px -65% 0px",
      threshold: [0, 0.15, 0.4],
    });

    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActive);
    };
  }, [dispatch]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen]);

  const navigateTo = (id) => {
    setMenuOpen(false);
    dispatch(setActiveSection(id));
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const resolvedCvUrl = cvUrl || CV_FALLBACK_URL;

  return (
    <>
      <header className={`top-navbar ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-menu-open" : ""}`}>
        <div className="top-navbar-inner">
          <button
            type="button"
            className="nav-brand"
            onClick={() => navigateTo("home")}
            aria-label="Dawit Mulugeta — Scroll to top"
            data-cursor="interactive"
          >
            <img src={demLogo} alt="DEM monogram" className="nav-brand-logo" />
            <span className="nav-brand-text">
              <strong>DAWIT</strong>
              <span className="nav-brand-dot" aria-hidden="true">.</span>
              <small>DEV</small>
            </span>
          </button>

          <nav className="nav-links-desktop" aria-label="Primary navigation">
            {navigationItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link-item ${isActive ? "is-active" : ""}`}
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? "location" : undefined}
                  data-cursor="interactive"
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navActivePill"
                      className="nav-link-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="nav-actions">
            <ThemeSwitch />
            <a
              href={resolvedCvUrl}
              download="Dawit-Mulugeta-CV"
              target="_blank"
              rel="noreferrer"
              className="nav-cv-btn"
              data-cursor="interactive"
              data-cursor-label="CV"
            >
              <Download size={14} aria-hidden="true" />
              <span>Download CV</span>
            </a>
            <button
              type="button"
              className="nav-menu-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="responsive-nav-drawer"
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="responsive-nav-drawer"
            className="nav-mobile-overlay"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="nav-mobile-backdrop" onClick={() => setMenuOpen(false)} />
            <div className="nav-mobile-panel">
              <nav className="nav-mobile-links" aria-label="Mobile navigation links">
                {navigationItems.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-mobile-link ${isActive ? "is-active" : ""}`}
                      onClick={() => navigateTo(item.id)}
                      aria-current={isActive ? "location" : undefined}
                    >
                      <span className="nav-mobile-index">0{idx + 1}</span>
                      <span className="nav-mobile-label">{item.label}</span>
                      {isActive && <span className="nav-mobile-dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </nav>

              <div className="nav-mobile-footer">
                <a
                  href={resolvedCvUrl}
                  download="Dawit-Mulugeta-CV"
                  target="_blank"
                  rel="noreferrer"
                  className="nav-mobile-cv"
                  onClick={() => setMenuOpen(false)}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Download CV</span>
                </a>
                <SocialLinks size={18} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
