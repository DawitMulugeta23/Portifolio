import { FaGithub, FaLinkedin, FaTelegramPlane } from "react-icons/fa";
import { socialLinks } from "../../data";

const socialIcons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  telegram: FaTelegramPlane,
};

export default function SocialLinks({ className = "", size = 17, showLabels = false }) {
  return (
    <div className={`social-links-row ${className}`}>
      {socialLinks.map((social) => {
        const Icon = socialIcons[social.icon];
        return (
          <a
            key={social.name}
            className={`social-pill ${showLabels ? "has-label" : ""}`}
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.name}
            title={social.name}
            data-cursor="interactive"
            data-cursor-label="OPEN"
          >
            <Icon size={size} aria-hidden="true" />
            {showLabels && <span>{social.name}</span>}
          </a>
        );
      })}
    </div>
  );
}
