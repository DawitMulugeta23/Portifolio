import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Award, Eye, X } from "lucide-react";
import { featuredCertifications } from "../../data";
import funprogImage from "../../assets/funprog.png";
import aiCertificateImage from "../../assets/aicetify.png";
import SectionHeading from "./SectionHeading";

function getLocalImage(title = "") {
  const t = title.toLowerCase();
  if (t.includes("fundamental programming")) return funprogImage;
  if (t.includes("ai certificate") || t.includes("artificial intelligence")) {
    return aiCertificateImage;
  }
  return "";
}

export default function Certifications({ apiCertificates = [] }) {
  const [previewCert, setPreviewCert] = useState(null);

  const certifications = useMemo(() => {
    const byKey = new Map();

    featuredCertifications.forEach((cert) => {
      byKey.set(cert.title.toLowerCase().trim(), cert);
    });

    if (Array.isArray(apiCertificates) && apiCertificates.length > 0) {
      apiCertificates.forEach((cert) => {
        if (!cert?.title) return;
        const key = cert.title.toLowerCase().trim();
        const existing = byKey.get(key);
        byKey.set(key, {
          ...(existing || {}),
          ...cert,
          description: cert.provider || existing?.description || "",
          image: existing?.image || cert.img || getLocalImage(cert.title),
          link:
            (cert.link && cert.link !== "#" ? cert.link : "") ||
            existing?.link ||
            "",
        });
      });
    }

    return Array.from(byKey.values());
  }, [apiCertificates]);

  useEffect(() => {
    if (!previewCert) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setPreviewCert(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [previewCert]);

  return (
    <section className="portfolio-section certifications-section" id="certifications">
      <SectionHeading
        index="05"
        eyebrow="Credentials"
        title="Certifications."
        subtitle="Verified credentials validating foundational engineering and AI coursework."
      />

      <div className="certifications-grid">
        {certifications.map((cert, index) => (
          <motion.article
            key={cert._id || cert.id || `${cert.title}-${index}`}
            className="cert-card"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
          >
            <div
              className="cert-preview-box"
              onClick={() => cert.image && setPreviewCert(cert)}
              role={cert.image ? "button" : undefined}
              tabIndex={cert.image ? 0 : undefined}
              aria-label={cert.image ? `Preview ${cert.title}` : undefined}
              onKeyDown={(event) => {
                if (cert.image && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  setPreviewCert(cert);
                }
              }}
              data-cursor={cert.image ? "interactive" : undefined}
              data-cursor-label={cert.image ? "VIEW" : undefined}
            >
              {cert.image ? (
                <>
                  <img
                    src={cert.image}
                    alt={`${cert.title} certificate`}
                    loading="lazy"
                    className="cert-thumb-img"
                  />
                  <span className="cert-preview-overlay" aria-hidden="true">
                    <Eye size={15} />
                    <span>Inspect</span>
                  </span>
                </>
              ) : (
                <Award size={30} className="cert-fallback-icon" aria-hidden="true" />
              )}
            </div>

            <div className="cert-card-body">
              <div className="cert-card-meta">
                <span className="cert-issuer">{cert.provider || cert.description}</span>
              </div>
              <h3 className="cert-title">{cert.title}</h3>

              <div className="cert-card-actions">
                {cert.image && (
                  <button
                    type="button"
                    className="cert-action-btn"
                    onClick={() => setPreviewCert(cert)}
                    data-cursor="interactive"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                )}
                {cert.link && cert.link !== "#" && (
                  <a
                    href={cert.link}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-verify-link"
                    data-cursor="interactive"
                    data-cursor-label="VERIFY"
                  >
                    <span>Verify Credential</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {previewCert && (
              <motion.div
                className="modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewCert(null)}
                role="dialog"
                aria-modal="true"
                aria-label={`${previewCert.title} certificate preview`}
              >
                <motion.div
                  className="cert-modal-card"
                  initial={{ opacity: 0, scale: 0.97, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 10 }}
                  transition={{ duration: 0.22 }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className="modal-close-btn"
                    onClick={() => setPreviewCert(null)}
                    aria-label="Close certificate preview"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>

                  {previewCert.image && (
                    <div className="cert-modal-image-wrap">
                      <img
                        src={previewCert.image}
                        alt={`${previewCert.title} certificate`}
                        className="cert-modal-image"
                      />
                    </div>
                  )}

                  <div className="cert-modal-footer">
                    <div>
                      <span className="cert-issuer">
                        {previewCert.provider || previewCert.description}
                      </span>
                      <h3>{previewCert.title}</h3>
                    </div>
                    {previewCert.link && previewCert.link !== "#" && (
                      <a
                        href={previewCert.link}
                        target="_blank"
                        rel="noreferrer"
                        className="project-action-live"
                      >
                        <span>Verify Official Link</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
