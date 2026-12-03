import "server-only";

import { z } from "zod";
import type { Experience, Project, SiteSettings, SkillCategory } from "@/types";

const deploymentSchema = z.object({
  platform: z.string(),
  url: z.string().optional(),
});

const contentSchema = z.object({
  projects: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      category: z.enum(["Fullstack", "Frontend", "Backend"]),
      tags: z.array(z.string()),
      image: z.string(),
      demoUrl: z.string().optional(),
      githubUrl: z.string().optional(),
      featured: z.boolean(),
      deploy: z.union([z.string(), z.array(deploymentSchema)]),
    }),
  ),
  skills: z.array(
    z.object({
      category: z.string(),
      skills: z.array(z.object({ name: z.string(), image: z.string() })),
    }),
  ),
  experience: z.array(
    z.object({
      role: z.string(),
      description: z.array(z.string()),
      technologies: z.array(z.string()),
    }),
  ),
});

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

function getApiBaseUrl() {
  const baseUrl =
    process.env.CONTENT_API_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");

  if (!baseUrl) {
    throw new Error("CONTENT_API_URL must point to the deployed portfolio API.");
  }

  return baseUrl;
}

export async function fetchPortfolioContent(): Promise<{
  projects: Project[];
  skills: SkillCategory[];
  experience: Experience[];
}> {
  const response = await fetch(new URL("/api/public/content", getApiBaseUrl()), {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Portfolio content API returned status ${response.status}.`);
  }

  return contentSchema.parse(await response.json());
}

export async function fetchPortfolioSiteSettings(): Promise<SiteSettings> {
  const response = await fetch(new URL("/api/public/site-settings", getApiBaseUrl()), {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Portfolio settings API returned status ${response.status}.`);
  }

  return siteSettingsSchema.parse(await response.json());
}
