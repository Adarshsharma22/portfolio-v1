import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  generateSessionToken,
  hashPassword,
  hashToken,
  isAllowedOrigin,
  normalizeEmail,
  verifyPassword,
  verifyPasswordConstantTime,
} from "../src/lib/auth-crypto";
import {
  clearAllRateLimits,
  checkRateLimit,
} from "../src/lib/rate-limit";
import {
  connectDB,
  isMongoConfigured,
  isValidObjectId,
  resetDbConnectionCache,
} from "../src/lib/db-core";
import { handleApiError, parseJsonBody } from "../src/lib/api-response";
import {
  verifyAdminCredentials,
  INVALID_CREDENTIALS_MESSAGE,
  LOGIN_EMAIL_LIMIT,
  LOGIN_IP_LIMIT,
} from "../src/services/auth.service";
import { adminLoginSchema } from "../src/validations/auth.schema";
import { runAdminSeed } from "../scripts/seed-admin";
import {
  AboutContent,
  AdminSession,
  AdminUser,
  AuditLog,
  ContactMessage,
  Education,
  Experience,
  Project,
  ResumeAsset,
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

async function expectValidationFailure(doc: { validate: () => Promise<void> }, msg: string) {
  await assert.rejects(() => doc.validate(), msg);
}

describe("Stage 3 Backend — MongoDB, Schemas, Auth, Seed & Rate Limit", () => {
  beforeEach(() => {
    clearAllRateLimits();
  });

  it("1. MongoDB connection handling fails gracefully when MONGODB_URI is unset", async () => {
    const prev = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;
    resetDbConnectionCache();

    assert.equal(isMongoConfigured(), false);
    await assert.rejects(() => connectDB(), /Missing required environment variable: MONGODB_URI/);

    assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
    assert.equal(isValidObjectId("not-an-object-id"), false);

    if (prev !== undefined) process.env.MONGODB_URI = prev;
  });

  it("2. Mongoose schemas validate seed data and reject invalid values", async () => {
    await new SiteProfile(PROFILE_SEED).validate();
    assert.equal(PROFILE_SEED.showPhonePublicly, false);
    await new AboutContent(ABOUT_SEED).validate();
    await new SiteSettings(SITE_SETTINGS_SEED).validate();
    await new SeoSettings(SEO_SETTINGS_SEED).validate();
    await new ThemeSettings(THEME_SETTINGS_SEED).validate();
    assert.equal(THEME_SETTINGS_SEED.defaultTheme, "black");

    for (const cat of SKILL_CATEGORIES_SEED) {
      await new SkillCategory(cat).validate();
    }
    const tools = SKILL_CATEGORIES_SEED.find((c) => c.title === "Tools & Technologies");
    assert.ok(tools);
    assert.equal(tools.items.includes("JWT Authentication"), false);
    assert.equal(tools.items.includes("Google OAuth 2.0"), false);

    for (const proj of PROJECTS_SEED) {
      await new Project(proj).validate();
      assert.equal(proj.githubUrl, "");
      assert.equal(proj.liveUrl, "");
    }
    const finance = PROJECTS_SEED.find((p) => p.slug === "finance-manager");
    assert.equal(finance?.bullets.length, 2);

    for (const exp of EXPERIENCE_SEED) await new Experience(exp).validate();
    for (const edu of EDUCATION_SEED) await new Education(edu).validate();
    for (const s of SOCIAL_LINKS_SEED) {
      await new SocialLink(s).validate();
      if (s.platform !== "Email") assert.equal(s.url, "");
    }

    const msg = new ContactMessage({
      name: "Visitor",
      email: "visitor@example.com",
      subject: "Hello",
      message: "Testing message schema",
    });
    await msg.validate();
    assert.equal(msg.status, "unread");
    assert.equal(msg.emailNotificationStatus, "pending");

    // Negative / invalid schema checks
    await expectValidationFailure(
      new ThemeSettings({ defaultTheme: "dark" }),
      "Should reject legacy theme id 'dark'"
    );
    await expectValidationFailure(
      new ThemeSettings({ defaultTheme: "black", enabledThemes: [] }),
      "Should reject empty enabledThemes"
    );
    await expectValidationFailure(
      new Project({ slug: "x", title: "X", shortDescription: "Desc", status: "archived" }),
      "Should reject invalid project status"
    );
    await expectValidationFailure(
      new ResumeAsset({
        label: "Resume",
        publicId: "pid",
        secureUrl: "https://example.com/r.pdf",
        originalFilename: "r.pdf",
        fileSizeBytes: 0,
      }),
      "Should reject zero-byte resume"
    );
    await expectValidationFailure(
      new AdminUser({ email: "a@b.com", passwordHash: "h", name: "Admin", role: "superadmin" }),
      "Should reject non-admin role"
    );

    assert.ok(AdminSession && AuditLog);
  });

  it("3. Email normalization works across helper and Zod login schema", () => {
    assert.equal(normalizeEmail("  Adarsh.Sharma@Example.COM  "), "adarsh.sharma@example.com");
    const parsed = adminLoginSchema.parse({
      email: "  Admin@Portfolio.DEV ",
      password: "MySecurePassword123",
    });
    assert.equal(parsed.email, "admin@portfolio.dev");

    assert.throws(() =>
      adminLoginSchema.parse({ email: "not-an-email", password: "abc" })
    );
    assert.throws(() =>
      adminLoginSchema.parse({ email: "admin@example.com", password: "" })
    );
  });

  it("4. Password hashing uses salted bcrypt and never stores plaintext", async () => {
    const plain = "UltraSecurePass!2026";
    const hash1 = await hashPassword(plain);
    const hash2 = await hashPassword(plain);

    assert.notEqual(hash1, plain);
    assert.notEqual(hash1, hash2); // unique salt per hash
    assert.ok(hash1.startsWith("$2"));
    assert.equal(await verifyPassword(plain, hash1), true);
    assert.equal(await verifyPassword("WrongPassword!", hash1), false);
    assert.equal(await verifyPasswordConstantTime(plain), false);
  });

  it("5. Login succeeds with valid creds and hides email existence on failure", async () => {
    const passwordHash = await hashPassword("ValidAdminPass!99");
    const fakeUser = {
      id: "507f1f77bcf86cd799439011",
      email: "admin@example.com",
      name: "Adarsh Sharma",
      role: "admin" as const,
      passwordHash,
    };
    const findUserByEmail = async (email: string) =>
      email === fakeUser.email ? fakeUser : null;

    const ok = await verifyAdminCredentials({
      email: "admin@example.com",
      password: "ValidAdminPass!99",
      clientIp: "203.0.113.10",
      findUserByEmail,
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal("passwordHash" in ok.user, false);
      assert.equal(ok.user.email, "admin@example.com");
    }

    const wrongPwd = await verifyAdminCredentials({
      email: "admin@example.com",
      password: "WrongPassword!99",
      clientIp: "203.0.113.11",
      findUserByEmail,
    });
    const unknownEmail = await verifyAdminCredentials({
      email: "missing@example.com",
      password: "WrongPassword!99",
      clientIp: "203.0.113.12",
      findUserByEmail,
    });

    assert.equal(wrongPwd.ok, false);
    assert.equal(unknownEmail.ok, false);
    assert.equal(wrongPwd.message, INVALID_CREDENTIALS_MESSAGE);
    assert.equal(unknownEmail.message, INVALID_CREDENTIALS_MESSAGE);
  });

  it("6-8. Session creation, hashing, expiration check, and logout invalidation", () => {
    const sessions = new Map<string, { userId: string; expiresAt: Date }>();
    const rawToken = generateSessionToken();
    const tokenHash = hashToken(rawToken);
    const future = new Date(Date.now() + 60_000);

    // Raw token never stored as key
    sessions.set(tokenHash, { userId: "admin1", expiresAt: future });
    assert.equal(sessions.has(rawToken), false);

    // Active session lookup succeeds
    const validate = (token: string, now: Date) => {
      const s = sessions.get(hashToken(token));
      return s && s.expiresAt > now ? s : null;
    };
    assert.ok(validate(rawToken, new Date()));

    // Expired session fails validation
    const afterExpiry = new Date(Date.now() + 120_000);
    assert.equal(validate(rawToken, afterExpiry), null);

    // Logout deletes session and invalidates immediately
    sessions.delete(hashToken(rawToken));
    assert.equal(validate(rawToken, new Date()), null);
  });

  it("9. Unauthorized, CSRF Origin, and malformed JSON error responses", async () => {
    assert.equal(isAllowedOrigin("https://site.test", "site.test"), true);
    assert.equal(isAllowedOrigin("https://attacker.test", "site.test"), false);
    assert.equal(isAllowedOrigin("invalid", "site.test"), false);

    const unauthRes = handleApiError(new Error("UNAUTHORIZED"));
    assert.equal(unauthRes.status, 401);

    const csrfRes = handleApiError(new Error("INVALID_ORIGIN"));
    assert.equal(csrfRes.status, 403);

    const badReq = new Request("http://localhost:3000/api/admin/auth/login", {
      method: "POST",
      body: "{bad json",
      headers: { "content-type": "application/json" },
    });
    await assert.rejects(() => parseJsonBody(badReq), /INVALID_JSON/);
    const badJsonRes = handleApiError(new Error("INVALID_JSON"));
    assert.equal(badJsonRes.status, 400);

    const dbFailRes = handleApiError(new Error("Database connection failed: timeout"));
    assert.equal(dbFailRes.status, 503);
    const body = (await dbFailRes.json()) as { error: string };
    assert.equal(body.error, "Database service unavailable");
  });

  it("10. Admin seed script is idempotent and never overwrites existing password", async () => {
    const store = new Map<
      string,
      { email: string; passwordHash: string; name: string; role: "admin" }
    >();
    const repo = {
      findByEmail: async (email: string) => store.get(email) ?? null,
      create: async (doc: {
        email: string;
        passwordHash: string;
        name: string;
        role: "admin";
      }) => {
        store.set(doc.email, doc);
        return { email: doc.email };
      },
    };

    const first = await runAdminSeed({
      email: "  Owner@Example.COM ",
      password: "InitialPassword!123",
      repo,
    });
    assert.equal(first.status, "created");
    assert.equal(first.email, "owner@example.com");
    const savedHash = store.get("owner@example.com")?.passwordHash ?? "";
    assert.equal(await verifyPassword("InitialPassword!123", savedHash), true);

    // Re-running with different password must preserve original password!
    const second = await runAdminSeed({
      email: "owner@example.com",
      password: "DifferentPassword!999",
      repo,
    });
    assert.equal(second.status, "already_exists");
    assert.equal(store.size, 1);
    assert.equal(store.get("owner@example.com")?.passwordHash, savedHash);
    assert.equal(await verifyPassword("InitialPassword!123", savedHash), true);

    await assert.rejects(
      () => runAdminSeed({ email: "x@y.com", password: "short", repo }),
      /at least 10 characters/
    );
    await assert.rejects(
      () => runAdminSeed({ email: "invalid", password: "ValidLongPassword!", repo }),
      /valid email/
    );
  });

  it("11. Login rate limiter enforces per-email and per-IP thresholds", async () => {
    const passwordHash = await hashPassword("RightPassword!123");
    const findUserByEmail = async (email: string) =>
      email === "admin@example.com"
        ? { id: "1", email, name: "Adarsh", role: "admin" as const, passwordHash }
        : null;

    // Exhaust per-email limit using distinct IPs
    for (let i = 0; i < LOGIN_EMAIL_LIMIT; i++) {
      const res = await verifyAdminCredentials({
        email: "admin@example.com",
        password: "WrongPassword!",
        clientIp: `198.51.100.${i}`,
        findUserByEmail,
      });
      assert.equal(res.ok, false);
      assert.equal(res.reason, "invalid_credentials");
    }

    const emailBlocked = await verifyAdminCredentials({
      email: "admin@example.com",
      password: "RightPassword!123",
      clientIp: "198.51.100.200",
      findUserByEmail,
    });
    assert.equal(emailBlocked.ok, false);
    assert.equal(emailBlocked.reason, "rate_limited");
    assert.ok((emailBlocked.retryAfterSeconds ?? 0) > 0);

    // Generic bucket limit check matches LOGIN_IP_LIMIT
    clearAllRateLimits();
    for (let i = 0; i < LOGIN_IP_LIMIT; i++) {
      assert.equal(checkRateLimit("ip-test", { limit: LOGIN_IP_LIMIT, windowMs: 60_000 }).allowed, true);
    }
    assert.equal(checkRateLimit("ip-test", { limit: LOGIN_IP_LIMIT, windowMs: 60_000 }).allowed, false);
  });
});
