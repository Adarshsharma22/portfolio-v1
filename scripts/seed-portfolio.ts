import { existsSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db-core";
import { SINGLETON_KEY } from "../src/lib/constants";
import {
  AboutContent,
  Education,
  Experience,
  Project,
  SeoSettings,
  SiteProfile,
  SiteSettings,
  SkillCategory,
  SocialLink,
  ThemeSettings,
} from "../src/models";
import {
  ABOUT_SEED,
  EDUCATION_SEED,
  EXPERIENCE_SEED,
  PROFILE_SEED,
  PROJECTS_SEED,
  SEO_SETTINGS_SEED,
  SITE_SETTINGS_SEED,
  SKILL_CATEGORIES_SEED,
  SOCIAL_LINKS_SEED,
  THEME_SETTINGS_SEED,
} from "../src/data/resume-seed";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
}

async function seedPortfolio() {
  loadLocalEnv();
  await connectDB();

  // Singletons: upsert only if absent (never overwrite live admin edits on re-run!)
  await SiteProfile.updateOne(
    { key: SINGLETON_KEY },
    { $setOnInsert: PROFILE_SEED },
    { upsert: true }
  );
  await AboutContent.updateOne(
    { key: SINGLETON_KEY },
    { $setOnInsert: ABOUT_SEED },
    { upsert: true }
  );
  await SiteSettings.updateOne(
    { key: SINGLETON_KEY },
    { $setOnInsert: SITE_SETTINGS_SEED },
    { upsert: true }
  );
  await ThemeSettings.updateOne(
    { key: SINGLETON_KEY },
    { $setOnInsert: THEME_SETTINGS_SEED },
    { upsert: true }
  );
  await SeoSettings.updateOne(
    { key: SINGLETON_KEY },
    { $setOnInsert: SEO_SETTINGS_SEED },
    { upsert: true }
  );

  // Collections: idempotent upsert by stable natural key
  for (const cat of SKILL_CATEGORIES_SEED) {
    await SkillCategory.updateOne(
      { title: cat.title },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }

  for (const project of PROJECTS_SEED) {
    await Project.updateOne(
      { slug: project.slug },
      { $setOnInsert: project },
      { upsert: true }
    );
  }

  for (const exp of EXPERIENCE_SEED) {
    await Experience.updateOne(
      { company: exp.company, role: exp.role },
      { $setOnInsert: exp },
      { upsert: true }
    );
  }

  for (const edu of EDUCATION_SEED) {
    await Education.updateOne(
      { degree: edu.degree, institution: edu.institution },
      { $setOnInsert: edu },
      { upsert: true }
    );
  }

  for (const social of SOCIAL_LINKS_SEED) {
    await SocialLink.updateOne(
      { platform: social.platform },
      { $setOnInsert: social },
      { upsert: true }
    );
  }

  console.log("[seed:portfolio] Portfolio seed completed idempotently.");
}

seedPortfolio()
  .catch((err) => {
    console.error("[seed:portfolio] Failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
