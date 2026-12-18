import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  getAdminSettings,
  sendTestEmail,
  testStorageSettings,
  updateSiteSettings,
} from "@/lib/admin.functions";
import { useMyRoles } from "@/lib/admin-hooks";
import type { EmailProviderId } from "@/lib/email/providers";
import type { StorageProviderId } from "@/lib/storage/providers";
import { siteSettingsSchema } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Settings });

type FieldSpec = {
  key: string;
  label: string;
  placeholder?: string;
  secret?: boolean;
  options?: readonly { value: string; label: string }[];
};

const STORAGE_PROVIDER_OPTIONS: readonly { value: StorageProviderId; label: string }[] = [
  { value: "cloudinary", label: "Cloudinary (Signed Web API)" },
  { value: "r2", label: "Cloudflare R2 (Worker Binding or S3 API)" },
  { value: "imagekit", label: "ImageKit" },
  { value: "s3", label: "S3-Compatible (Backblaze B2 / AWS S3 / MinIO)" },
  { value: "local", label: "Local Disk (Homedroid / Self-Hosted Only)" },
];

const STORAGE_FIELDS: Record<StorageProviderId, readonly FieldSpec[]> = {
  cloudinary: [
    { key: "cloudName", label: "Cloud Name", placeholder: "my-cloud" },
    { key: "apiKey", label: "API Key", placeholder: "123456789012345", secret: true },
    { key: "apiSecret", label: "API Secret", placeholder: "••••••••", secret: true },
    { key: "folder", label: "Folder", placeholder: "mentamark" },
  ],
  r2: [
    { key: "accountId", label: "Account ID (leave blank if using Worker MEDIA_BUCKET binding)" },
    { key: "bucketName", label: "Bucket Name", placeholder: "mentamark-media" },
    { key: "accessKeyId", label: "Access Key ID" },
    { key: "secretAccessKey", label: "Secret Access Key", secret: true },
    { key: "publicBaseUrl", label: "Public Base URL", placeholder: "https://media.mentamark.com" },
  ],
  imagekit: [
    { key: "publicKey", label: "Public Key" },
    { key: "privateKey", label: "Private Key", secret: true },
    { key: "urlEndpoint", label: "URL Endpoint", placeholder: "https://ik.imagekit.io/your_id" },
    { key: "folder", label: "Folder", placeholder: "/mentamark" },
  ],
  s3: [
    { key: "endpointUrl", label: "Endpoint URL", placeholder: "https://s3.us-west-004.backblazeb2.com" },
    { key: "region", label: "Region", placeholder: "us-west-004" },
    { key: "bucket", label: "Bucket Name" },
    { key: "accessKeyId", label: "Access Key ID" },
    { key: "secretAccessKey", label: "Secret Access Key", secret: true },
    { key: "publicBaseUrl", label: "Public Base URL", placeholder: "https://cdn.mentamark.com" },
  ],
  local: [],
};

const EMAIL_PROVIDER_OPTIONS: readonly { value: EmailProviderId; label: string }[] = [
  { value: "resend", label: "Resend (Recommended)" },
  { value: "brevo", label: "Brevo (Sendinblue)" },
  { value: "zeptomail", label: "ZeptoMail (Zoho)" },
  { value: "postmark", label: "Postmark" },
  { value: "mailgun", label: "Mailgun" },
  { value: "webhook", label: "Custom Webhook (n8n / Zapier / Make)" },
  { value: "disabled", label: "Disabled (Store in CMS Only)" },
];

const EMAIL_FIELDS: Record<EmailProviderId, readonly FieldSpec[]> = {
  resend: [
    { key: "apiKey", label: "Resend API Key (or set RESEND_API_KEY env secret)", secret: true },
    { key: "fromEmail", label: "From Email", placeholder: "Méntämark <enquiries@mentamark.com>" },
  ],
  brevo: [
    { key: "apiKey", label: "Brevo API Key", secret: true },
    { key: "fromEmail", label: "From Email", placeholder: "enquiries@mentamark.com" },
    { key: "fromName", label: "From Name", placeholder: "Méntämark Advisory" },
  ],
  zeptomail: [
    { key: "sendMailToken", label: "Send Mail Token", secret: true },
    {
      key: "region",
      label: "Region",
      options: [
        { value: "com", label: ".com (US)" },
        { value: "eu", label: ".eu (EU)" },
        { value: "in", label: ".in (India)" },
        { value: "com.au", label: ".com.au (Australia)" },
        { value: "jp", label: ".jp (Japan)" },
      ],
    },
    { key: "fromEmail", label: "From Email", placeholder: "enquiries@mentamark.com" },
  ],
  postmark: [
    { key: "serverToken", label: "Server API Token", secret: true },
    { key: "fromEmail", label: "From Email", placeholder: "enquiries@mentamark.com" },
  ],
  mailgun: [
    { key: "apiKey", label: "Mailgun API Key", secret: true },
    { key: "domain", label: "Sending Domain", placeholder: "mg.mentamark.com" },
    {
      key: "region",
      label: "Region",
      options: [
        { value: "us", label: "US (api.mailgun.net)" },
        { value: "eu", label: "EU (api.eu.mailgun.net)" },
      ],
    },
    { key: "fromEmail", label: "From Email", placeholder: "enquiries@mentamark.com" },
  ],
  webhook: [
    { key: "webhookUrl", label: "Webhook URL (https://)", placeholder: "https://hooks.example.com/..." },
    { key: "bearerSecret", label: "Bearer Secret (optional)", secret: true },
  ],
  disabled: [],
};

