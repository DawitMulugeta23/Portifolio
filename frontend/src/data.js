import { SiExpress, SiMongodb, SiNodedotjs, SiPhp, SiPostgresql, SiSharp } from "react-icons/si";
import pythonIcon from "./assets/nightbreach_gui_assets/skills/python_icon.png";
import javaIcon from "./assets/nightbreach_gui_assets/skills/java_icon.png";
import javascriptIcon from "./assets/nightbreach_gui_assets/skills/javascript_icon.png";
import reactIcon from "./assets/nightbreach_gui_assets/skills/react_icon.png";
import linuxIcon from "./assets/nightbreach_gui_assets/skills/linux_icon.png";
import cybersecurityIcon from "./assets/nightbreach_gui_assets/skills/cybersecurity_icon.png";
import nightBreachImage from "./assets/night.png";

export const navigationItems = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About", icon: "about" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "certifications", label: "Certifications", icon: "certifications" },
  { id: "blog", label: "Blog", icon: "blog" },
  { id: "contact", label: "Contact", icon: "contact" },
];

export const skillGroups = [
  {
    name: "Programming Languages",
    icon: "code",
    skills: [
      { name: "C#", Icon: SiSharp, color: "#9B4F96" },
      { name: "Java", image: javaIcon, color: "#F89820" },
      { name: "JavaScript", image: javascriptIcon, color: "#F7DF1E" },
      { name: "PHP", Icon: SiPhp, color: "#777BB4" },
      { name: "Python", image: pythonIcon, color: "#3776AB" },
    ],
  },
  {
    name: "Frontend & Backend",
    icon: "layers",
    skills: [
      { name: "React", image: reactIcon, color: "#61DAFB" },
      { name: "Express.js", Icon: SiExpress, color: "#E5E7EB" },
      { name: "Node.js", Icon: SiNodedotjs, color: "#5FA04E" },
    ],
  },
  {
    name: "Databases & Tools",
    icon: "database",
    skills: [
      { name: "MongoDB", Icon: SiMongodb, color: "#47A248" },
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
      { name: "Linux", image: linuxIcon, color: "#FCC624" },
    ],
  },
];

export const featuredProjects = [
  {
    title: "NightBreach",
    desc: "Advanced cybersecurity platform for learning and practicing ethical hacking.",
    tech: "React, Node.js, MongoDB",
    bannerType: "image",
    banner: nightBreachImage,
    githubUrl: "https://github.com/DawitMulugeta23/NightBreach",
    liveUrl: "",
  },
  {
    title: "SecureVault",
    desc: "Secure file encryption and sharing system with advanced security features.",
    tech: "Python, Flask, SQLite",
    bannerType: "lock",
    banner: "",
    githubUrl: "",
    liveUrl: "",
  },
  {
    title: "CloudDeploy",
    desc: "Automated deployment & monitoring solution for cloud applications.",
    tech: "Docker, AWS, Linux",
    bannerType: "lock",
    banner: "",
    githubUrl: "",
    liveUrl: "",
  },
];

export const experienceTimeline = [
  {
    period: "2023 – Present",
    title: "Full Stack Developer & Cybersecurity Enthusiast",
    description: "Building secure and scalable web applications.",
  },
  {
    period: "2021 – 2023",
    title: "Computer Science Student",
    description: "Focused on software development and security.",
  },
  {
    period: "2019 – 2021",
    title: "High School Diploma",
    description: "Developed a strong interest in technology.",
  },
];

export const featuredCertifications = [
  {
    title: "Fundamental Programming",
    description: "Udacity",
  },
  {
    title: "AI Certificate",
    description: "Udacity",
  },
];

export const activityItems = [
  { title: "Completed: Web Security Challenge", time: "2h ago", icon: "check" },
  { title: "Earned: Top 5% Ranking", time: "1d ago", icon: "trophy" },
  { title: "Pushed new update to NightBreach", time: "2d ago", icon: "code" },
  { title: "Obtained: Security+ Certificate", time: "3d ago", icon: "award" },
];

export const socialLinks = [
  { name: "GitHub", href: "https://github.com/DawitMulugeta23", icon: "github" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/dawit-mulugeta-219a89364",
    icon: "linkedin",
  },
  { name: "YouTube", href: "https://youtube.com", icon: "youtube" },
  { name: "Telegram", href: "https://t.me/Ye_23_C", icon: "telegram" },
];
