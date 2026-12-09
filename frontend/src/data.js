import {
  SiDocker,
  SiDotnet,
  SiExpress,
  SiGit,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPrisma,
  SiSharp,
} from "react-icons/si";
import pythonIcon from "./assets/nightbreach_gui_assets/skills/python_icon.png";
import javaIcon from "./assets/nightbreach_gui_assets/skills/java_icon.png";
import javascriptIcon from "./assets/nightbreach_gui_assets/skills/javascript_icon.png";
import reactIcon from "./assets/nightbreach_gui_assets/skills/react_icon.png";
import linuxIcon from "./assets/nightbreach_gui_assets/skills/linux_icon.png";
import cybersecurityIcon from "./assets/nightbreach_gui_assets/skills/cybersecurity_icon.png";
import nightBreachImage from "./assets/night.png";
import cafeWebsiteImage from "./assets/Screenshot_2026-12-09_02-44-18.png";
import cafeWebsiteSecondImage from "./assets/photo_2026-12-09_03-02-18.jpg";
import crmImage from "./assets/photo_2026-12-09_03-00-19.jpg";

export const navigationItems = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About", icon: "about" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "certifications", label: "Certifications", icon: "certifications" },
  { id: "interests", label: "Interests", icon: "interests" },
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
    name: "Frameworks",
    icon: "layers",
    skills: [{ name: ".NET Framework", Icon: SiDotnet, color: "#512BD4" }],
  },
  {
    name: "Databases & Tools",
    icon: "database",
    skills: [
      { name: "MongoDB", Icon: SiMongodb, color: "#47A248" },
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
      { name: "MySQL", Icon: SiMysql, color: "#4479A1" },
      { name: "Prisma ORM", Icon: SiPrisma, color: "#2D3748" },
      { name: "Docker", Icon: SiDocker, color: "#2496ED" },
      { name: "Git", Icon: SiGit, color: "#F05032" },
      { name: "Linux", image: linuxIcon, color: "#FCC624" },
    ],
  },
];

export const featuredProjects = [
  {
    title: "NightBreach",
    desc: "Advanced cybersecurity platform for learning and practicing ethical hacking.",
    tech: "React, Node.js, MongoDB, Python, FastAPI",
    bannerType: "image",
    banner: nightBreachImage,
    githubUrl: "https://github.com/DawitMulugeta23/NightBreach",
    liveUrl: "",
  },
  {
    title: "Ecommerce Web App",
    desc: "Full-stack e-commerce platform with product management and secure user authentication.",
    tech: "MongoDB, Express.js, React, Node.js, Cloudinary",
    bannerType: "image",
    banner: "",
    githubUrl: "https://github.com/DawitMulugeta23/Ecommerce-web-app",
    liveUrl: "",
  },
  {
    title: "Cafe Website",
    desc: "Cafe website created as part of my remote internship.",
    tech: "MongoDB, Express.js, React, Node.js, Cloudinary",
    bannerType: "image",
    banner: [cafeWebsiteImage, cafeWebsiteSecondImage],
    githubUrl: "https://github.com/DawitMulugeta23/FUTURE_FS_03",
    liveUrl: "https://future-fs-03-wine-chi.vercel.app/",
  },
  {
    title: "CRM System",
    desc: "CRM dashboard for managing leads and tracking sales performance.",
    tech: "Lead Management, Analytics, Dashboard",
    bannerType: "image",
    banner: crmImage,
    githubUrl: "https://github.com/DawitMulugeta23/FUTURE_FS_02",
    liveUrl: "",
  },
  {
    title: "Online Exam System",
    desc: "Online system for managing and taking academic exams.",
    tech: "Java, MySQL",
    bannerType: "image",
    banner: "",
    githubUrl: "https://github.com/DawitMulugeta23/Exam-System",
    liveUrl: "",
  },
];

export const experienceTimeline = [
  {
    period: "2024 – Present",
    title: "Computer Science Student",
    description: "Started my university studies in Computer Science in 2024.",
  },
  {
    period: "Internship Experience",
    title: "Cybersecurity Intern",
    description: "Gained hands-on experience through a cybersecurity internship.",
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
  { name: "Telegram", href: "https://t.me/Ye_23_C", icon: "telegram" },
];
