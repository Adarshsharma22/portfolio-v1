import { OrbitalRings } from "@/components/ui";
import { Navbar } from "@/components/public/Navbar";
import { Hero } from "@/components/public/Hero";
import { AboutSection } from "@/components/public/AboutSection";
import { ObjectiveSection } from "@/components/public/ObjectiveSection";
import { SkillsBento } from "@/components/public/SkillsBento";
import { ProjectsSection } from "@/components/public/ProjectsSection";
import { ExperienceSection } from "@/components/public/ExperienceSection";
import { EducationSection } from "@/components/public/EducationSection";
import { ResumeSection } from "@/components/public/ResumeSection";
import { ContactSection } from "@/components/public/ContactSection";
import { Footer } from "@/components/public/Footer";
import { PersonJsonLd } from "@/components/public/PersonJsonLd";
import { getPublicEnv } from "@/lib/env";
import { resolveProductionBaseUrl } from "@/lib/seo";
import { getPublicPortfolioData } from "@/services/public-content.service";

export default async function HomePage() {
  const data = await getPublicPortfolioData();
  const {
    profile,
    about,
    skills,
    projects,
    experience,
    education,
    socialLinks,
    resume,
    settings,
    themeSettings,
  } = data;

  const vis = settings.sectionVisibility;

  const navItems = [
    vis.about && { id: "about", label: "About", href: "#about" },
    vis.skills && skills.length > 0 && { id: "skills", label: "Skills", href: "#skills" },
    vis.projects && { id: "projects", label: "Projects", href: "#projects" },
    vis.experience && experience.length > 0 && { id: "experience", label: "Experience", href: "#experience" },
    vis.education && education.length > 0 && { id: "education", label: "Education", href: "#education" },
    vis.resume && { id: "resume", label: "Resume", href: "#resume" },
    vis.contact && { id: "contact", label: "Contact", href: "#contact" },
  ].filter((item): item is { id: string; label: string; href: string } => Boolean(item));

  const heroSocials = socialLinks.filter((s) => s.showInHero);
  const footerSocials = socialLinks.filter((s) => s.showInFooter);
  const featuredProjects = projects.filter((p) => p.isFeatured);
  const baseUrl = resolveProductionBaseUrl(
    data.seo.canonicalUrl,
    getPublicEnv().NEXT_PUBLIC_SITE_URL
  );

  return (
    <div className="min-h-screen bg-canvas px-0 py-0 sm:px-4 sm:py-5 lg:px-8 lg:py-7 theme-transition">
      <PersonJsonLd data={data} baseUrl={baseUrl} />
      <div className="editorial-frame mx-auto max-w-[1280px] theme-transition">
        <OrbitalRings />

        <Navbar
          firstName={profile.firstName}
          lastName={profile.lastName}
          items={navItems}
          allowThemeSwitching={themeSettings.allowUserSwitching}
        />

        <main>
          {vis.hero && (
            <Hero
              profile={profile}
              about={about}
              featuredProjects={featuredProjects}
              heroSocials={heroSocials}
              resume={resume}
              showProjectsLink={vis.projects}
              showContactLink={vis.contact}
              showResumeLink={vis.resume}
            />
          )}

          {vis.about && <AboutSection profile={profile} about={about} />}

          {about.objective && (
            <ObjectiveSection
              objective={about.objective}
              highlights={about.objectiveHighlights}
            />
          )}

          {vis.skills && <SkillsBento skills={skills} />}

          {vis.projects && <ProjectsSection projects={projects} />}

          {vis.experience && <ExperienceSection experience={experience} />}

          {vis.education && <EducationSection education={education} />}

          {vis.resume && <ResumeSection profile={profile} resume={resume} />}

          {vis.contact && (
            <ContactSection
              profile={profile}
              socialLinks={socialLinks}
              formEnabled={settings.contactFormEnabled}
            />
          )}
        </main>

        <Footer
          profile={profile}
          settings={settings}
          navItems={navItems}
          footerSocials={footerSocials}
        />
      </div>
    </div>
  );
}
