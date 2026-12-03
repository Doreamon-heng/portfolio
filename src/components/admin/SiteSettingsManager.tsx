"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { IosSpinner } from "@/components/ui/IosSpinner";
import type { SiteSettings } from "@/types";

export type SettingsSection =
  | "user"
  | "profile"
  | "profileAvatar"
  | "backgroundWebsite"
  | "header"
  | "resume";

const sectionContent: Record<
  SettingsSection,
  { title: string; description: string }
> = {
  user: {
    title: "Public owner name",
    description: "Change the name shown on your public portfolio. Login and account details stay private.",
  },
  profile: {
    title: "Profile image",
    description: "This image appears beside your name in the site navigation.",
  },
  profileAvatar: {
    title: "Profile avatar",
    description: "This image is displayed in the homepage introduction.",
  },
  backgroundWebsite: {
    title: "Website background",
    description: "Set an image or a hosted video URL for the site background.",
  },
  header: {
    title: "Homepage header",
    description: "Edit the main introduction heading and supporting text.",
  },
  resume: {
    title: "View Resume button",
    description: "Enable or disable the button on the public homepage.",
  },
};

const siteSettingsSchema = z.object({
  displayName: z.string(),
  profileImageUrl: z.string(),
  profileAvatarUrl: z.string(),
  backgroundUrl: z.string(),
  headerTitle: z.string(),
  headerSubtitle: z.string(),
  resumeEnabled: z.boolean(),
  hasCustomResume: z.boolean(),
});

function isVideoUrl(value: string) {
  try {
    const pathname = new URL(value, "http://localhost").pathname;
    return /\.(mp4|webm|mov)$/i.test(pathname) || pathname.includes("/video/");
  } catch {
    return false;
  }
}

function responseError(result: unknown, fallback: string) {
  if (
    typeof result === "object" &&
    result !== null &&
    "error" in result &&
    typeof result.error === "string"
  ) {
    return result.error;
  }
  return fallback;
}

