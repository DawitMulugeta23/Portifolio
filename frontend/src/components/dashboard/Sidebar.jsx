import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Code2,
  FileBadge,
  FolderKanban,
  Home,
  Lightbulb,
  Mail,
  Menu,
  Moon,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { FaGithub, FaLinkedin, FaTelegramPlane } from "react-icons/fa";
import demLogo from "../../assets/nightbreach_gui_assets/branding/dem_logo.png";
import sidebarMountains from "../../assets/nightbreach_gui_assets/decorative/sidebar_mountains.png";
import cybersecurityIcon from "../../assets/nightbreach_gui_assets/skills/cybersecurity_icon.png";
import { setActiveSection, toggleDarkMode } from "../../features/navSlice";
import { navigationItems, socialLinks } from "../../data";

const navigationIcons = {
  home: Home,
  about: UserRound,
  skills: Code2,
  projects: FolderKanban,
  experience: BriefcaseBusiness,
  certifications: FileBadge,
  interests: Lightbulb,
  contact: Mail,
};

const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  telegram: FaTelegramPlane,
};

function SocialLinks({ compact = false }) {
  return (
    <div className={`social-links ${compact ? "social-links-compact" : ""}`}>
      {socialLinks.map((social) => {
        const Icon = socialIcons[social.icon];
        return (
          <a
            key={social.name}
            className="social-link"
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.name}
            title={social.name}
          >
            <Icon size={17} aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}

function ThemeButton() {
  const { darkMode } = useSelector((state) => state.nav);
  const dispatch = useDispatch();
  const ThemeIcon = darkMode ? Sun : Moon;

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={() => dispatch(toggleDarkMode())}
      role="switch"
      aria-checked={darkMode}
      aria-label="Dark mode"
      title={`Turn ${darkMode ? "off" : "on"} dark mode`}
    >
      <Sun size={16} aria-hidden="true" />
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb">
          <ThemeIcon size={13} aria-hidden="true" />
        </span>
      </span>
      <Moon size={15} aria-hidden="true" />
    </button>
  );
}

export default function Sidebar() {
  const activeSection = useSelector((state) => state.nav.activeSection);
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = navigationItems
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return undefined;

    const updateActiveSection = () => {
      const marker = window.innerHeight * 0.3;
      const current = sections
        .map((section) => ({ section, bounds: section.getBoundingClientRect() }))
        .filter(({ bounds }) => bounds.top <= marker && bounds.bottom > marker)
        .sort((a, b) => b.bounds.top - a.bounds.top)[0];
      if (current) dispatch(setActiveSection(current.section.id));
    };

    const observer = new IntersectionObserver(
      updateActiveSection,
      { rootMargin: "-15% 0px -65% 0px", threshold: [0, 0.1, 0.4] },
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActiveSection);
    };
  }, [dispatch]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navigate = (id) => {
    setMenuOpen(false);
    dispatch(setActiveSection(id));
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const renderLinks = () =>
    navigationItems.map((item) => {
      const Icon = navigationIcons[item.icon];
      const isActive = activeSection === item.id;
      return (
        <button
          className={`sidebar-nav-link ${isActive ? "is-active" : ""}`}
          key={item.id}
          type="button"
          onClick={() => navigate(item.id)}
          aria-current={isActive ? "location" : undefined}
        >
          <Icon size={18} strokeWidth={2} aria-hidden="true" />
          <span>{item.label}</span>
          {isActive && <span className="nav-active-mark" aria-hidden="true" />}
        </button>
      );
    });

  return (
    <>
      <header className="mobile-header">
        <button
          className="mobile-brand"
          type="button"
          onClick={() => navigate("home")}
          aria-label="Go to home"
        >
          <img src={demLogo} alt="DEM monogram" />
          <span>Dawit Mulugeta</span>
        </button>
        <div className="mobile-header-actions">
          <ThemeButton />
          <button
            className="mobile-menu-button"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="portfolio-sidebar"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <button
          className="mobile-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        id="portfolio-sidebar"
        className={`portfolio-sidebar ${menuOpen ? "mobile-sidebar-open" : ""}`}
        aria-label="Portfolio navigation"
      >
        <div className="sidebar-identity">
          <button
            className="sidebar-brand-button"
            type="button"
            onClick={() => navigate("home")}
            aria-label="Go to home"
          >
            <img className="sidebar-logo" src={demLogo} alt="DEM monogram" />
          </button>
          <h1>Dawit Mulugeta</h1>
          <p>Developer &amp; Cybersecurity Enthusiast</p>
        </div>

        <nav className="sidebar-navigation" aria-label="Main navigation">
          {renderLinks()}
        </nav>

        <div className="sidebar-social-area">
          <ThemeButton />
          <SocialLinks compact />
        </div>

        <div className="sidebar-motto">
          <div
            className="sidebar-motto-art"
            style={{ backgroundImage: `url(${sidebarMountains})` }}
            role="img"
            aria-label="Mountain landscape"
          />
          <div className="sidebar-motto-shade" />
          <div className="sidebar-motto-content">
            <div className="motto-shield" aria-hidden="true">
              <img src={cybersecurityIcon} alt="" loading="lazy" />
            </div>
            <p>Build <span>•</span> Secure <span>•</span> Innovate Together</p>
          </div>
        </div>
      </aside>
    </>
  );
}

export { SocialLinks };
