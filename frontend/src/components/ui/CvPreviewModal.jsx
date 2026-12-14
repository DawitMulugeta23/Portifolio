import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export default function CvPreviewModal({ open, onClose, cvUrl }) {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Dawit Mulugeta CV full-size preview"
        >
          <motion.div
            className="cv-modal-card"
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cv-modal-header">
              <div>
                <span className="cert-issuer">Curriculum Vitae</span>
                <h3>Dawit Mulugeta — CV</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn cv-modal-close"
                onClick={onClose}
                aria-label="Close CV preview"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="cv-modal-image-wrap">
              <img
                src={cvUrl}
                alt="Dawit Mulugeta Curriculum Vitae"
                className="cv-modal-image"
                draggable={false}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
