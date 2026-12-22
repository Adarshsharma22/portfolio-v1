import type { ThemeName } from "./theme";

export interface PublicImageDTO {
  url: string;
  alt: string;
  focalX: number;
  focalY: number;
}

export interface PublicProfileDTO {
  fullName: string;
  firstName: string;
  lastName: string;
  headline: string;
  email: string;
  phone: string | null; // null whenever showPhonePublicly is false
  showPhonePublicly: boolean;
  location: string;
  availabilityLabel: string;
  isAvailable: boolean;
  photo: PublicImageDTO;
}

export interface PublicAboutHighlightDTO {
  label: string;
  value: string;
}

export interface PublicAboutDTO {
  greeting: string;
  paragraphs: string[];
  objective: string;
  objectiveHighlights: string[];
  highlights: PublicAboutHighlightDTO[];
  showPortrait: boolean;
}

export interface PublicSkillCategoryDTO {
  id: string;
  title: string;
  kind: "technical" | "soft";
  items: string[];
  isHighlighted: boolean;
}

export interface PublicProjectDTO {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  bullets: string[];
  techStack: string[];
  category: string;
  githubUrl: string; // "" when unconfigured — hidden in UI
  liveUrl: string;   // "" when unconfigured — hidden in UI
  coverImage: PublicImageDTO;
  isFeatured: boolean;
}

export interface PublicExperienceDTO {
  id: string;
  company: string;
  role: string;
  stackFocus: string;
  location: string;
  startDate: string; // ISO string
  endDate: string | null;
  isCurrent: boolean;
  bullets: string[];
}

export interface PublicEducationDTO {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  gradeOrNote: string;
}

export interface PublicSocialLinkDTO {
  id: string;
  platform: string;
  label: string;
  iconKey: string;
  url: string;
  showInHero: boolean;
  showInFooter: boolean;
}

export interface PublicResumeDTO {
  label: string;
  versionTag: string;
  secureUrl: string;
  originalFilename: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

export interface PublicSiteSettingsDTO {
  siteName: string;
  copyrightText: string;
  contactFormEnabled: boolean;
  sectionVisibility: {
    hero: boolean;
    about: boolean;
    skills: boolean;
    projects: boolean;
    experience: boolean;
    education: boolean;
    resume: boolean;
    contact: boolean;
  };
}

export interface PublicThemeSettingsDTO {
  defaultTheme: ThemeName;
  enabledThemes: ThemeName[];
  allowUserSwitching: boolean;
}

export interface PublicSeoSettingsDTO {
  titleTemplate: string;
  defaultTitle: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogImage: {
    url: string;
    alt: string;
  };
  twitterCard: "summary" | "summary_large_image";
  allowIndexing: boolean;
}

export interface PublicPortfolioData {
  dataSource: "mongodb" | "verified-resume-seed";
  profile: PublicProfileDTO;
  about: PublicAboutDTO;
  skills: PublicSkillCategoryDTO[];
  projects: PublicProjectDTO[];
  experience: PublicExperienceDTO[];
  education: PublicEducationDTO[];
  socialLinks: PublicSocialLinkDTO[];
  resume: PublicResumeDTO | null;
  settings: PublicSiteSettingsDTO;
  themeSettings: PublicThemeSettingsDTO;
  seo: PublicSeoSettingsDTO;
}
