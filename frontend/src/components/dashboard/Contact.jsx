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
import { contactAPI } from "../../services/api";
import SectionHeading from "./SectionHeading";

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
    href: "mailto:dawit.mulugeta@gmail.com",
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
  const [status, setStatus] = useState({
    type: "",
    message: "",
    loading: false,
  });

  const updateForm = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    if (status.message) {
      setStatus((previous) => ({ ...previous, type: "", message: "" }));
    }
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (status.loading) return;

    setStatus({ type: "", message: "", loading: true });

    try {
      const response = await contactAPI.sendMessage({
        ...form,
        subject: "Portfolio contact",
      });

      if (response.data.emailSent !== true) {
        setStatus({
          type: "error",
          message:
            response.data.message ||
            "Your message was received, but email delivery failed. Please try again or email me directly.",
          loading: false,
        });
        return;
      }

      setForm(initialForm);
      setStatus({
        type: "success",
        message:
          response.data.message ||
          "Message sent successfully! I will get back to you soon.",
        loading: false,
      });
    } catch (error) {
      console.error("Error sending contact message:", error);
      const serverMessage =
        error.response?.data?.message || error.response?.data?.error;
      setStatus({
        type: "error",
        message:
          serverMessage ||
          (error.request
            ? "Unable to reach the email service. Please try again later or email me directly."
            : "Unable to send your message. Please try again."),
        loading: false,
      });
    }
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
            <a href="mailto:dawit.mulugeta@gmail.com" className="contact-info-row">
              <span className="contact-info-icon"><Mail size={16} aria-hidden="true" /></span>
              <span>dawit.mulugeta@gmail.com</span>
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
            <button
              className="button-primary contact-submit"
              type="submit"
              disabled={status.loading}
              aria-busy={status.loading}
            >
              <Send size={15} aria-hidden="true" />
              {status.loading ? "Sending..." : "Send Message"}
              {!status.loading && <span aria-hidden="true">→</span>}
            </button>
          </form>
        </div>
      </article>
    </motion.section>
  );
}
