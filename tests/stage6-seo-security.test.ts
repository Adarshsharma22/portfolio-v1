import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPersonJsonLd,
  buildRobotsConfig,
  buildSitemapEntries,
  resolveProductionBaseUrl,
  safeJsonLdStringify,
} from "../src/lib/seo";
import type { PublicPortfolioData } from "../src/types/portfolio";
import fs from "node:fs";
import path from "node:path";
import { THEME_OPTIONS, isThemeName } from "../src/types/theme";
import { themeSettingsSchema } from "../src/validations/cms.schema";
import { ThemeSettings } from "../src/models";
import nextConfig from "../next.config";

const samplePortfolio: PublicPortfolioData = {
  dataSource: "verified-resume-seed",
  profile: {
    fullName: "Adarsh Sharma",
    firstName: "Adarsh",
    lastName: "Sharma",
    headline: "Full Stack Web Developer",
    email: "adarshsharma6222@gmail.com",
    phone: "+91 9321762587",
    showPhonePublicly: false,
    location: "Mumbai, Maharashtra",
    availabilityLabel: "Web Developer Intern",
    isAvailable: true,
    photo: { url: "/images/adarsh-portrait-fallback.jpg", alt: "Adarsh", focalX: 56, focalY: 26 },
  },
  about: {
    greeting: "Hello",
    paragraphs: ["Bio"],
    objective: "Objective",
    objectiveHighlights: [],
    highlights: [],
    showPortrait: true,
  },
  skills: [],
  projects: [
    {
      id: "1",
      slug: "published-app",
      title: "Published App",
      shortDescription: "Desc",
      bullets: [],
      techStack: ["Next.js"],
      category: "Full-Stack",
      githubUrl: "",
      liveUrl: "",
      coverImage: { url: "", alt: "", focalX: 50, focalY: 50 },
      isFeatured: true,
    },
  ],
  experience: [
    {
      id: "e1",
      company: "Simtrak Solutions",
      role: "Web Developer Intern",
      stackFocus: "JobOne",
      location: "",
      startDate: "2026-09-25T00:00:00.000Z",
      endDate: null,
      isCurrent: true,
      bullets: [],
    },
  ],
  education: [
    {
      id: "ed1",
      degree: "B.Sc. IT",
      institution: "D.G. Ruparel College",
      location: "Mumbai",
      startDate: "2023-07-01T00:00:00.000Z",
      endDate: "2026-04-01T00:00:00.000Z",
      isCurrent: false,
      gradeOrNote: "",
    },
  ],
  socialLinks: [
    {
      id: "s1",
      platform: "Email",
      label: "Email",
      iconKey: "mail",
      url: "mailto:adarshsharma6222@gmail.com",
      showInHero: true,
      showInFooter: true,
    },
    {
      id: "s2",
      platform: "GitHub",
      label: "GitHub",
      iconKey: "github",
      url: "",
      showInHero: true,
      showInFooter: true,
    },
  ],
  resume: null,
  settings: {
    siteName: "Adarsh Sharma",
    copyrightText: "© 2026 Adarsh Sharma",
    contactFormEnabled: true,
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
  },
  themeSettings: {
    defaultTheme: "black",
    enabledThemes: ["black", "white", "signature", "green"],
    allowUserSwitching: true,
  },
  seo: {
    titleTemplate: "%s | Adarsh Sharma",
    defaultTitle: "Adarsh Sharma — Full Stack Web Developer",
    metaDescription: "Portfolio",
    keywords: [],
    canonicalUrl: "",
    ogImage: { url: "", alt: "" },
    twitterCard: "summary_large_image",
    allowIndexing: true,
  },
};

