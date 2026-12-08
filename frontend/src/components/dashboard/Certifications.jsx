import { motion } from "framer-motion";
import { Award, Trophy } from "lucide-react";
import { featuredCertifications } from "../../data";
import funprogImage from "../../assets/funprog.png";
import aiCertificateImage from "../../assets/aicetify.png";
import SectionHeading from "./SectionHeading";

function getLocalCertificateImage(title = "") {
  const normalizedTitle = title.toLowerCase();
  if (normalizedTitle.includes("fundamental programming")) return funprogImage;
  if (
    normalizedTitle.includes("ai certificate") ||
    normalizedTitle.includes("artificial intelligence")
  ) return aiCertificateImage;
  return "";
}

const certifications = featuredCertifications.map((certificate) => ({
  ...certificate,
  image: getLocalCertificateImage(certificate.title),
}));

export default function Certifications() {
  return (
    <motion.section
      className="portfolio-section certifications-section"
      id="certifications"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: 0.05 }}
    >
      <SectionHeading
        icon={Trophy}
        title="Certifications & Achievements"
        subtitle="Recognitions that validate my skills"
      />
      <div className="certification-list">
        {certifications.map((certificate, index) => {
          const content = (
            <>
              <span className="certification-icon">
                {certificate.image ? (
                  <img
                    src={certificate.image}
                    alt={`${certificate.title} certificate`}
                    loading="lazy"
                  />
                ) : (
                  <Award size={20} aria-hidden="true" />
                )}
              </span>
              <span className="certification-copy">
                <strong>{certificate.title}</strong>
                <small>{certificate.description}</small>
              </span>
              <span className="certification-star" aria-hidden="true">✦</span>
            </>
          );
          return certificate.link ? (
            <a
              className="certification-card"
              href={certificate.link}
              key={certificate.title || index}
              target="_blank"
              rel="noreferrer"
            >
              {content}
            </a>
          ) : (
            <article
              className="certification-card"
              key={certificate.title || index}
            >
              {content}
            </article>
          );
        })}
      </div>
    </motion.section>
  );
}
