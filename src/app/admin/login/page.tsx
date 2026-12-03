"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");

    try {
      const result = await signIn("resend", {
        email: email.trim(),
        redirect: false,
        redirectTo: "/admin",
      });

      setStatus(
        result?.ok
          ? "If this email is authorized, a sign-in link has been sent."
          : "Unable to send a sign-in link. Check the email configuration and try again.",
      );
    } catch (error) {
      console.error("Could not request an admin magic link.", error);
      setStatus("Unable to send a sign-in link. Please try again later.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWith(provider: "google" | "facebook") {
    setBusy(true);
    setStatus("");

    try {
      await signIn(provider, { redirectTo: "/admin" });
    } catch (error) {
      console.error(`Could not start ${provider} admin sign-in.`, error);
      setBusy(false);
      setStatus("Unable to start sign-in. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Owner access
        </p>
        <h1 className="mt-2 text-2xl font-bold">Admin dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with the account configured as the dashboard owner.
        </p>

        <div className="mt-8 grid gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void signInWith("google")}
            className="w-full rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold hover:border-cyan-500 disabled:opacity-50"
          >
            Continue with Google
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void signInWith("facebook")}
            className="w-full rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold hover:border-cyan-500 disabled:opacity-50"
          >
            Continue with Facebook
          </button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-800" />
          or use an email sign-in link
          <span className="h-px flex-1 bg-slate-800" />
        </div>

        <form onSubmit={requestMagicLink} className="space-y-3">
          <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-300">
            Owner email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {busy ? "Please wait..." : "Email me a sign-in link"}
          </button>
        </form>

        {status && (
          <p aria-live="polite" className="mt-4 text-sm text-slate-300">
            {status}
          </p>
        )}
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Public registration is disabled. Access is limited to the configured owner email.
        </p>
      </section>
    </main>
  );
}
