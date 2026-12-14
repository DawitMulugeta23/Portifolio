import {
  SiCss,
  SiDocker,
  SiDotnet,
  SiExpress,
  SiFastapi,
  SiGit,
  SiGithub,
  SiHtml5,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPrisma,
  SiSharp,
  SiTailwindcss,
} from "react-icons/si";
import pythonIcon from "./assets/nightbreach_gui_assets/skills/python_icon.png";
import javaIcon from "./assets/nightbreach_gui_assets/skills/java_icon.png";
import javascriptIcon from "./assets/nightbreach_gui_assets/skills/javascript_icon.png";
import reactIcon from "./assets/nightbreach_gui_assets/skills/react_icon.png";
import linuxIcon from "./assets/nightbreach_gui_assets/skills/linux_icon.png";

import nightBreachImage from "./assets/night.png";
import ecommerceImage from "./assets/ecommerce.png";
import cafeWebsiteImage from "./assets/Screenshot_2026-12-09_02-44-18.png";
import cafeWebsiteSecondImage from "./assets/photo_2026-12-09_03-02-18.jpg";
import crmImage from "./assets/photo_2026-12-09_03-00-19.jpg";
import examImage from "./assets/images.jpg";

import funprogImage from "./assets/funprog.png";
import aiCertificateImage from "./assets/aicetify.png";
import cvAsset from "./assets/Dawitm.png";
import profileAsset from "./assets/download.png";

export const CONTACT_EMAIL = "dawitmulugetas23@gmail.com";
export const LOCATION = "Addis Ababa, Ethiopia";
export const UNIVERSITY = "Debre Berhan University";
export const CV_FALLBACK_URL = cvAsset;
export const PROFILE_FALLBACK_URL = profileAsset;

export const navigationItems = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About", icon: "about" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "certifications", label: "Certifications", icon: "certifications" },
  { id: "contact", label: "Contact", icon: "contact" },
];

export const REMOVED_VISIBLE_SKILLS = new Set([
  "cybersecurity",
  "networking",
  "cloudinary",
]);

export const portfolioStackBadges = [
  { name: "React", accent: "#61DAFB" },
  { name: "Node.js", accent: "#5FA04E" },
  { name: "Express", accent: "#94A3B8" },
  { name: "Tailwind CSS", accent: "#38BDF8" },
  { name: "Three.js", accent: "#8B5CF6" },
];

