import { ArrowUp, Lock, Zap } from "lucide-react";
import SocialLinks from "../ui/SocialLinks";

export default function Footer({ adminPath = "love" }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="portfolio-footer">
      <div className="footer-inner">
        <div className="footer-left">
          <p className="footer-copyright">
            @2019E.C Dawit Mulugeta. All rights reserved.
          </p>
          <span className="footer-tagline">
            Built with <Zap size={13} className="footer-zap" aria-hidden="true" /> for a
            resilient digital web.
          </span>
        </div>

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
