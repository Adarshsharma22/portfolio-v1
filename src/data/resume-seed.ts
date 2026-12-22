import { SINGLETON_KEY } from "@/lib/constants";
import type { ThemeName } from "@/types/theme";

/**
 * Strictly factual resume-derived seed data for Adarsh Sharma.
 * Reflects all finalized Stage 1 owner decisions:
 * - Theme default: "black" (Premium Black), alternatives: "white", "signature"
 * - All social & project external URLs intentionally empty ("") until provided
 * - Finance Manager repeated 3rd bullet removed (only 2 verified bullets kept)
 * - Duplicate JWT Authentication & Google OAuth 2.0 removed from Tools & Technologies
 * - Simtrak Solutions joining date 25 Sep 2026 kept provisionally (editable in Admin)
 * - Phone number stored privately with showPhonePublicly: false
 */

export const PROFILE_SEED = {
  key: SINGLETON_KEY,
  fullName: "Adarsh Sharma",
  firstName: "Adarsh",
  lastName: "Sharma",
  headline: "Full Stack Web Developer",
  email: "adarshsharma6222@gmail.com",
  phone: "+91 9321762587",
  showPhonePublicly: false,
  location: "Mumbai, Maharashtra",
  availabilityLabel: "Web Developer Intern at Simtrak Solutions",
  isAvailable: true,
  photo: {
    url: "/images/adarsh-portrait-fallback.jpg",
    publicId: "",
    alt: "Adarsh Sharma — Full Stack Web Developer",
    focalX: 56,
    focalY: 26,
  },
};

export const ABOUT_SEED = {
  key: SINGLETON_KEY,
  greeting: "Hello! I'm Adarsh, a Full Stack Web Developer based in Mumbai.",
  paragraphs: [
    "Full Stack Web Developer with hands-on experience building responsive and scalable web applications using React.js, Node.js, Express.js, JavaScript (ES6+), and MongoDB. Experienced in developing RESTful APIs, integrating frontend and backend services, database management, JWT authentication, and Google OAuth 2.0.",
    "Currently working as a Web Developer Intern at Simtrak Solutions, contributing to production web applications and the JobOne career marketplace. Skilled in debugging, application optimization, Git version control, and building user-focused web solutions.",
  ],
  objective:
    "Eager to contribute to full-stack development projects and learn modern software engineering practices.",
  objectiveHighlights: [
    "full-stack development projects",
    "modern software engineering practices",
  ],
  highlights: [
    { label: "Location", value: "Mumbai, Maharashtra" },
    { label: "Current Role", value: "Web Developer Intern" },
    { label: "Education", value: "B.Sc. IT (2023–2026)" },
  ],
  showPortrait: true,
};

export const SKILL_CATEGORIES_SEED = [
  {
    title: "Frontend Development",
    kind: "technical" as const,
    items: [
      "HTML5",
      "CSS3",
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Responsive Web Design",
    ],
    isHighlighted: true,
    isVisible: true,
    displayOrder: 0,
  },
  {
    title: "Programming Languages",
    kind: "technical" as const,
    items: ["JavaScript (ES6+)", "TypeScript"],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 1,
  },
  {
    title: "Backend Development",
    kind: "technical" as const,
    items: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "RESTful APIs",
      "API Integration",
    ],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 2,
  },
  {
    title: "Database Management",
    kind: "technical" as const,
    items: ["MongoDB", "PostgreSQL", "Database Design", "CRUD Operations"],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 3,
  },
  {
    title: "Authentication & Security",
    kind: "technical" as const,
    items: [
      "JWT Authentication",
      "Google OAuth 2.0",
      "Role-Based Access Control",
    ],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 4,
  },
  {
    title: "Cloud & DevOps",
    kind: "technical" as const,
    items: ["Vercel", "Render", "Git", "GitHub"],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 5,
  },
  {
    title: "Tools & Technologies",
    kind: "technical" as const,
    // Duplicate JWT Authentication & Google OAuth 2.0 removed (kept under Authentication & Security)
    items: ["Postman", "VS Code", "Antigravity"],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 6,
  },
  {
    title: "AI Tools",
    kind: "technical" as const,
    items: ["Claude AI", "OpenAI Codex"],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 7,
  },
  {
    title: "Soft Skills",
    kind: "soft" as const,
    items: [
      "Problem-Solving",
      "Analytical Thinking",
      "Debugging",
      "Team Collaboration",
      "Adaptability",
      "Time Management",
      "Continuous Learning",
    ],
    isHighlighted: false,
    isVisible: true,
    displayOrder: 8,
  },
];