const GENERAL_FIELDS = [
  { k: "site_title", label: "Site title", ph: "" },
  { k: "site_description", label: "Site description", ph: "" },
  { k: "contact_recipient_email", label: "Contact recipient email", ph: "info@mentamark.com" },
  { k: "gtm_id", label: "Google Tag Manager ID", ph: "GTM-XXXXXXX" },
  { k: "ga4_id", label: "Google Analytics 4 ID", ph: "G-XXXXXXXXXX" },
  { k: "meta_pixel_id", label: "Meta Pixel ID", ph: "123456789012345" },
  { k: "google_verification", label: "Google site verification code", ph: "" },
  { k: "bing_verification", label: "Bing Webmaster verification code", ph: "" },
  {
    k: "google_maps_embed_url",
    label: "Google Maps embed URL",
    ph: "https://www.google.com/maps/embed?pb=…",
  },
  { k: "social_linkedin", label: "LinkedIn URL", ph: "https://www.linkedin.com/company/..." },
  { k: "social_x", label: "X (Twitter) URL", ph: "https://x.com/..." },
  { k: "social_instagram", label: "Instagram URL", ph: "https://www.instagram.com/..." },
  { k: "social_youtube", label: "YouTube URL", ph: "https://www.youtube.com/..." },
] as const;

