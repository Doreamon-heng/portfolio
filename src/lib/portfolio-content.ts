import "server-only";

import { z } from "zod";
import type { Experience, Project, SkillCategory } from "@/types";
import { prisma } from "@/lib/prisma";

const deploymentSchema = z.object({
  platform: z.string().trim().min(1).max(80),
  url: z.string().trim().url().optional().or(z.literal("")),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(8000),
  category: z.enum(["Fullstack", "Frontend", "Backend"]),
  tags: z.array(z.string().trim().min(1).max(60)).max(30),
  image: z.string().trim().min(1).max(500),
  demoUrl: z.string().trim().url().optional().or(z.literal("")),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  featured: z.boolean(),
  deploy: z.union([
    z.string().trim().min(1).max(100),
    z.array(deploymentSchema).max(10),
  ]),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
  image: z.string().trim().min(1).max(500),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const experienceInputSchema = z.object({
  role: z.string().trim().min(1).max(160),
  description: z.array(z.string().trim().min(1).max(2000)).min(1).max(30),
  technologies: z.array(z.string().trim().min(1).max(80)).max(30),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type SkillInput = z.infer<typeof skillInputSchema>;
export type ExperienceInput = z.infer<typeof experienceInputSchema>;

function parseDeployments(value: unknown): Project["deploy"] | null {
  if (typeof value === "string") {
    try {
      return parseDeployments(JSON.parse(value));
    } catch {
      return value || null;
    }
  }

  if (!Array.isArray(value)) return null;

  const deployments = value.flatMap((item) => {
    if (typeof item !== "object" || item === null || !("platform" in item)) {
      return [];
    }

    if (typeof item.platform !== "string") return [];
    const url = "url" in item && typeof item.url === "string" ? item.url : undefined;
    return [{ platform: item.platform, ...(url ? { url } : {}) }];
  });

  return deployments.length > 0 ? deployments : null;
}

function parseStringArray(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed;
    }
  } catch {
    return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }

  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function mapProject(project: {
  id: string;
  projectTitle: string;
  projectDescription: string;
  projectImageUrl: string;
  projectLink: string;
  deployed: string;
  category: string;
  tags: string[];
  githubUrl: string | null;
  featured: boolean;
  deployments: unknown;
}): Project {
  const category = z.enum(["Fullstack", "Frontend", "Backend"]).parse(project.category);

  const deploy =
    parseDeployments(project.deployments) ??
    parseDeployments(project.deployed) ??
    "Not specified";

  return {
    id: project.id,
    title: project.projectTitle,
    description: project.projectDescription,
    category,
    tags: project.tags,
    image: project.projectImageUrl,
    ...(project.projectLink ? { demoUrl: project.projectLink } : {}),
    ...(project.githubUrl ? { githubUrl: project.githubUrl } : {}),
    featured: project.featured,
    deploy,
  };
}

export async function getPortfolioContent(): Promise<{
  projects: Project[];
  skills: SkillCategory[];
  experience: Experience[];
}> {
  const [projectRows, skillRows, experienceRows] = await Promise.all([
    prisma.projects.findMany({ orderBy: [{ sortOrder: "asc" }, { projectTitle: "asc" }] }),
    prisma.techStack.findMany({ orderBy: [{ sortOrder: "asc" }, { techStackTitle: "asc" }] }),
    prisma.practicalExperience.findMany({
      orderBy: [{ sortOrder: "asc" }, { practicalExperienceTitle: "asc" }],
    }),
  ]);

  const skillGroups = new Map<string, SkillCategory["skills"]>();
  for (const skill of skillRows) {
    const category = skill.TypeOfTechStack;
    const group = skillGroups.get(category) ?? [];
    group.push({ name: skill.techStackTitle, image: skill.imageUrl });
    skillGroups.set(category, group);
  }

  return {
    projects: projectRows.map(mapProject),
    skills: Array.from(skillGroups, ([category, skills]) => ({ category, skills })),
    experience: experienceRows.map((item) => ({
      role: item.practicalExperienceTitle,
      description: parseStringArray(item.practicalExperienceDescription),
      technologies: item.technologies,
    })),
  };
}

export function toProjectData(input: ProjectInput) {
  const deployed =
    typeof input.deploy === "string" ? input.deploy : JSON.stringify(input.deploy);

  return {
    projectTitle: input.title,
    projectDescription: input.description,
    projectImageUrl: input.image,
    projectLink: input.demoUrl ?? "",
    deployed,
    category: input.category,
    tags: input.tags,
    githubUrl: input.githubUrl || null,
    featured: input.featured,
    sortOrder: input.sortOrder,
  };
}

export function toSkillData(input: SkillInput) {
  return {
    techStackTitle: input.name,
    TechStackDescription: input.category,
    TypeOfTechStack: input.category,
    imageUrl: input.image,
    sortOrder: input.sortOrder,
  };
}

export function toExperienceData(input: ExperienceInput) {
  return {
    practicalExperienceTitle: input.role,
    practicalExperienceDescription: JSON.stringify(input.description),
    practicalDeployed: input.technologies.join(", "),
    technologies: input.technologies,
    sortOrder: input.sortOrder,
  };
}
