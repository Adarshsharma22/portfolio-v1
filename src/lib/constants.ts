export const SESSION_COOKIE_NAME = "portfolio_admin_session";
export const SINGLETON_KEY = "singleton";
export const DEFAULT_SESSION_TTL_DAYS = 7;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export const CACHE_TAGS = {
  profile: "portfolio-profile",
  about: "portfolio-about",
  skills: "portfolio-skills",
  projects: "portfolio-projects",
  experience: "portfolio-experience",
  education: "portfolio-education",
  resume: "portfolio-resume",
  social: "portfolio-social",
  settings: "portfolio-settings",
  theme: "portfolio-theme",
  seo: "portfolio-seo",
} as const;