export const skillGroups = [
  {
    id: "languages",
    name: "Languages",
    shortLabel: "Languages",
    accent: "#3b82f6",
    skills: [
      { name: "C#", Icon: SiSharp, color: "#9B4F96" },
      { name: "Java", image: javaIcon, color: "#F89820" },
      { name: "JavaScript", image: javascriptIcon, color: "#F7DF1E" },
      { name: "Python", image: pythonIcon, color: "#3776AB" },
      { name: "PHP", Icon: SiPhp, color: "#777BB4" },
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    shortLabel: "Frontend",
    accent: "#60a5fa",
    skills: [
      { name: "React", image: reactIcon, color: "#61DAFB" },
      { name: "HTML", Icon: SiHtml5, color: "#E34F26" },
      { name: "CSS", Icon: SiCss, color: "#1572B6" },
      { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#06B6D4" },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    shortLabel: "Backend",
    accent: "#8b5cf6",
    skills: [
      { name: ".NET", Icon: SiDotnet, color: "#512BD4" },
      { name: "Node.js", Icon: SiNodedotjs, color: "#5FA04E" },
      { name: "Express.js", Icon: SiExpress, color: "#E5E7EB" },
      { name: "FastAPI", Icon: SiFastapi, color: "#009688" },
    ],
  },
  {
    id: "databases",
    name: "Databases",
    shortLabel: "Databases",
    accent: "#3b82f6",
    skills: [
      { name: "MongoDB", Icon: SiMongodb, color: "#47A248" },
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
      { name: "MySQL", Icon: SiMysql, color: "#4479A1" },
      { name: "Prisma ORM", Icon: SiPrisma, color: "#38BDF8" },
    ],
  },
  {
    id: "tools",
    name: "Tools & Platforms",
    shortLabel: "Tools & Platforms",
    accent: "#8b5cf6",
    skills: [
      { name: "Git", Icon: SiGit, color: "#F05032" },
      { name: "GitHub", Icon: SiGithub, color: "#E5E7EB" },
      { name: "Docker", Icon: SiDocker, color: "#2496ED" },
      { name: "Linux", image: linuxIcon, color: "#FCC624" },
    ],
  },
];

export const featuredProjects = [
  {
    id: "nightbreach",
    index: "01",
    title: "NightBreach",
    category: "Security Platform",
    role: "Flagship Full-Stack & Security Architecture",
    desc: "Advanced cybersecurity platform for learning and practicing ethical hacking.",
    tech: "React, Node.js, MongoDB, Python, FastAPI",
    bannerType: "emblem",
    banner: nightBreachImage,
    githubUrl: "https://github.com/DawitMulugeta23/NightBreach",
    liveUrl: "",
    featured: true,
    architecture:
      "Multi-service web platform pairing a React frontend with Node.js APIs, Python FastAPI services, and MongoDB persistence.",
    highlights: [
      "Combines a React interface with Node.js and Python FastAPI backend services.",
      "Backed by MongoDB for lab content, progression, and platform workflows.",
      "Designed around hands-on ethical hacking and web application security practice.",
    ],
  },
  {
    id: "ecommerce-web-app",
    index: "02",
    title: "Ecommerce Web App",
    category: "Full-Stack Commerce",
    role: "MERN Stack & Auth",
    desc: "Full-stack e-commerce platform with product management and secure user authentication.",
    tech: "MongoDB, Express.js, React, Node.js, Cloudinary",
    bannerType: "screenshot",
    banner: ecommerceImage,
    githubUrl: "https://github.com/DawitMulugeta23/Ecommerce-web-app",
    liveUrl: "",
    architecture:
      "RESTful Express and Node.js backend connected to MongoDB and Cloudinary asset pipelines with a React storefront.",
    highlights: [
      "End-to-end MERN architecture with MongoDB data persistence.",
      "Product catalog management with Cloudinary media handling.",
      "Secure user authentication and protected administrative workflows.",
    ],
  },
  {
    id: "cafe-website",
    index: "03",
    title: "Cafe Website",
    category: "Web Experience",
    role: "Remote Internship Project",
    desc: "Cafe website created as part of my remote internship.",
    tech: "MongoDB, Express.js, React, Node.js, Cloudinary",
    bannerType: "screenshot",
    banner: [cafeWebsiteImage, cafeWebsiteSecondImage],
    githubUrl: "https://github.com/DawitMulugeta23/FUTURE_FS_03",
    liveUrl: "https://future-fs-03-wine-chi.vercel.app/",
    architecture:
      "MERN web application deployed on Vercel with dynamic menu media backed by Cloudinary.",
    highlights: [
      "Built during a remote full-stack internship engagement.",
      "Deployed live on Vercel with a MERN + Cloudinary stack.",
      "Responsive multi-view showcase for menu and brand storytelling.",
    ],
  },
  {
    id: "crm-system",
    index: "04",
    title: "CRM System",
    category: "Operations & Analytics",
    role: "Internship Dashboard",
    desc: "CRM dashboard for managing leads and tracking sales performance.",
    tech: "Lead Management, Analytics, Dashboard",
    bannerType: "screenshot",
    banner: crmImage,
    githubUrl: "https://github.com/DawitMulugeta23/FUTURE_FS_02",
    liveUrl: "",
    architecture:
      "Structured analytics and lead-tracking interface built to streamline sales pipeline visibility.",
    highlights: [
      "Centralized lead tracking and sales performance analytics.",
      "Structured dashboard built for operational clarity.",
    ],
  },
  {
    id: "online-exam-system",
    index: "05",
    title: "Online Exam System",
    category: "Academic Systems",
    role: "Java & Relational DB",
    desc: "Online system for managing and taking academic exams.",
    tech: "Java, MySQL",
    bannerType: "emblem",
    banner: examImage,
    githubUrl: "https://github.com/DawitMulugeta23/Exam-System",
    liveUrl: "",
    architecture:
      "Java application backed by a normalized MySQL schema for exam management and student assessment.",
    highlights: [
      "Built with Java and MySQL relational schema design.",
      "Supports structured exam creation and student assessment flows.",
    ],
  },
];

export const experienceTimeline = [
  {
    id: "cs-student",
    period: "2024 – Present",
    type: "Education",
    title: "Computer Science Student",
    organization: "Debre Berhan University",
    description:
      "Pursuing a B.Sc. in Computer Science at Debre Berhan University since 2024.",
    details: [
      "Building core foundations in algorithms, data structures, databases, and operating systems.",
      "Applying coursework directly into full-stack web applications and backend APIs.",
    ],
  },
  {
    id: "cybersecurity-intern",
    period: "Internship Experience",
    type: "Experience",
    title: "Cybersecurity Intern",
    organization: "Hands-on Security Internship",
    description: "Gained hands-on experience through a cybersecurity internship.",
    details: [
      "Applied web security principles, vulnerability awareness, and secure coding practices.",
      "Strengthened backend defense mindset across authentication and data validation.",
    ],
  },
];

export const featuredCertifications = [
  {
    id: "fundamental-programming",
    title: "Fundamental Programming",
    provider: "Udacity",
    description: "Udacity",
    image: funprogImage,
    link: "https://www.udacity.com/certificate/e/d3724a90-9980-11f0-bb18-b7b34be26e27",
  },
  {
    id: "ai-certificate",
    title: "AI Certificate",
    provider: "Udacity",
    description: "Udacity",
    image: aiCertificateImage,
    link: "https://www.udacity.com/certificate/e/2b779ede-989b-11f0-b7f0-d3e369c6c483",
  },
];

export const technicalInterests = [
  {
    title: "Backend Development",
    description:
      "Building scalable server-side applications, RESTful APIs, and efficient backend systems.",
    icon: "server",
  },
  {
    title: "Full-Stack Development",
    description:
      "Creating modern web applications and integrating frontend interfaces with backend services.",
    icon: "layers",
  },
  {
    title: "Cybersecurity",
    description:
      "Exploring web application security, ethical hacking, penetration testing, and secure software development.",
    icon: "shield",
  },
  {
    title: "Database Engineering",
    description:
      "Learning database design, optimization, data management, and efficient query processing.",
    icon: "database",
  },
  {
    title: "Linux & System Administration",
    description:
      "Exploring Linux environments, server management, networking, and system configuration.",
    icon: "terminal",
  },
  {
    title: "Continuous Learning",
    description:
      "Exploring emerging technologies, improving programming skills, and solving real-world technical problems.",
    icon: "book",
  },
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
