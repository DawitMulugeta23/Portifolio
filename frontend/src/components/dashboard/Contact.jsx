import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { CONTACT_EMAIL, LOCATION } from "../../data";
import { contactAPI } from "../../services/api";
import MagneticButton from "../ui/MagneticButton";
import SocialLinks from "../ui/SocialLinks";
import SectionHeading from "./SectionHeading";

const initialForm = { name: "", email: "", subject: "", message: "" };

export default function Contact({ workStatus = true }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "", showMailto: false });

  const updateForm = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
    if (status.message) {
      setStatus({ type: "", message: "", showMailto: false });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const openMailClient = () => {
    const name = form.name.trim() || "Visitor";
    const email = form.email.trim();
    const subj = form.subject.trim() || `Portfolio inquiry from ${name}`;
    const body = `${form.message.trim()}\n\n— ${name}${email ? ` (${email})` : ""}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  const submitForm = async (event) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim() || `Portfolio contact from ${form.name.trim()}`,
      message: form.message.trim(),
    };

    setSubmitting(true);
    setStatus({ type: "", message: "", showMailto: false });

    try {
      const result = await contactAPI.sendMessage(payload);
      setForm(initialForm);
      setStatus({
        type: "success",
        message:
          result?.message ||
          "Message delivered! Thank you for reaching out — I'll respond soon.",
        showMailto: false,
      });
    } catch {
      openMailClient();
      setStatus({
        type: "success",
        message: `Opened your email app to send directly to ${CONTACT_EMAIL}. You can also copy the email address on the left.`,
        showMailto: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="portfolio-section contact-section" id="contact">
      <div className="contact-stage-card">
        <div className="contact-ambient-mesh" aria-hidden="true" />

        <div className="contact-header-wrap">
          <SectionHeading
            index="06"
            eyebrow="Initiate Contact"
            title="Let's build something resilient together."
            subtitle="Open to backend engineering roles, full-stack collaboration, and security-minded software projects."
          />
        </div>

        <div className="contact-grid">
          <motion.div
            className="contact-details-card"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
          >
            <div className="contact-availability">
              <span className={`hero-status-dot ${workStatus ? "is-live" : "is-busy"}`} />
              <span>
                {workStatus ? "Available for opportunities" : "Limited availability"}
              </span>
            </div>

            <p className="contact-pitch">
              Have a project, backend system, or collaboration in mind? Reach out
              directly or send a message using the form.
            </p>

            <div className="contact-direct-list">
              <div className="contact-email-box">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="contact-email-link"
                  data-cursor="interactive"
                  data-cursor-label="MAIL"
                >
                  <span className="contact-icon-badge">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  <span>{CONTACT_EMAIL}</span>
                </a>
                <button
                  type="button"
                  className="contact-copy-btn"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  data-cursor="interactive"
                  data-cursor-label={copied ? "COPIED" : "COPY"}
                >
                  {copied ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="contact-location-row">
                <span className="contact-icon-badge">
                  <MapPin size={16} aria-hidden="true" />
                </span>
                <span>{LOCATION}</span>
              </div>
            </div>

            <div className="contact-socials-block">
              <span className="contact-socials-label">Connect elsewhere</span>
              <SocialLinks showLabels size={16} />
            </div>
          </motion.div>

          <motion.form
            className="contact-form-card"
            onSubmit={submitForm}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            <div className="contact-form-row">
              <label className="contact-field">
                <span>Your Name</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Alex Mercer"
                  required
                />
              </label>

              <label className="contact-field">
                <span>Email Address</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateForm}
                  autoComplete="email"
                  maxLength={254}
                  placeholder="you@domain.com"
                  required
                />
              </label>
            </div>

            <label className="contact-field">
              <span>Subject</span>
              <input
                type="text"
                name="subject"
                value={form.subject}
                onChange={updateForm}
                maxLength={140}
                placeholder="Backend collaboration, internship, or project inquiry"
              />
            </label>

            <label className="contact-field">
              <span>Message</span>
              <textarea
                name="message"
                value={form.message}
                onChange={updateForm}
                minLength={5}
                maxLength={5000}
                rows={4}
                placeholder="Tell me about your project, stack, or opportunity..."
                required
              />
            </label>

            {status.message && (
              <div
                className={`contact-status-banner is-${status.type}`}
                role={status.type === "error" ? "alert" : "status"}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{status.message}</span>
              </div>
            )}

            <div className="contact-form-actions">
              <MagneticButton
                type="submit"
                className="btn-primary-glow"
                disabled={submitting}
                data-cursor="interactive"
                data-cursor-label="SEND"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} aria-hidden="true" />
                    <span>Send Message</span>
                  </>
                )}
              </MagneticButton>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
