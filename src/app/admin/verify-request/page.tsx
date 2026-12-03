import Link from "next/link";

export default function VerifyRequestPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-3 text-sm text-slate-400">
          If the email is authorized, a one-time sign-in link has been sent.
        </p>
        <Link
          href="/admin/login"
          className="mt-6 inline-block text-sm font-semibold text-cyan-400 hover:text-cyan-300"
        >
          Return to sign in
        </Link>
      </section>
    </main>
  );
}
