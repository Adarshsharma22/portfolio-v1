import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sendContactEmailNotification } from "../src/lib/email";
import {
  projectSchema,
  resumeCreateSchema,
  socialLinkSchema,
  themeSettingsSchema,
  uploadSignSchema,
} from "../src/validations/cms.schema";
import { contactFormSchema } from "../src/validations/contact.schema";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_RESUME_BYTES,
} from "../src/lib/constants";

describe("Stage 5 — Email, Uploads, CMS Validations & Contact Persistence", () => {
  const samplePayload = {
    name: "Jane <script>alert(1)</script>",
    email: "jane@example.com",
    subject: "Interview Invitation",
    message: "Hello!\nWe loved your portfolio.",
    submittedAt: new Date("2026-12-21T10:00:00.000Z"),
  };

  it("1. Email provider 'none' returns skipped honestly without sending", async () => {
    const res = await sendContactEmailNotification(samplePayload, {
      env: {
        NODE_ENV: "test",
        SESSION_TTL_DAYS: 7,
        EMAIL_PROVIDER: "none",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
      },
    });
    assert.equal(res.status, "skipped");
    assert.match(res.error, /disabled/i);
  });

  it("2. Resend provider sends escaped HTML & handles HTTP failure gracefully", async () => {
    let capturedBody = "";
    const okRes = await sendContactEmailNotification(samplePayload, {
      env: {
        NODE_ENV: "test",
        SESSION_TTL_DAYS: 7,
        EMAIL_PROVIDER: "resend",
        RESEND_API_KEY: "re_test_key",
        CONTACT_NOTIFY_TO: "owner@example.com",
        CONTACT_NOTIFY_FROM: "Portfolio <noreply@example.com>",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
      },
      fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
        capturedBody = String(init?.body ?? "");
        return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
      }) as typeof fetch,
    });

    assert.equal(okRes.status, "sent");
    const parsedBody = JSON.parse(capturedBody) as { html: string; text: string };
    assert.equal(parsedBody.html.includes("<script>"), false, "HTML must be escaped");
    assert.ok(parsedBody.html.includes("&lt;script&gt;"));

    const failRes = await sendContactEmailNotification(samplePayload, {
      env: {
        NODE_ENV: "test",
        SESSION_TTL_DAYS: 7,
        EMAIL_PROVIDER: "resend",
        RESEND_API_KEY: "re_test_key",
        CONTACT_NOTIFY_TO: "owner@example.com",
        CONTACT_NOTIFY_FROM: "Portfolio <noreply@example.com>",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
      },
      fetchImpl: (async () => new Response("err", { status: 500 })) as typeof fetch,
    });
    assert.equal(failRes.status, "failed");
    assert.match(failRes.error, /500/);
  });

  it("3. SMTP provider delivers via transporter and captures errors without throwing", async () => {
    let sentArgs: unknown = null;
    const okRes = await sendContactEmailNotification(samplePayload, {
      env: {
        NODE_ENV: "test",
        SESSION_TTL_DAYS: 7,
        EMAIL_PROVIDER: "smtp",
        SMTP_HOST: "smtp.example.com",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
        SMTP_USER: "user",
        SMTP_PASS: "pass",
        CONTACT_NOTIFY_TO: "owner@example.com",
        CONTACT_NOTIFY_FROM: "noreply@example.com",
      },
      createTransportImpl: (() => ({
        sendMail: async (args: unknown) => {
          sentArgs = args;
        },
      })) as unknown as typeof import("nodemailer").createTransport,
    });
    assert.equal(okRes.status, "sent");
    assert.ok(sentArgs);

    const errRes = await sendContactEmailNotification(samplePayload, {
      env: {
        NODE_ENV: "test",
        SESSION_TTL_DAYS: 7,
        EMAIL_PROVIDER: "smtp",
        SMTP_HOST: "smtp.example.com",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
        SMTP_USER: "user",
        SMTP_PASS: "pass",
        CONTACT_NOTIFY_TO: "owner@example.com",
        CONTACT_NOTIFY_FROM: "noreply@example.com",
      },
      createTransportImpl: (() => ({
        sendMail: async () => {
          throw new Error("Connection refused");
        },
      })) as unknown as typeof import("nodemailer").createTransport,
    });
    assert.equal(errRes.status, "failed");
    assert.match(errRes.error, /Connection refused/);
  });

  it("4. Contact form Zod schema validates fields and rejects honeypot spam", () => {
    const valid = contactFormSchema.parse({
      name: "Adarsh",
      email: "adarsh@example.com",
      subject: "Hello world",
      message: "This is a valid test message.",
      website: "",
    });
    assert.equal(valid.email, "adarsh@example.com");

    assert.throws(() =>
      contactFormSchema.parse({
        name: "Bot",
        email: "bot@spam.test",
        subject: "Buy now",
        message: "Spam payload message body here",
        website: "https://spam.example",
      })
    );
  });

  it("5. CMS schemas enforce slugs, safe URLs, theme consistency, and PDF limits", () => {
    const proj = projectSchema.parse({
      title: "My Awesome App!",
      slug: "My Awesome App!",
      shortDescription: "A verified full-stack project description.",
      githubUrl: "",
      liveUrl: "",
    });
    assert.equal(proj.slug, "my-awesome-app");

    assert.throws(() =>
      projectSchema.parse({
        title: "Bad URL",
        slug: "bad-url",
        shortDescription: "Testing javascript URL rejection",
        githubUrl: "javascript:alert(1)",
      })
    );

    assert.throws(() =>
      socialLinkSchema.parse({
        platform: "X",
        label: "X",
        url: "javascript:void(0)",
      })
    );

    assert.throws(() =>
      themeSettingsSchema.parse({
        defaultTheme: "signature",
        enabledThemes: ["black", "white"],
        allowUserSwitching: true,
      })
    );

    assert.throws(() =>
      resumeCreateSchema.parse({
        label: "Resume",
        versionTag: "v1",
        publicId: "portfolio/resume/x",
        secureUrl: "http://insecure.example.com/r.pdf",
        originalFilename: "r.pdf",
        fileSizeBytes: 1024,
      })
    );

    assert.throws(() =>
      resumeCreateSchema.parse({
        label: "Huge Resume",
        versionTag: "v1",
        publicId: "portfolio/resume/big",
        secureUrl: "https://res.cloudinary.com/demo/raw/upload/big.pdf",
        originalFilename: "big.pdf",
        fileSizeBytes: MAX_RESUME_BYTES + 1,
      })
    );

    const validUpload = uploadSignSchema.parse({
      folder: "projects",
      mimeType: ALLOWED_IMAGE_MIME_TYPES[0],
      fileSizeBytes: MAX_IMAGE_BYTES,
    });
    assert.equal(validUpload.folder, "projects");
  });
});
