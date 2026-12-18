import { eq } from "drizzle-orm";
import { decryptJson } from "../crypto";
import { getDb, siteSettings } from "../db";
import { getEnvVar } from "../db/runtime-env";

export const EMAIL_PROVIDERS = [
  "resend",
  "brevo",
  "zeptomail",
  "postmark",
  "mailgun",
  "webhook",
  "disabled",
] as const;

export type EmailProviderId = (typeof EMAIL_PROVIDERS)[number];

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
};

export type EmailDispatchResult = {
  status: "sent" | "failed" | "unconfigured";
  error: string | null;
};

function assertSafeWebhookUrl(rawUrl: string): URL {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:") {
    throw new Error("Webhook URL must use https://.");
  }
  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.startsWith("169.254.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.")
  ) {
    throw new Error("Webhook URL cannot target internal or loopback addresses.");
  }
  return url;
}

export async function dispatchViaEmailProvider(
  provider: EmailProviderId,
  cfg: Record<string, string>,
  message: EmailMessage,
): Promise<EmailDispatchResult> {
  if (provider === "disabled") {
    return { status: "unconfigured", error: null };
  }

  try {
    switch (provider) {
      case "resend": {
        const apiKey = cfg["apiKey"]?.trim() || getEnvVar("RESEND_API_KEY");
        const fromEmail = cfg["fromEmail"]?.trim() || getEnvVar("ENQUIRY_FROM_EMAIL");
        if (!apiKey || !fromEmail) {
          return { status: "unconfigured", error: "Resend API key or From Email is missing." };
        }
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [message.to],
            subject: message.subject,
            text: message.text,
            ...(message.replyTo ? { reply_to: message.replyTo } : {}),
          }),
        });
        if (!res.ok) {
          return { status: "failed", error: `Resend rejected request (${res.status}).` };
        }
        return { status: "sent", error: null };
      }

      case "brevo": {
        const apiKey = cfg["apiKey"]?.trim();
        const fromEmail = cfg["fromEmail"]?.trim();
        const fromName = cfg["fromName"]?.trim() || "Méntämark Advisory";
        if (!apiKey || !fromEmail) {
          return { status: "unconfigured", error: "Brevo API key or From Email is missing." };
        }
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: { name: fromName, email: fromEmail },
            to: [{ email: message.to }],
            subject: message.subject,
            textContent: message.text,
            ...(message.replyTo ? { replyTo: { email: message.replyTo } } : {}),
          }),
        });
        if (!res.ok) {
          return { status: "failed", error: `Brevo rejected request (${res.status}).` };
        }
        return { status: "sent", error: null };
      }

      case "zeptomail": {
        const token = cfg["sendMailToken"]?.trim();
        const region = cfg["region"]?.trim() || "com";
        const fromEmail = cfg["fromEmail"]?.trim();
        const allowedRegions = new Set(["com", "eu", "in", "com.au", "jp"]);
        if (!token || !fromEmail || !allowedRegions.has(region)) {
          return { status: "unconfigured", error: "ZeptoMail token, region, or From Email is invalid." };
        }
        const res = await fetch(`https://api.zeptomail.${region}/v1.1/email`, {
          method: "POST",
          headers: {
            Authorization: `Zoho-enczapikey ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: { address: fromEmail },
            to: [{ email_address: { address: message.to } }],
            subject: message.subject,
            textbody: message.text,
            ...(message.replyTo ? { reply_to: [{ address: message.replyTo }] } : {}),
          }),
        });
        if (!res.ok) {
          return { status: "failed", error: `ZeptoMail rejected request (${res.status}).` };
        }
        return { status: "sent", error: null };
      }

      case "postmark": {
        const token = cfg["serverToken"]?.trim();
        const fromEmail = cfg["fromEmail"]?.trim();
        if (!token || !fromEmail) {
          return { status: "unconfigured", error: "Postmark Server Token or From Email is missing." };
        }
        const res = await fetch("https://api.postmarkapp.com/email", {
          method: "POST",
          headers: {
            "X-Postmark-Server-Token": token,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            From: fromEmail,
            To: message.to,
            Subject: message.subject,
            TextBody: message.text,
            ...(message.replyTo ? { ReplyTo: message.replyTo } : {}),
          }),
        });
        if (!res.ok) {
          return { status: "failed", error: `Postmark rejected request (${res.status}).` };
        }
        return { status: "sent", error: null };
      }

      case "mailgun": {
        const apiKey = cfg["apiKey"]?.trim();
        const domain = cfg["domain"]?.trim();
        const region = cfg["region"]?.trim() === "eu" ? "eu" : "us";
        const fromEmail = cfg["fromEmail"]?.trim();
        if (!apiKey || !domain || !fromEmail) {
          return { status: "unconfigured", error: "Mailgun API key, Domain, or From Email is missing." };
        }
        const host = region === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
        const form = new FormData();
        form.append("from", fromEmail);
        form.append("to", message.to);
        form.append("subject", message.subject);
        form.append("text", message.text);
        if (message.replyTo) form.append("h:Reply-To", message.replyTo);

        const res = await fetch(`https://${host}/v3/${encodeURIComponent(domain)}/messages`, {
          method: "POST",
          headers: { Authorization: `Basic ${btoa(`api:${apiKey}`)}` },
          body: form,
        });
        if (!res.ok) {
          return { status: "failed", error: `Mailgun rejected request (${res.status}).` };
        }
        return { status: "sent", error: null };
      }

      case "webhook": {
        const rawUrl = cfg["webhookUrl"]?.trim();
        if (!rawUrl) {
          return { status: "unconfigured", error: "Webhook URL is missing." };
        }
        const safeUrl = assertSafeWebhookUrl(rawUrl);
        const bearerSecret = cfg["bearerSecret"]?.trim();
        const res = await fetch(safeUrl.toString(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(bearerSecret ? { Authorization: `Bearer ${bearerSecret}` } : {}),
          },
          body: JSON.stringify({
            to: message.to,
            subject: message.subject,
            text: message.text,
            replyTo: message.replyTo ?? null,
            sentAt: new Date().toISOString(),
          }),
        });
        if (!res.ok) {
          return { status: "failed", error: `Webhook returned ${res.status}.` };
        }
        return { status: "sent", error: null };
      }
    }
  } catch (err) {
    return {
      status: "failed",
      error: err instanceof Error ? err.message : "Email dispatch failed.",
    };
  }
}

