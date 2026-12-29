import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport/index.js";

export interface ContactPayload {
  name: string;
  company: string;
  phone: string;
  email: string;
  requirement: string;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Simple sliding-window in-memory rate limiter (5 requests / 10 min / IP).
// Note: in serverless deployments memory is per-instance, so pair with WAF/Turnstile at scale.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const requestLog = new Map<string, number[]>();

export function getClientIp(
  headers?: Record<string, string | string[] | undefined>,
  fallbackAddress?: string
): string {
  const forwarded = headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(",")[0].trim();
  }
  const realIp = headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return fallbackAddress || "unknown";
}

export function checkRateLimit(clientKey: string, now = Date.now()): { allowed: boolean; retryAfterSec?: number } {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (requestLog.get(clientKey) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    requestLog.set(clientKey, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  requestLog.set(clientKey, recent);

  // Opportunistic cleanup so the map stays bounded
  if (requestLog.size > 500) {
    for (const [key, timestamps] of requestLog.entries()) {
      const valid = timestamps.filter((ts) => ts > cutoff);
      if (valid.length === 0) {
        requestLog.delete(key);
      } else {
        requestLog.set(key, valid);
      }
    }
  }

  return { allowed: true };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}

export function validateContactPayload(
  body: unknown
): { data: ContactPayload } | { honeypot: true } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }

  const raw = body as Record<string, unknown>;

  // Hidden honeypot field: real users leave this blank
  if (typeof raw.website === "string" && raw.website.trim().length > 0) {
    return { honeypot: true };
  }

  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const company = typeof raw.company === "string" ? raw.company.trim() : "";
  const phone = typeof raw.phone === "string" ? raw.phone.trim() : "";
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const requirement = typeof raw.requirement === "string" ? raw.requirement.trim() : "";

  if (!name || !company || !phone || !email || !requirement) {
    return { error: "All fields are required" };
  }

  if (name.length > 120 || company.length > 160 || email.length > 254 || requirement.length > 4000) {
    return { error: "One or more fields exceed the maximum allowed length" };
  }

  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 12) {
    return { error: "Please enter a valid phone number (10-12 digits)." };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  return {
    data: { name, company, phone, email, requirement },
  };
}

export async function sendContactEmail(
  data: ContactPayload
): Promise<{ status: number; body: Record<string, unknown> }> {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS;
  const emailHost = process.env.EMAIL_HOST?.trim() || "smtp.titan.email";
  const emailPort = Number(process.env.EMAIL_PORT) || 465;
  const emailSecure =
    process.env.EMAIL_SECURE !== undefined
      ? process.env.EMAIL_SECURE === "true"
      : emailPort === 465;
  const isProduction =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";

  const safeName = sanitizeHeaderValue(data.name);
  const safeCompany = sanitizeHeaderValue(data.company);
  const safeEmail = sanitizeHeaderValue(data.email);

  const mailOptions = {
    from: emailUser,
    to: "info@vetrox.co.in",
    subject: `New Contact Request from ${safeName} (${safeCompany})`,
    replyTo: safeEmail,
    text: [
      `Name: ${data.name}`,
      `Company: ${data.company}`,
      `Phone: ${data.phone}`,
      `Email: ${data.email}`,
      "",
      "Requirement:",
      data.requirement,
    ].join("\n"),
    html: `
      <h3>New Contact Request</h3>
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Company:</strong> ${escapeHtml(data.company)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Requirement:</strong></p>
      <p>${escapeHtml(data.requirement).replace(/\r?\n/g, "<br>")}</p>
    `,
  };

  if (!emailUser || !emailPass) {
    if (isProduction) {
      console.error("EMAIL_USER or EMAIL_PASS environment variables are missing in production.");
      return {
        status: 503,
        body: { error: "Contact service is temporarily unavailable. Please email info@vetrox.co.in directly." },
      };
    }

    console.warn("EMAIL_USER or EMAIL_PASS missing. Email simulation mode active (development only).");
    console.log(mailOptions.text);
    return { status: 200, body: { status: "ok", simulated: true } };
  }

  try {
    const enableDebug = process.env.SMTP_DEBUG === "true";
    const transportConfig: SMTPTransport.Options = emailHost.includes("gmail.com")
      ? {
          service: "gmail",
          auth: { user: emailUser, pass: emailPass },
          tls: { minVersion: "TLSv1.2" },
          debug: enableDebug,
          logger: enableDebug,
        }
      : {
          host: emailHost,
          port: emailPort,
          secure: emailSecure,
          auth: { user: emailUser, pass: emailPass },
          tls: { minVersion: "TLSv1.2" },
          debug: enableDebug,
          logger: enableDebug,
        };

    const transporter = nodemailer.createTransport(transportConfig);
    await transporter.sendMail(mailOptions);

    return { status: 200, body: { status: "ok" } };
  } catch (error) {
    console.error("SMTP delivery error:", error);
    return {
      status: 500,
      body: { error: "Unable to send your message right now. Please try again later or email info@vetrox.co.in directly." },
    };
  }
}
