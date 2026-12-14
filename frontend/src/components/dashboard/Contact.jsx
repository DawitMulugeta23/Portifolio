import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { CONTACT_EMAIL, LOCATION } from "../../data";
import MagneticButton from "../ui/MagneticButton";
import SocialLinks from "../ui/SocialLinks";
import SectionHeading from "./SectionHeading";

const initialForm = { name: "", email: "", subject: "", message: "" };

export default function Contact({ workStatus = true }) {
  const [form, setForm] = useState(initialForm);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const updateForm = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
    if (status.message) {
      setStatus({ type: "", message: "" });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const submitForm = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim() || `Portfolio contact from ${name}`;
    const body = `${form.message.trim()}\n\n— ${name}${email ? ` (${email})` : ""}`;

    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;

    setForm(initialForm);
    setStatus({
      type: "success",
      message: `Your email app should open with your message ready to send. If it doesn't, email me directly at ${CONTACT_EMAIL}.`,
    });
  };

  return (
    <section className="portfolio-section contact-section" id="contact">
      <div className="contact-stage-card">
        <div className="contact-header-wrap">
          <SectionHeading
            index="06"
            eyebrow="Have a project in mind?"
            title="Let's build something great."
            subtitle="Available for backend engineering roles, full-stack collaboration, and focused software builds."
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
              Whether you&apos;re hiring for a backend or full-stack role, exploring a
              technical collaboration, or looking to discuss a project, send a message
              directly through the form.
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
                    <Mail size={15} aria-hidden="true" />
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
                  <MapPin size={15} aria-hidden="true" />
                </span>
                <span>{LOCATION}</span>
              </div>
            </div>

            <div className="contact-socials-block">
              <span className="contact-socials-label">Profiles</span>
              <SocialLinks showLabels size={15} />
            </div>
          </motion.div>

          <motion.form
            className="contact-form-card"
            onSubmit={submitForm}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.06 }}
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
                  placeholder="Your name"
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
                placeholder="Role, collaboration, or project inquiry"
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
                placeholder="Tell me about your project or opportunity..."
                required
              />
            </label>

            {status.message && (
              <div className={`contact-status-banner is-${status.type}`} role="status">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{status.message}</span>
              </div>
            )}

            <div className="contact-form-actions">
              <MagneticButton
                type="submit"
                className="btn-editorial-primary"
                data-cursor="interactive"
                data-cursor-label="SEND"
              >
                <Send size={15} aria-hidden="true" />
                <span>Send Message</span>
              </MagneticButton>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
