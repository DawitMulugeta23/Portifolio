import { Zap } from "lucide-react";
import { SocialLinks } from "./Sidebar";

export default function Footer() {
  return (
    <footer className="portfolio-footer">
      <p className="footer-copy">
        @2019E.C Dawit Mulugeta. All rights reserved.
        <span className="footer-divider">|</span>
        Built with <span className="footer-heart">♥</span> and{" "}
        <Zap size={13} className="footer-zap" aria-hidden="true" /> for a better
        digital world.
      </p>
      <div className="footer-follow">
        <span>Follow me:</span>
        <SocialLinks compact />
      </div>
    </footer>
  );
}
