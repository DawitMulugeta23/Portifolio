import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { FaGithub, FaLinkedin, FaTelegramPlane } from "react-icons/fa";
import { socialLinks } from "../../data";
import SectionHeading from "./SectionHeading";

const CONTACT_EMAIL = "dawit.mulugeta@gmail.com";
const initialForm = { name: "", email: "", message: "" };
const contactSocials = [
  {
    name: "LinkedIn",
    href: socialLinks.find((social) => social.icon === "linkedin").href,
    Icon: FaLinkedin,
  },
  {
    name: "GitHub",
    href: socialLinks.find((social) => social.icon === "github").href,
    Icon: FaGithub,
  },
  {
    name: "Email",
    href: `mailto:${CONTACT_EMAIL}`,
    Icon: Mail,
  },
  {
    name: "Telegram",
    href: socialLinks.find((social) => social.icon === "telegram").href,
    Icon: FaTelegramPlane,
  },
];

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });

  const updateForm = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    if (status.message) {
      setStatus((previous) => ({ ...previous, type: "", message: "" }));
    }
  };

  const submitForm = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${name} (${email})`);

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    setForm(initialForm);
    setStatus({
      type: "success",
      message: `Your email app should open with the message ready to send. If it doesn’t, email me directly at ${CONTACT_EMAIL}.`,
    });
  };

  return (
    <motion.section
      className="portfolio-section contact-section"
      id="contact"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5 }}
    >
      <article className="contact-panel">
        <SectionHeading
          icon={Send}
          title="Get In Touch"
          subtitle="Let’s build something secure, useful, and meaningful together."
        />
        <div className="contact-content-grid">
          <div className="contact-envelope-art" aria-hidden="true">
            <div className="envelope-glow" />
            <Mail size={82} strokeWidth={1.15} />
            <span className="envelope-spark envelope-spark-one" />
            <span className="envelope-spark envelope-spark-two" />
          </div>

          <div className="contact-info">
            <p>
              Let’s work together! Feel free to reach out for collaboration,
              opportunities, or just a chat.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="contact-info-row">
              <span className="contact-info-icon"><Mail size={16} aria-hidden="true" /></span>
              <span>{CONTACT_EMAIL}</span>
            </a>
            <div className="contact-info-row">
              <span className="contact-info-icon"><MapPin size={16} aria-hidden="true" /></span>
              <span>Addis Ababa, Ethiopia</span>
            </div>
            <div className="contact-info-row">
              <span className="availability-dot is-available" aria-hidden="true" />
              <span>Available for opportunities</span>
            </div>
            <div className="social-links social-links-compact contact-social-links">
              {contactSocials.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  className="social-link"
                  href={href}
                  target={name === "Email" ? undefined : "_blank"}
                  rel={name === "Email" ? undefined : "noreferrer"}
                  aria-label={name}
                  title={name}
                >
                  <Icon size={17} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <form className="contact-form-full" onSubmit={submitForm}>
            <div className="contact-input-row">
              <label>
                <span>Name</span>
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
              <label>
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateForm}
                  autoComplete="email"
                  maxLength={254}
                  placeholder="you@example.com"
                  required
                />
              </label>
            </div>
            <label>
              <span>Message</span>
              <textarea
                name="message"
                value={form.message}
                onChange={updateForm}
                minLength={5}
                maxLength={5000}
                rows={4}
                placeholder="Tell me about your idea…"
                required
              />
            </label>
            {status.message && (
              <p
                className={`contact-form-status contact-form-status-${status.type}`}
                role={status.type === "error" ? "alert" : "status"}
              >
                {status.type === "success" && <CheckCircle2 size={15} aria-hidden="true" />}
                {status.message}
              </p>
            )}
            <button className="button-primary contact-submit" type="submit">
              <Send size={15} aria-hidden="true" />
              Send Message
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>
      </article>
    </motion.section>
  );
}
