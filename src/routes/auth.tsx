import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { loginAdmin } from "@/lib/auth.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin sign in — Méntämark" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    if (!email || password.length < 8) {
      setErrorMsg("Enter your email and a password of at least 8 characters.");
      return;
    }

    setStatus("loading");
    setErrorMsg(null);
    try {
      const res = await loginAdmin({ data: { email, password } });
      if (!res.ok) {
        setErrorMsg(res.error);
        setStatus("idle");
        return;
      }
      navigate({ to: "/admin", replace: true });
    } catch {
      setErrorMsg("Sign in failed. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <div className="min-h-dvh-safe flex items-center justify-center bg-ink px-s3 text-ink-foreground">
      <div className="w-full max-w-sm">
        <p className="eyebrow text-signal">Méntämark CMS</p>
        <h1 className="display mt-s2 text-4xl">Sign in</h1>
        <form onSubmit={onSubmit} className="mt-s4 space-y-s2" noValidate>
          <div>
            <label htmlFor="email" className="eyebrow mb-2 block text-ink-muted">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="field"
              disabled={status === "loading"}
            />
          </div>
          <div>
            <label htmlFor="password" className="eyebrow mb-2 block text-ink-muted">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="field"
              disabled={status === "loading"}
            />
          </div>
          {errorMsg && (
            <p role="alert" className="text-sm text-destructive">
              {errorMsg}
            </p>
          )}
          <button
            type="submit"
            className="btn btn-signal w-full"
            disabled={status === "loading"}
            aria-busy={status === "loading"}
          >
            {status === "loading" ? "Please wait…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
