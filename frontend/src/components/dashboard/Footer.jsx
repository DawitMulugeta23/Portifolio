import { ArrowUp, Lock, Zap } from "lucide-react";
import demLogo from "../../assets/nightbreach_gui_assets/branding/dem_logo.png";
import { navigationItems } from "../../data";
import SocialLinks from "../ui/SocialLinks";

export default function Footer({ adminPath = "love" }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="portfolio-footer">
      <div className="footer-inner">
        <div className="footer-left">
          <div className="flex items-center gap-2.5">
            <img
              src={demLogo}
              alt="DEM monogram"
              className="h-7 w-7 rounded-md object-contain"
              loading="lazy"
            />
            <span className="font-display text-sm font-bold tracking-tight text-ink">
              DAWIT<span className="text-electric">.</span>
            </span>
          </div>
          <p className="footer-copyright">
            @2019E.C Dawit Mulugeta. All rights reserved.
          </p>
          <span className="footer-tagline">
            Built with <Zap size={13} className="footer-zap" aria-hidden="true" /> for a
            resilient digital web.
          </span>
        </div>

        <nav className="hidden items-center gap-4 lg:flex" aria-label="Footer navigation">
          {navigationItems.slice(1).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="border-0 bg-transparent text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="footer-right">
          <SocialLinks size={16} />
          <a
            href={`#/${adminPath || "love"}`}
            className="footer-admin-link"
            title="Admin Dashboard"
            aria-label="Admin Dashboard"
          >
            <Lock size={13} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="footer-top-btn"
            onClick={scrollToTop}
            aria-label="Back to top"
            data-cursor="interactive"
          >
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
