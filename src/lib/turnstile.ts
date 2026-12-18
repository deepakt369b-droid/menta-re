import { getEnvVar } from "./db/runtime-env";

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const secret = getEnvVar("TURNSTILE_SECRET_KEY");
  if (!secret) {
    // Turnstile is optional in local/unconfigured dev until keys are provisioned.
    return { ok: true };
  }

  const trimmed = token?.trim() ?? "";
  if (!trimmed) {
    return { ok: false, error: "Please complete the verification check before sending." };
  }

  try {
    const form = new FormData();
    form.append("secret", secret);
    form.append("response", trimmed);
    if (remoteIp && remoteIp !== "unknown") {
      form.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      console.error(`[turnstile] siteverify HTTP ${res.status}`);
      return { ok: false, error: "Verification check failed. Please try again." };
    }
    const payload = (await res.json()) as { success?: boolean };
    if (!payload.success) {
      return { ok: false, error: "Verification check failed. Please try again." };
    }
    return { ok: true };
  } catch (err) {
    console.error("[turnstile] siteverify error:", err);
    return { ok: false, error: "Verification check failed. Please try again." };
  }
}
