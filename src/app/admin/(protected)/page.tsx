"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Archive,
  ArrowUpRight,
  Briefcase,
  Check,
  Clock3,
  Eye,
  Folder,
  Layers,
  Mail,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { z } from "zod";
import { IosSpinner } from "@/components/ui/IosSpinner";

const overviewSchema = z.object({
  counts: z.object({
    projects: z.number(),
    skills: z.number(),
    experience: z.number(),
    messages: z.number(),
    newMessages: z.number(),
    visits: z.number(),
    visitsThisWeek: z.number(),
  }),
  recentVisits: z.array(
    z.object({
      id: z.string(),
      path: z.string(),
      referrer: z.string().nullable(),
      visitedAt: z.string(),
    }),
  ),
  recentMessages: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      message: z.string(),
      status: z.string(),
      createdAt: z.string(),
    }),
  ),
});

type Overview = z.infer<typeof overviewSchema>;

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!response.ok) throw new Error(`Dashboard API returned status ${response.status}.`);
      const parsed = overviewSchema.safeParse(await response.json());
      if (!parsed.success) throw new Error("Dashboard API returned an invalid response.");
      setOverview(parsed.data);
      setError("");
    } catch (loadError) {
      console.error("Could not load admin overview.", loadError);
      setError("Unable to load dashboard data. Confirm the database connection and migration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadOverview(), 0);
    return () => window.clearTimeout(timer);
  }, [loadOverview]);

  async function updateMessage(id: string, status: "READ" | "ARCHIVED") {
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(`Message update returned status ${response.status}.`);
      await loadOverview();
    } catch (updateError) {
      console.error("Could not update contact message.", updateError);
      setError("Unable to update the contact message.");
    }
  }

  const cards = overview
    ? [
        {
          label: "Projects",
          value: overview.counts.projects,
          detail: "Published on your site",
          icon: Folder,
          iconStyle: "border-cyan-300/15 bg-cyan-300/[0.08] text-cyan-200",
        },
        {
          label: "Skill entries",
          value: overview.counts.skills,
          detail: "Across your stack",
          icon: Layers,
          iconStyle: "border-violet-300/15 bg-violet-300/[0.08] text-violet-200",
        },
        {
          label: "Experience",
          value: overview.counts.experience,
          detail: "Career highlights",
          icon: Briefcase,
          iconStyle: "border-amber-300/15 bg-amber-300/[0.08] text-amber-200",
        },
        {
          label: "Total visits",
          value: overview.counts.visits,
          detail: "All-time page views",
          icon: Eye,
          iconStyle: "border-sky-300/15 bg-sky-300/[0.08] text-sky-200",
        },
        {
          label: "Visits this week",
          value: overview.counts.visitsThisWeek,
          detail: "Activity in the last 7 days",
          icon: Activity,
          iconStyle: "border-emerald-300/15 bg-emerald-300/[0.08] text-emerald-200",
        },
        {
          label: "New messages",
          value: overview.counts.newMessages,
          detail: overview.counts.newMessages === 1 ? "Needs your attention" : "Awaiting review",
          icon: Mail,
          iconStyle: "border-rose-300/15 bg-rose-300/[0.08] text-rose-200",
        },
      ]
    : [];

  return (
    <div>
      <section className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/10 bg-cyan-300/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200">
            <Sparkles aria-hidden="true" size={13} />
            Private workspace
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            A clear view of your portfolio content, visitor activity, and messages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? (
              <IosSpinner label="Refreshing dashboard" className="size-4 text-slate-300" />
            ) : (
              <RefreshCw aria-hidden="true" size={15} />
            )}
            Refresh
          </button>
          <Link
            href="/admin/content"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-200"
          >
            Manage content
            <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-7 flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.06] p-4 text-sm text-rose-200"
        >
          <span className="mt-0.5 size-2 shrink-0 rounded-full bg-rose-300" />
          <p>{error}</p>
        </div>
      )}

      {overview ? (
        <section
          aria-label="Portfolio statistics"
          className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
        >
          {cards.map(({ label, value, detail, icon: Icon, iconStyle }) => (
            <article
              key={label}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-slate-900/90 to-slate-950/80 p-5 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200/20"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-400">{label}</p>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${iconStyle}`}>
                  <Icon aria-hidden="true" size={17} />
                </span>
              </div>
              <p className="mt-5 text-3xl font-semibold tracking-tight text-white tabular-nums">
                {value.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
              <div className="pointer-events-none absolute -bottom-10 -right-8 size-24 rounded-full bg-cyan-300/[0.035] blur-2xl transition group-hover:bg-cyan-300/[0.08]" />
            </article>
          ))}
        </section>
      ) : loading ? (
        <div className="mt-8 flex min-h-36 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.025]">
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <IosSpinner label="Loading portfolio statistics" className="size-6 text-cyan-300" />
            <span aria-hidden="true">Loading dashboard...</span>
          </div>
        </div>
      ) : null}

      {overview && (
        <div className="mt-7 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-slate-900/60 shadow-xl shadow-black/10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-white">Recent visits</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Anonymous activity across your portfolio.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-xs font-medium text-slate-400">
                <Activity aria-hidden="true" size={14} className="text-emerald-300" />
                {overview.counts.visits.toLocaleString()} total
              </span>
            </div>

            <div className="space-y-2.5 p-4 sm:p-5">
              {overview.recentVisits.length === 0 ? (
                <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] px-5 text-center">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400">
                    <Eye aria-hidden="true" size={19} />
                  </span>
                  <p className="mt-3 text-sm font-medium text-slate-300">No visits recorded yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Visitor activity will appear here when someone opens your site.
                  </p>
                </div>
              ) : (
                overview.recentVisits.map((visit) => (
                  <article
                    key={visit.id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.045] bg-white/[0.018] p-3.5 transition hover:border-white/[0.09] hover:bg-white/[0.03] sm:gap-4 sm:p-4"
                  >
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-sky-300/10 bg-sky-300/[0.06] text-sky-200">
                      <Eye aria-hidden="true" size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-sm font-medium text-slate-200">
                        {visit.path}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="max-w-52 truncate">{visit.referrer ?? "Direct visit"}</span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <time dateTime={visit.visitedAt}>{formatDate(visit.visitedAt)}</time>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="flex items-center gap-2 border-t border-white/[0.06] px-5 py-3.5 text-xs text-slate-500 sm:px-6">
              <Clock3 aria-hidden="true" size={14} />
              Page, referrer, and time only. No IP address or visitor identity is stored.
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-slate-900/60 shadow-xl shadow-black/10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-white">Contact messages</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Review and organize messages from your site.
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  overview.counts.newMessages > 0
                    ? "border-amber-300/15 bg-amber-300/[0.06] text-amber-200"
                    : "border-white/[0.07] bg-white/[0.025] text-slate-400"
                }`}
              >
                {overview.counts.newMessages} new
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              {overview.recentMessages.length === 0 ? (
                <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] px-5 text-center">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400">
                    <Mail aria-hidden="true" size={19} />
                  </span>
                  <p className="mt-3 text-sm font-medium text-slate-300">You’re all caught up</p>
                  <p className="mt-1 text-xs text-slate-500">
                    New contact messages will show up here.
                  </p>
                </div>
              ) : (
                overview.recentMessages.map((message) => {
                  const statusStyle =
                    message.status === "NEW"
                      ? "border-amber-300/15 bg-amber-300/[0.06] text-amber-200"
                      : message.status === "ARCHIVED"
                        ? "border-slate-400/10 bg-slate-400/[0.05] text-slate-500"
                        : "border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200";

                  return (
                    <article
                      key={message.id}
                      className="rounded-xl border border-white/[0.05] bg-white/[0.018] p-4 transition hover:border-white/[0.09] hover:bg-white/[0.03]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {message.name}
                          </p>
                          <a
                            className="mt-1 inline-block max-w-full truncate text-xs text-cyan-300 transition hover:text-cyan-200"
                            href={`mailto:${message.email}`}
                          >
                            {message.email}
                          </a>
                        </div>
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}>
                          {message.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Clock3 aria-hidden="true" size={12} />
                        <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                      </div>

                      <details className="group/message mt-3 border-t border-white/[0.06] pt-3">
                        <summary className="cursor-pointer list-none text-xs font-semibold text-slate-400 transition hover:text-slate-200 [&::-webkit-details-marker]:hidden">
                          <span className="group-open/message:hidden">Read message</span>
                          <span className="hidden group-open/message:inline">Hide message</span>
                        </summary>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                          {message.message}
                        </p>
                      </details>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {message.status === "NEW" && (
                          <button
                            type="button"
                            onClick={() => void updateMessage(message.id, "READ")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-emerald-300/20 hover:bg-emerald-300/[0.05] hover:text-emerald-100"
                          >
                            <Check aria-hidden="true" size={14} />
                            Mark read
                          </button>
                        )}
                        {message.status !== "ARCHIVED" && (
                          <button
                            type="button"
                            onClick={() => void updateMessage(message.id, "ARCHIVED")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-rose-300/20 hover:bg-rose-300/[0.05] hover:text-rose-100"
                          >
                            <Archive aria-hidden="true" size={14} />
                            Archive
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