describe("Stage 6 — SEO, Privacy, JSON-LD & Security Headers", () => {
  it("1. resolveProductionBaseUrl never invents domains or accepts localhost", () => {
    assert.equal(resolveProductionBaseUrl("", ""), null);
    assert.equal(resolveProductionBaseUrl("", "http://localhost:3000"), null);
    assert.equal(resolveProductionBaseUrl("not-a-url", "http://127.0.0.1:3000"), null);
    assert.equal(
      resolveProductionBaseUrl("https://portfolio.example.com/some-path", ""),
      "https://portfolio.example.com"
    );
  });

  it("2. robots.ts disallows /admin & /api, omits sitemap without real domain, and obeys allowIndexing=false", () => {
    const robotsNoDomain = buildRobotsConfig({ allowIndexing: true, baseUrl: null });
    assert.equal("sitemap" in robotsNoDomain, false);
    assert.deepEqual(
      (robotsNoDomain.rules as { disallow?: string[] }).disallow,
      ["/admin", "/admin/", "/api", "/api/"]
    );

    const robotsWithDomain = buildRobotsConfig({
      allowIndexing: true,
      baseUrl: "https://portfolio.example.com",
    });
    assert.equal(robotsWithDomain.sitemap, "https://portfolio.example.com/sitemap.xml");

    const robotsBlocked = buildRobotsConfig({
      allowIndexing: false,
      baseUrl: "https://portfolio.example.com",
    });
    assert.equal((robotsBlocked.rules as { disallow?: string }).disallow, "/");
  });

  it("3. sitemap.ts stays empty without real domain and excludes draft projects", () => {
    assert.deepEqual(
      buildSitemapEntries({
        baseUrl: null,
        projects: [{ slug: "published-app", status: "published" }],
      }),
      []
    );

    const entries = buildSitemapEntries({
      baseUrl: "https://portfolio.example.com",
      projects: [
        { slug: "published-app", status: "published" },
        { slug: "secret-draft", status: "draft" },
      ],
    });
    assert.equal(entries.length, 2);
    assert.equal(entries[0].url, "https://portfolio.example.com/");
    assert.equal(entries[1].url, "https://portfolio.example.com/projects/published-app");
  });

  it("4. Person JSON-LD omits hidden phone, omits empty sameAs, and escapes </script>", () => {
    const jsonLd = buildPersonJsonLd(samplePortfolio, null);
    assert.equal(jsonLd["@type"], "Person");
    assert.equal("telephone" in jsonLd, false);
    assert.equal("sameAs" in jsonLd, false);
    assert.equal("url" in jsonLd, false);

    const serialized = safeJsonLdStringify({ bio: "</script><script>alert(1)</script>" });
    assert.equal(serialized.includes("</script>"), false);
    assert.ok(serialized.includes("\\u003c/script>"));
  });

  it("5. next.config.ts exposes security headers, allows same-origin resume preview framing, and disables X-Powered-By", async () => {
    assert.equal(nextConfig.poweredByHeader, false);
    assert.equal(typeof nextConfig.headers, "function");

    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === "/((?!api/public/resume/download).*)");
    assert.ok(globalRule, "Expected global security headers rule");
    const keys = globalRule.headers.map((h) => h.key);
    assert.ok(keys.includes("Content-Security-Policy"));
    assert.ok(keys.includes("X-Content-Type-Options"));
    assert.ok(keys.includes("X-Frame-Options"));
    assert.ok(keys.includes("Referrer-Policy"));
    assert.ok(keys.includes("Permissions-Policy"));
    assert.ok(keys.includes("Cross-Origin-Opener-Policy"));
    assert.equal(
      globalRule.headers.find((h) => h.key === "X-Frame-Options")?.value,
      "DENY"
    );

    const resumeRule = rules.find((r) => r.source === "/api/public/resume/download");
    assert.ok(resumeRule, "Expected dedicated resume preview header rule");
    assert.equal(
      resumeRule.headers.find((h) => h.key === "X-Frame-Options")?.value,
      "SAMEORIGIN"
    );
    assert.ok(
      resumeRule.headers
        .find((h) => h.key === "Content-Security-Policy")
        ?.value.includes("frame-ancestors 'self'")
    );

    const adminRule = rules.find((r) => r.source === "/admin/:path*");
    assert.ok(adminRule?.headers.some((h) => h.key === "X-Robots-Tag" && h.value.includes("noindex")));
    const apiRule = rules.find((r) => r.source === "/api/:path*");
    assert.ok(apiRule?.headers.some((h) => h.key === "X-Robots-Tag" && h.value.includes("noindex")));
  });

  it("6. Green theme is integrated across config, validation, Mongoose model, and globals.css", async () => {
    assert.equal(isThemeName("green"), true);
    assert.equal(isThemeName("black"), true);
    assert.equal(isThemeName("white"), true);
    assert.equal(isThemeName("signature"), true);
    assert.equal(isThemeName("purple"), false);
    assert.equal(THEME_OPTIONS.length, 4);
    assert.ok(THEME_OPTIONS.some((t) => t.id === "green"));

    const parsed = themeSettingsSchema.parse({
      defaultTheme: "green",
      enabledThemes: ["black", "white", "signature", "green"],
      allowUserSwitching: true,
    });
    assert.equal(parsed.defaultTheme, "green");

    const doc = new ThemeSettings({
      defaultTheme: "green",
      enabledThemes: ["black", "white", "signature", "green"],
    });
    await doc.validate();

    const css = fs.readFileSync(
      path.join(process.cwd(), "src/app/globals.css"),
      "utf8"
    ).toLowerCase();
    assert.ok(css.includes('[data-theme="green"]'));
    for (const hex of ["#0f0f0f", "#202020", "#5dd62c", "#337418", "#f8f8f8"]) {
      assert.ok(css.includes(hex), `Missing Green theme color ${hex}`);
    }
  });
});
