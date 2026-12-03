"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PanelsTopLeft,
  Settings2,
  Sparkles,
} from "lucide-react";

const contentFeatures = [
  { value: "projects", label: "Projects" },
  { value: "skills", label: "Skills" },
  { value: "experience", label: "Experience" },
] as const;

type ContentFeature = (typeof contentFeatures)[number]["value"];

const websiteFeatures = [
  { value: "user", label: "Public name" },
  { value: "profile", label: "Profile image" },
  { value: "profileAvatar", label: "Profile avatar" },
  { value: "backgroundWebsite", label: "Background" },
  { value: "header", label: "Homepage header" },
  { value: "resume", label: "View Resume button" },
] as const;

type WebsiteFeature = (typeof websiteFeatures)[number]["value"];

function WorkspaceNavigation({
  mobile,
  pathname,
  activeFeature,
  activeWebsiteSection,
  contentExpanded,
  websiteExpanded,
  onToggleContent,
  onToggleWebsite,
  onSelectContent,
  onSelectWebsite,
}: {
  mobile: boolean;
  pathname: string;
  activeFeature: ContentFeature;
  activeWebsiteSection: WebsiteFeature;
  contentExpanded: boolean;
  websiteExpanded: boolean;
  onToggleContent: () => void;
  onToggleWebsite: () => void;
  onSelectContent: () => void;
  onSelectWebsite: () => void;
}) {
  const contentActive = pathname.startsWith("/admin/content");
  const websiteActive = pathname.startsWith("/admin/settings");
  const overviewActive = pathname === "/admin";
  const baseLinkClass = mobile
    ? "flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition"
    : "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition";
  const activeClass = mobile
    ? "bg-cyan-300/[0.10] text-cyan-200"
    : "bg-cyan-300/[0.10] text-cyan-200 ring-1 ring-inset ring-cyan-300/15";
  const inactiveClass = "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100";
  const submenuId = mobile ? "mobile-content-subnav" : "desktop-content-subnav";
  const websiteSubmenuId = mobile ? "mobile-website-subnav" : "desktop-website-subnav";

  return (
    <nav
      aria-label={mobile ? "Workspace navigation" : "Primary navigation"}
      className={mobile
        ? "grid grid-cols-2 gap-2 border-b border-white/[0.06] px-4 py-3 lg:hidden"
        : "space-y-1"}
    >
      <Link
        href="/admin"
        aria-current={overviewActive ? "page" : undefined}
        className={`${baseLinkClass} ${overviewActive ? activeClass : inactiveClass}`}
      >
        <LayoutDashboard
          aria-hidden="true"
          size={mobile ? 16 : 17}
          className={overviewActive && !mobile ? "text-cyan-300" : "text-slate-500"}
        />
        Overview
      </Link>

      <div className={mobile ? "col-span-2" : undefined}>
        <button
          type="button"
          aria-expanded={contentExpanded}
          aria-controls={contentExpanded ? submenuId : undefined}
          onClick={onToggleContent}
          className={`${baseLinkClass} ${contentActive ? activeClass : inactiveClass}`}
        >
          <PanelsTopLeft
            aria-hidden="true"
            size={mobile ? 16 : 17}
            className={contentActive && !mobile ? "text-cyan-300" : "text-slate-500"}
          />
          Portfolio content
          <ChevronDown
            aria-hidden="true"
            size={15}
            className={`ml-auto transition-transform ${contentExpanded ? "rotate-180" : ""}`}
          />
        </button>

        {contentExpanded && (
          <div
            id={submenuId}
            className={mobile
              ? "mt-2 grid grid-cols-3 gap-1"
              : "ml-4 mt-2 space-y-1 border-l border-white/[0.08] pl-3"}
          >
            {contentFeatures.map((feature) => {
              const active = contentActive && activeFeature === feature.value;
              return (
                <Link
                  key={feature.value}
                  href={`/admin/content?resource=${feature.value}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onSelectContent}
                  className={`block rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-cyan-300/[0.08] text-cyan-200"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  } ${mobile ? "text-center" : ""}`}
                >
                  {feature.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className={mobile ? "col-span-2" : undefined}>
        <button
          type="button"
          aria-expanded={websiteExpanded}
          aria-controls={websiteExpanded ? websiteSubmenuId : undefined}
          onClick={onToggleWebsite}
          className={`${baseLinkClass} ${websiteActive ? activeClass : inactiveClass}`}
        >
          <Settings2
            aria-hidden="true"
            size={mobile ? 16 : 17}
            className={websiteActive && !mobile ? "text-cyan-300" : "text-slate-500"}
          />
          Website settings
          <ChevronDown
            aria-hidden="true"
            size={15}
            className={`ml-auto transition-transform ${websiteExpanded ? "rotate-180" : ""}`}
          />
        </button>

        {websiteExpanded && (
          <div
            id={websiteSubmenuId}
            className={mobile
              ? "mt-2 grid grid-cols-2 gap-1"
              : "ml-4 mt-2 space-y-1 border-l border-white/[0.08] pl-3"}
          >
            {websiteFeatures.map((feature) => {
              const active =
                websiteActive && activeWebsiteSection === feature.value;
              return (
                <Link
                  key={feature.value}
                  href={`/admin/settings?section=${feature.value}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onSelectWebsite}
                  className={`block rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-cyan-300/[0.08] text-cyan-200"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  } ${mobile ? "text-center" : ""}`}
                >
                  {feature.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const contentPage = pathname.startsWith("/admin/content");
  const settingsPage = pathname.startsWith("/admin/settings");
  const selectedFeature =
    contentFeatures.find((feature) => feature.value === searchParams.get("resource")) ??
    contentFeatures[0];
  const selectedWebsiteFeature =
    websiteFeatures.find((feature) => feature.value === searchParams.get("section")) ??
    websiteFeatures[0];
  const [contentExpanded, setContentExpanded] = useState(contentPage);
  const [websiteExpanded, setWebsiteExpanded] = useState(settingsPage);
  const currentPage = contentPage
    ? selectedFeature.label
    : settingsPage
      ? selectedWebsiteFeature.label
      : pathname === "/admin"
        ? "Overview"
        : "Admin";

  function toggleContentMenu() {
    setContentExpanded((expanded) => !expanded);
  }

  function openContentMenu() {
    setContentExpanded(true);
  }

  function toggleWebsiteMenu() {
    setWebsiteExpanded((expanded) => !expanded);
  }

  function openWebsiteMenu() {
    setWebsiteExpanded(true);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d18] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-cyan-500/[0.06] blur-3xl" />
        <div className="absolute -right-48 top-1/3 h-[30rem] w-[30rem] rounded-full bg-indigo-500/[0.05] blur-3xl" />
      </div>

      <div className="relative flex min-h-screen">
        <aside
          aria-label="Primary navigation"
          className="hidden w-[260px] shrink-0 border-r border-white/[0.06] bg-[#090e19]/80 px-5 py-6 lg:flex lg:flex-col"
        >
          <Link href="/admin" className="flex items-center gap-3 rounded-xl">
            <span className="flex size-10 items-center justify-center rounded-xl bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-950/30">
              <Sparkles aria-hidden="true" size={19} />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-wide text-white">
                PORTFOLIO
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">Owner workspace</span>
            </span>
          </Link>

          <div className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </div>
          <WorkspaceNavigation
            mobile={false}
            pathname={pathname}
            activeFeature={selectedFeature.value}
            activeWebsiteSection={selectedWebsiteFeature.value}
            contentExpanded={contentExpanded}
            websiteExpanded={websiteExpanded}
            onToggleContent={toggleContentMenu}
            onToggleWebsite={toggleWebsiteMenu}
            onSelectContent={openContentMenu}
            onSelectWebsite={openWebsiteMenu}
          />

          <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]" />
              Portfolio workspace
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Manage content, public identity, and website appearance in one place.
            </p>
            <Link
              href="/admin/settings"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              Website settings <ArrowUpRight aria-hidden="true" size={14} />
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#080d18]/85 backdrop-blur-xl">
            <div className="mx-auto flex h-[72px] w-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-cyan-300/15 bg-cyan-300/[0.08] text-cyan-200 lg:hidden">
                  <Sparkles aria-hidden="true" size={17} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-100">{currentPage}</p>
                  <p className="hidden text-xs text-slate-500 sm:block">
                    Portfolio management
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/25 hover:text-cyan-100 sm:text-sm"
                >
                  <span className="hidden sm:inline">View site</span>
                  <span className="sm:hidden">Site</span>
                  <ArrowUpRight aria-hidden="true" size={15} />
                </a>
                <div className="hidden h-8 w-px bg-white/[0.08] xl:block" />
                <span
                  className="hidden max-w-48 truncate text-sm text-slate-400 xl:block"
                  title={email}
                >
                  {email}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut({ redirectTo: "/admin/login" })}
                  className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-400 transition hover:bg-rose-400/[0.08] hover:text-rose-200"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut aria-hidden="true" size={16} />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </div>
          </header>

          <WorkspaceNavigation
            mobile
            pathname={pathname}
            activeFeature={selectedFeature.value}
            activeWebsiteSection={selectedWebsiteFeature.value}
            contentExpanded={contentExpanded}
            websiteExpanded={websiteExpanded}
            onToggleContent={toggleContentMenu}
            onToggleWebsite={toggleWebsiteMenu}
            onSelectContent={openContentMenu}
            onSelectWebsite={openWebsiteMenu}
          />

          <main
            id="admin-content"
            className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-10 lg:pt-10"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
