import nodemailer from "nodemailer";
import { getServerEnv } from "./env";

export interface ContactNotificationPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: Date;
}

export interface EmailDeliveryResult {
  status: "sent" | "failed" | "skipped";
  error: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailContent(payload: ContactNotificationPayload) {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeSubject = escapeHtml(payload.subject);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br/>");
  const timestamp = payload.submittedAt.toISOString();

  return {
    subject: `[Portfolio Contact] ${payload.subject}`,
    text: [
      `New contact message received on your portfolio`,
      ``,
      `From: ${payload.name} <${payload.email}>`,
      `Subject: ${payload.subject}`,
      `Submitted: ${timestamp}`,
      ``,
      payload.message,
    ].join("\n"),
    html: `
      <div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#111;">
        <h2 style="margin:0 0 12px;">New Portfolio Contact Message</h2>
        <p style="margin:4px 0;"><strong>From:</strong> ${safeName} (&lt;${safeEmail}&gt;)</p>
        <p style="margin:4px 0;"><strong>Subject:</strong> ${safeSubject}</p>
        <p style="margin:4px 0;color:#555;font-size:12px;"><strong>Submitted:</strong> ${timestamp}</p>
        <hr style="border:none;border-top:1px solid #e5e5e5;margin:16px 0;" />
        <p style="margin:0;white-space:normal;">${safeMessage}</p>
      </div>
    `,
  };
}

export function getEmailProviderStatus() {
  const env = getServerEnv();
  if (env.EMAIL_PROVIDER === "none") {
    return { provider: "none" as const, configured: false };
  }
  if (env.EMAIL_PROVIDER === "resend") {
    return {
      provider: "resend" as const,
      configured: Boolean(
        env.RESEND_API_KEY && env.CONTACT_NOTIFY_TO && env.CONTACT_NOTIFY_FROM
      ),
    };
  }
  return {
    provider: "smtp" as const,
    configured: Boolean(
      env.SMTP_HOST &&
        env.SMTP_USER &&
        env.SMTP_PASS &&
        env.CONTACT_NOTIFY_TO &&
        env.CONTACT_NOTIFY_FROM
    ),
  };
}

export async function sendContactEmailNotification(
  payload: ContactNotificationPayload,
  deps?: {
    env?: ReturnType<typeof getServerEnv>;
    fetchImpl?: typeof fetch;
    createTransportImpl?: typeof nodemailer.createTransport;
  }
): Promise<EmailDeliveryResult> {
  const env = deps?.env ?? getServerEnv();

  if (env.EMAIL_PROVIDER === "none") {
    return { status: "skipped", error: "Email provider is disabled (none)." };
  }

  if (!env.CONTACT_NOTIFY_TO || !env.CONTACT_NOTIFY_FROM) {
    return {
      status: "skipped",
      error: "CONTACT_NOTIFY_TO or CONTACT_NOTIFY_FROM is not configured.",
    };
  }

  const content = buildEmailContent(payload);

  if (env.EMAIL_PROVIDER === "resend") {
    if (!env.RESEND_API_KEY) {
      return { status: "skipped", error: "RESEND_API_KEY is not configured." };
    }
    try {
      const fetchFn = deps?.fetchImpl ?? fetch;
      const response = await fetchFn("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.CONTACT_NOTIFY_FROM,
          to: [env.CONTACT_NOTIFY_TO],
          reply_to: payload.email,
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
      });
      if (!response.ok) {
        return {
          status: "failed",
          error: `Resend responded with HTTP ${response.status}.`,
        };
      }
      return { status: "sent", error: "" };
    } catch (err) {
      return {
        status: "failed",
        error: err instanceof Error ? err.message.slice(0, 300) : "Resend delivery failed.",
      };
    }
  }

  // SMTP provider
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return {
      status: "skipped",
      error: "SMTP credentials are incomplete.",
    };
  }

  try {
    const createTransport = deps?.createTransportImpl ?? nodemailer.createTransport;
    const transporter = createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: env.CONTACT_NOTIFY_FROM,
      to: env.CONTACT_NOTIFY_TO,
      replyTo: payload.email,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
    return { status: "sent", error: "" };
  } catch (err) {
    return {
      status: "failed",
      error: err instanceof Error ? err.message.slice(0, 300) : "SMTP delivery failed.",
    };
  }
}