export const PROJECTS_SEED = [
  {
    slug: "jobone-recruitment-marketplace-ats",
    title: "JobOne – Recruitment Marketplace & ATS",
    shortDescription:
      "Full-stack recruitment platform with Candidate, Employer, and Admin dashboards, OAuth/JWT auth, and AI-powered resume parsing.",
    bullets: [
      "Developed a full-stack recruitment platform with Candidate, Employer, and Admin dashboards.",
      "Implemented JWT authentication, Google OAuth 2.0, email OTP verification, and role-based access control.",
      "Integrated AI-powered resume parsing, job recommendations, and application tracking workflows.",
    ],
    techStack: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "AWS S3",
      "Gemini AI",
    ],
    category: "Full-Stack",
    githubUrl: "",
    liveUrl: "",
    isFeatured: true,
    status: "published" as const,
    displayOrder: 0,
  },
  {
    slug: "finance-manager",
    title: "Finance Manager",
    shortDescription:
      "Full-stack finance management application with budget tracking, interactive analytics, and FastAPI + PostgreSQL REST APIs.",
    // Repeated bullet from AI-Chatbot intentionally removed; only verified bullets retained
    bullets: [
      "Developed a full-stack finance management application with budget tracking and interactive analytics.",
      "Built REST APIs using FastAPI and PostgreSQL for CRUD operations and financial data management.",
    ],
    techStack: ["React.js", "FastAPI", "PostgreSQL", "JWT", "Google OAuth"],
    category: "Full-Stack",
    githubUrl: "",
    liveUrl: "",
    isFeatured: true,
    status: "published" as const,
    displayOrder: 1,
  },
  {
    slug: "ai-chatbot",
    title: "AI-Chatbot",
    shortDescription:
      "AI-powered chatbot built with Next.js, TypeScript, and Google Gemini API featuring persistent MongoDB conversation history.",
    bullets: [
      "Developed an AI-powered chatbot using Google Gemini API with persistent MongoDB chat history.",
      "Implemented conversation management features including create, rename, delete, and clear.",
      "Added server-side API validation and error handling for user-specific conversations.",
    ],
    techStack: [
      "Next.js",
      "TypeScript",
      "Google Gemini",
      "MongoDB",
      "Tailwind CSS",
    ],
    category: "AI",
    githubUrl: "",
    liveUrl: "",
    isFeatured: true,
    status: "published" as const,
    displayOrder: 2,
  },
];

export const EXPERIENCE_SEED = [
  {
    company: "Simtrak Solutions",
    role: "Web Developer Intern",
    stackFocus: "JobOne Career Marketplace & ATS",
    location: "",
    // Provisional resume date (25 September 2026) — editable from Admin Dashboard
    startDate: new Date("2026-09-25T00:00:00.000Z"),
    endDate: null,
    isCurrent: true,
    bullets: [
      "Contributing to the development and maintenance of production web applications using modern web technologies.",
      "Working on JobOne, a full-stack career marketplace and Applicant Tracking System (ATS), implementing and enhancing candidate and employer features.",
      "Developing responsive user interfaces and integrating frontend components with backend APIs.",
      "Debugging application issues, improving application performance, and optimizing frontend and backend functionality.",
      "Working with authentication, registration, navigation, and role-based application workflows.",
      "Collaborating with developers to troubleshoot issues, implement improvements, and maintain code quality.",
      "Using Git and GitHub for version control and collaborative development workflows.",
    ],
    isVisible: true,
    displayOrder: 0,
  },
];

export const EDUCATION_SEED = [
  {
    degree: "Bachelor of Science in Information Technology",
    institution: "D.G. Ruparel College of Arts, Science & Commerce",
    location: "Mahim, Mumbai – 400016",
    startDate: new Date("2023-07-01T00:00:00.000Z"),
    endDate: new Date("2026-04-01T00:00:00.000Z"),
    isCurrent: false,
    gradeOrNote: "",
    isVisible: true,
    displayOrder: 0,
  },
];

export const SOCIAL_LINKS_SEED = [
  {
    platform: "GitHub",
    label: "GitHub",
    iconKey: "github",
    url: "",
    showInHero: true,
    showInFooter: true,
    isVisible: true,
    displayOrder: 0,
  },
  {
    platform: "LinkedIn",
    label: "LinkedIn",
    iconKey: "linkedin",
    url: "",
    showInHero: true,
    showInFooter: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    platform: "Portfolio",
    label: "Portfolio",
    iconKey: "globe",
    url: "",
    showInHero: false,
    showInFooter: true,
    isVisible: true,
    displayOrder: 2,
  },
  {
    platform: "Email",
    label: "Email",
    iconKey: "mail",
    url: "mailto:adarshsharma6222@gmail.com",
    showInHero: true,
    showInFooter: true,
    isVisible: true,
    displayOrder: 3,
  },
];

export const SITE_SETTINGS_SEED = {
  key: SINGLETON_KEY,
  siteName: "Adarsh Sharma",
  copyrightText: "© 2026 Adarsh Sharma",
  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    projects: true,
    experience: true,
    education: true,
    resume: true,
    contact: true,
  },
  showFooterAdminLink: true,
  contactFormEnabled: true,
  maintenanceMode: false,
  maintenanceMessage: "",
};

export const THEME_SETTINGS_SEED: {
  key: string;
  defaultTheme: ThemeName;
  enabledThemes: ThemeName[];
  allowUserSwitching: boolean;
} = {
  key: SINGLETON_KEY,
  defaultTheme: "black",
  enabledThemes: ["black", "white", "signature", "green"],
  allowUserSwitching: true,
};

export const SEO_SETTINGS_SEED = {
  key: SINGLETON_KEY,
  titleTemplate: "%s | Adarsh Sharma",
  defaultTitle: "Adarsh Sharma — Full Stack Web Developer",
  metaDescription:
    "Full Stack Web Developer in Mumbai experienced in React.js, Next.js, Node.js, Express.js, FastAPI, MongoDB, and PostgreSQL.",
  keywords: [
    "Adarsh Sharma",
    "Full Stack Web Developer",
    "React.js",
    "Next.js",
    "Node.js",
    "MongoDB",
    "PostgreSQL",
    "Mumbai",
  ],
  canonicalUrl: "",
  ogImage: {
    url: "",
    publicId: "",
    alt: "Adarsh Sharma — Full Stack Web Developer",
    focalX: 50,
    focalY: 50,
  },
  twitterCard: "summary_large_image" as const,
  allowIndexing: true,
};