export function SiteSettingsManager({
  initialSection,
}: {
  initialSection: SettingsSection;
}) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const section = sectionContent[initialSection];
  const resumePreviewUrl = "/api/public/resume";

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/site-settings", { cache: "no-store" });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(result, `Settings API returned status ${response.status}.`));
      }
      if (typeof result !== "object" || result === null) {
        throw new Error("Settings API returned an invalid response.");
      }
      setSettings(siteSettingsSchema.parse(result));
    } catch (loadError) {
      console.error("Could not load website settings.", loadError);
      setError(loadError instanceof Error ? loadError.message : "Unable to load website settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSettings(), 0);
    return () => window.clearTimeout(timer);
  }, [loadSettings]);

  function setImageUrl(value: string) {
    setSettings((current) => {
      if (!current) return current;
      if (initialSection === "profile") return { ...current, profileImageUrl: value };
      if (initialSection === "profileAvatar") return { ...current, profileAvatarUrl: value };
      if (initialSection === "backgroundWebsite") return { ...current, backgroundUrl: value };
      return current;
    });
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setError("");
    setNotice("");
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError("Choose an image that is larger than 0 bytes and 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(result, `Image upload failed with status ${response.status}.`));
      }
      if (
        typeof result !== "object" ||
        result === null ||
        !("url" in result) ||
        typeof result.url !== "string" ||
        !result.url.startsWith("https://")
      ) {
        throw new Error("Image upload returned an invalid URL.");
      }
      setImageUrl(result.url);
      setNotice("Image uploaded. Save changes to publish it.");
    } catch (uploadError) {
      console.error("Could not upload website settings image.", uploadError);
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  }

  async function uploadResume(file: File | undefined) {
    if (!file) return;
    setError("");
    setNotice("");
    if (file.type && file.type !== "application/pdf") {
      setError("Choose a PDF file.");
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setError("Choose a CV file larger than 0 bytes and 10 MB or smaller.");
      return;
    }

    setUploadingResume(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/site-settings/resume", {
        method: "POST",
        body,
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(result, `CV upload failed with status ${response.status}.`));
      }

      setSettings((current) =>
        current ? { ...current, hasCustomResume: true } : current,
      );
      setNotice("CV uploaded and published.");
    } catch (uploadError) {
      console.error("Could not upload the CV.", uploadError);
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload the CV.");
    } finally {
      setUploadingResume(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;

    let update:
      | { section: "user"; displayName: string }
      | { section: "profile"; imageUrl: string }
      | { section: "profileAvatar"; imageUrl: string }
      | { section: "backgroundWebsite"; imageUrl: string }
      | { section: "header"; title: string; subtitle: string }
      | { section: "resume"; enabled: boolean };

    switch (initialSection) {
      case "user":
        update = { section: "user", displayName: settings.displayName };
        break;
      case "profile":
        update = { section: "profile", imageUrl: settings.profileImageUrl };
        break;
      case "profileAvatar":
        update = { section: "profileAvatar", imageUrl: settings.profileAvatarUrl };
        break;
      case "backgroundWebsite":
        update = { section: "backgroundWebsite", imageUrl: settings.backgroundUrl };
        break;
      case "header":
        update = {
          section: "header",
          title: settings.headerTitle,
          subtitle: settings.headerSubtitle,
        };
        break;
      case "resume":
        update = { section: "resume", enabled: settings.resumeEnabled };
        break;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(result, `Save request failed with status ${response.status}.`));
      }
      setNotice("Website settings saved.");
    } catch (saveError) {
      console.error("Could not save website settings.", saveError);
      setError(saveError instanceof Error ? saveError.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  const imageField =
    initialSection === "profile"
      ? { label: "Navigation profile image", value: settings?.profileImageUrl ?? "" }
      : initialSection === "profileAvatar"
        ? { label: "Homepage avatar", value: settings?.profileAvatarUrl ?? "" }
        : initialSection === "backgroundWebsite"
          ? { label: "Background image or video URL", value: settings?.backgroundUrl ?? "" }
          : null;

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
          Website settings
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">{section.title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{section.description}</p>
      </div>

      <form
        onSubmit={saveSettings}
        className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7"
      >
        {loading ? (
          <div className="flex min-h-44 items-center justify-center">
            <IosSpinner label="Loading website settings" />
          </div>
        ) : !settings ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">Website settings could not be loaded.</p>
            <button
              type="button"
              onClick={() => void loadSettings()}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.05]"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {initialSection === "user" && (
              <label className="block text-sm font-medium text-slate-200">
                Public name
                <input
                  required
                  maxLength={100}
                  value={settings.displayName}
                  onChange={(event) =>
                    setSettings({ ...settings, displayName: event.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
                  placeholder="Your public name"
                />
              </label>
            )}

            {imageField && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-200">
                  {imageField.label}
                  <input
                    type="text"
                    value={imageField.value}
                    onChange={(event) => setImageUrl(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
                    placeholder="https://... or /images/..."
                  />
                </label>

                <label className="flex cursor-pointer flex-wrap items-center gap-3">
                  <span className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.08] px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.13]">
                    {uploading ? "Uploading..." : "Upload image"}
                  </span>
                  <span className="text-xs text-slate-500">JPEG, PNG, WebP, AVIF or GIF · max 5 MB</span>
                  <input
                    type="file"
                    accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
                    disabled={uploading || saving}
                    onChange={(event) => {
                      void uploadImage(event.target.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                    className="sr-only"
                  />
                </label>

                {imageField.value &&
                  (initialSection === "backgroundWebsite" && isVideoUrl(imageField.value) ? (
                    <video
                      src={imageField.value}
                      muted
                      controls
                      className="max-h-64 w-full rounded-xl border border-white/10 bg-black object-cover"
                    />
                  ) : (
                    <img
                      src={imageField.value}
                      alt={`${imageField.label} preview`}
                      className={
                        initialSection === "backgroundWebsite"
                          ? "max-h-64 w-full rounded-xl border border-white/10 object-cover"
                          : "size-36 rounded-2xl border border-white/10 object-cover"
                      }
                    />
                  ))}
              </div>
            )}

            {initialSection === "header" && (
              <>
                <label className="block text-sm font-medium text-slate-200">
                  Main heading
                  <input
                    required
                    maxLength={160}
                    value={settings.headerTitle}
                    onChange={(event) =>
                      setSettings({ ...settings, headerTitle: event.target.value })
                    }
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-200">
                  Supporting text
                  <textarea
                    required
                    maxLength={1000}
                    rows={4}
                    value={settings.headerSubtitle}
                    onChange={(event) =>
                      setSettings({ ...settings, headerSubtitle: event.target.value })
                    }
                    className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm leading-6 text-white outline-none transition focus:border-cyan-300/50"
                  />
                </label>
              </>
            )}

            {initialSection === "resume" && (
              <>
                <label className="flex cursor-pointer items-center justify-between gap-6 rounded-xl border border-white/[0.08] bg-[#080d18]/70 p-4 sm:p-5">
                  <span>
                    <span className="block text-sm font-semibold text-slate-100">
                      Enable View Resume button
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-slate-400">
                      {settings.resumeEnabled
                        ? "Visitors can click the button to open your CV."
                        : "The button stays visible but is disabled. The CV page remains available by direct URL."}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.resumeEnabled}
                    onChange={(event) =>
                      setSettings({ ...settings, resumeEnabled: event.target.checked })
                    }
                    className="size-5 shrink-0 accent-cyan-300"
                  />
                </label>

                <div className="rounded-xl border border-white/[0.08] bg-[#080d18]/70 p-4 sm:p-5">
                  <p className="text-sm font-semibold text-slate-100">CV document</p>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    {settings.hasCustomResume
                      ? "A custom CV is uploaded and available on the public resume page."
                      : "The public resume page is currently using the default CV."}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-3">
                      <span className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.08] px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.13]">
                        {uploadingResume ? "Uploading..." : "Upload new CV"}
                      </span>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        disabled={uploadingResume || saving}
                        onChange={(event) => {
                          void uploadResume(event.target.files?.[0]);
                          event.currentTarget.value = "";
                        }}
                        className="sr-only"
                      />
                    </label>
                    <span className="text-xs text-slate-500">PDF · max 10 MB</span>
                    <a
                      href={resumePreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      Preview current CV
                    </a>
                  </div>
                </div>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-200">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-200">
                {notice}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
              <p className="text-xs text-slate-500">
                {initialSection === "user"
                  ? "Only your public display name is editable here."
                  : "Changes are visible on the public website after saving."}
              </p>
              <button
                type="submit"
                disabled={saving || uploading || uploadingResume}
                className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <IosSpinner label="Saving" className="size-4 text-slate-950" />}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