export async function getActiveEmailSettings(): Promise<{
  provider: EmailProviderId;
  recipientEmail: string;
  config: Record<string, string>;
}> {
  const db = await getDb();
  const rows = await db
    .select({
      contactRecipientEmail: siteSettings.contactRecipientEmail,
      emailProvider: siteSettings.emailProvider,
      emailConfigEncrypted: siteSettings.emailConfigEncrypted,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  const row = rows[0];
  let provider: EmailProviderId = EMAIL_PROVIDERS.includes(row?.emailProvider as EmailProviderId)
    ? (row!.emailProvider as EmailProviderId)
    : "disabled";

  // Allow Worker secret RESEND_API_KEY + ENQUIRY_FROM_EMAIL to auto-enable Resend if provider is unset
  if (provider === "disabled" && getEnvVar("RESEND_API_KEY") && getEnvVar("ENQUIRY_FROM_EMAIL")) {
    provider = "resend";
  }

  const config = row?.emailConfigEncrypted ? await decryptJson(row.emailConfigEncrypted) : {};
  const recipientEmail =
    row?.contactRecipientEmail?.trim() ||
    getEnvVar("ENQUIRY_RECIPIENT_EMAIL") ||
    "info@mentamark.com";

  return { provider, recipientEmail, config };
}

export async function sendEnquiryNotification(enquiry: {
  id: string;
  source: string;
  name: string;
  email: string;
  phone?: string | null;
  organisation?: string | null;
  entityType?: string | null;
  jurisdiction?: string | null;
  service?: string | null;
  message: string;
}): Promise<EmailDispatchResult> {
  const { provider, recipientEmail, config } = await getActiveEmailSettings();
  const lines = [
    `New ${enquiry.source} enquiry (${enquiry.id})`,
    "",
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    ...(enquiry.organisation ? [`Organisation: ${enquiry.organisation}`] : []),
    ...(enquiry.phone ? [`Phone: ${enquiry.phone}`] : []),
    ...(enquiry.entityType ? [`Entity type: ${enquiry.entityType}`] : []),
    ...(enquiry.jurisdiction ? [`Jurisdiction: ${enquiry.jurisdiction}`] : []),
    ...(enquiry.service ? [`Service: ${enquiry.service}`] : []),
    "",
    "Message:",
    enquiry.message,
  ];
  return dispatchViaEmailProvider(provider, config, {
    to: recipientEmail,
    subject: `Méntämark enquiry: ${enquiry.service || enquiry.name}`,
    text: lines.join("\n"),
    replyTo: enquiry.email,
  });
}