function Settings() {
  const qc = useQueryClient();
  const { data: roles } = useMyRoles();
  const isSuper = roles?.includes("super_admin");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [testingStorage, setTestingStorage] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getAdminSettings(),
  });

  const [storageProvider, setStorageProvider] = useState<StorageProviderId>("local");
  const [storageConfig, setStorageConfig] = useState<Record<string, string>>({});
  const [emailProvider, setEmailProvider] = useState<EmailProviderId>("disabled");
  const [emailConfig, setEmailConfig] = useState<Record<string, string>>({});
  const [recipientEmail, setRecipientEmail] = useState("info@mentamark.com");

  useEffect(() => {
    if (!data) return;
    setStorageProvider(data.storage_provider ?? "local");
    setStorageConfig(data.storage_config ?? {});
    setEmailProvider(data.email_provider ?? "disabled");
    setEmailConfig(data.email_config ?? {});
    setRecipientEmail(data.contact_recipient_email ?? "info@mentamark.com");
  }, [data]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rawForm = Object.fromEntries(new FormData(e.currentTarget));
    const payload = {
      ...rawForm,
      email_provider: emailProvider,
      email_config: emailConfig,
      storage_provider: storageProvider,
      storage_config: storageConfig,
    };
    const parsed = siteSettingsSchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const res = await updateSiteSettings({ data: parsed.data });
      if (!res.ok) toast.error(res.error);
      else {
        toast.success("Settings saved and encrypted");
        qc.invalidateQueries({ queryKey: ["admin-settings"] });
        qc.invalidateQueries({ queryKey: ["site-settings"] });
      }
    } catch {
      toast.error("Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  async function onTestStorage() {
    setTestingStorage(true);
    try {
      const res = await testStorageSettings({
        data: { storage_provider: storageProvider, storage_config: storageConfig },
      });
      if (res.ok) toast.success(res.message);
      else toast.error(res.error);
    } catch {
      toast.error("Storage test failed.");
    } finally {
      setTestingStorage(false);
    }
  }

  async function onTestEmail() {
    setTestingEmail(true);
    try {
      const res = await sendTestEmail({
        data: {
          contact_recipient_email: recipientEmail,
          email_provider: emailProvider,
          email_config: emailConfig,
        },
      });
      if (res.ok) toast.success(res.message);
      else toast.error(res.error);
    } catch {
      toast.error("Test email failed.");
    } finally {
      setTestingEmail(false);
    }
  }

  if (isLoading || !data) return <p className="text-muted-foreground">Loading…</p>;

  const storageSpecs = STORAGE_FIELDS[storageProvider] ?? [];
  const emailSpecs = EMAIL_FIELDS[emailProvider] ?? [];

  return (
    <div className="max-w-2xl">
      <h1 className="display text-4xl">Settings &amp; Cloud Providers</h1>
      {!isSuper && (
        <p className="mt-s2 text-sm text-muted-foreground">
          Only super admins can change these settings.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-s4 space-y-s4" noValidate>
        <fieldset disabled={!isSuper || saving} className="space-y-s2">
          <h2 className="text-xl font-medium">Site, SEO, Social &amp; Tracking</h2>
          {GENERAL_FIELDS.map((f) => (
            <div key={f.k}>
              <label htmlFor={f.k} className="eyebrow mb-2 block text-muted-foreground">
                {f.label}
              </label>
              <input
                id={f.k}
                name={f.k}
                className="field"
                placeholder={f.ph}
                defaultValue={(data[f.k] as string | null) ?? ""}
                onChange={
                  f.k === "contact_recipient_email"
                    ? (ev) => setRecipientEmail(ev.target.value)
                    : undefined
                }
                aria-invalid={!!errors[f.k]}
              />
              {errors[f.k] && <p className="mt-1 text-sm text-destructive">{errors[f.k]}</p>}
            </div>
          ))}
        </fieldset>

        {/* Cloud Media Storage Provider Dropdown */}
        <fieldset disabled={!isSuper || saving} className="space-y-s2 border-t pt-s3">
          <h2 className="text-xl font-medium">Cloud Media Storage Provider</h2>
          <div>
            <label htmlFor="storage_provider" className="eyebrow mb-2 block text-muted-foreground">
              Storage Provider
            </label>
            <select
              id="storage_provider"
              className="field"
              value={storageProvider}
              onChange={(e) => {
                setStorageProvider(e.target.value as StorageProviderId);
                setStorageConfig({});
              }}
            >
              {STORAGE_PROVIDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {storageProvider === "local" && (
            <p className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              <strong>Homedroid / Self-Hosted Only:</strong> Local Disk stores uploads under{" "}
              <code>LOCAL_UPLOAD_DIR</code> on this server. Before deploying to Cloudflare Workers,
              switch to Cloudinary, Cloudflare R2, ImageKit, or S3-Compatible.
            </p>
          )}

          {storageSpecs.map((spec) => (
            <div key={spec.key}>
              <label
                htmlFor={`storage-${spec.key}`}
                className="eyebrow mb-2 block text-muted-foreground"
              >
                {spec.label}
              </label>
              <input
                id={`storage-${spec.key}`}
                type={spec.secret ? "password" : "text"}
                className="field"
                placeholder={spec.placeholder ?? ""}
                value={storageConfig[spec.key] ?? ""}
                onChange={(e) =>
                  setStorageConfig((prev) => ({ ...prev, [spec.key]: e.target.value }))
                }
              />
            </div>
          ))}

          <div>
            <button
              type="button"
              className="btn btn-outline min-h-10"
              disabled={!isSuper || testingStorage}
              onClick={onTestStorage}
            >
              {testingStorage ? "Testing storage…" : "Test storage connection"}
            </button>
          </div>
        </fieldset>

        {/* Cloud Email Provider Dropdown */}
        <fieldset disabled={!isSuper || saving} className="space-y-s2 border-t pt-s3">
          <h2 className="text-xl font-medium">Email Notification Provider</h2>
          <div>
            <label htmlFor="email_provider" className="eyebrow mb-2 block text-muted-foreground">
              Email Provider
            </label>
            <select
              id="email_provider"
              className="field"
              value={emailProvider}
              onChange={(e) => {
                setEmailProvider(e.target.value as EmailProviderId);
                setEmailConfig({});
              }}
            >
              {EMAIL_PROVIDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {emailSpecs.map((spec) => (
            <div key={spec.key}>
              <label
                htmlFor={`email-${spec.key}`}
                className="eyebrow mb-2 block text-muted-foreground"
              >
                {spec.label}
              </label>
              {spec.options ? (
                <select
                  id={`email-${spec.key}`}
                  className="field"
                  value={emailConfig[spec.key] ?? spec.options[0]?.value ?? ""}
                  onChange={(e) =>
                    setEmailConfig((prev) => ({ ...prev, [spec.key]: e.target.value }))
                  }
                >
                  {spec.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`email-${spec.key}`}
                  type={spec.secret ? "password" : "text"}
                  className="field"
                  placeholder={spec.placeholder ?? ""}
                  value={emailConfig[spec.key] ?? ""}
                  onChange={(e) =>
                    setEmailConfig((prev) => ({ ...prev, [spec.key]: e.target.value }))
                  }
                />
              )}
            </div>
          ))}

          <div>
            <button
              type="button"
              className="btn btn-outline min-h-10"
              disabled={!isSuper || testingEmail || emailProvider === "disabled"}
              onClick={onTestEmail}
            >
              {testingEmail ? "Sending test…" : "Send test email"}
            </button>
          </div>
        </fieldset>

        <p className="text-xs text-muted-foreground">
          Provider secrets are encrypted with AES-256-GCM on the server and never returned to the
          browser. Tracking fields accept validated IDs only — raw scripts are never stored.
        </p>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isSuper || saving}
          aria-busy={saving}
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>
    </div>
  );
}
