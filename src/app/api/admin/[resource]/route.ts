import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  experienceInputSchema,
  projectInputSchema,
  skillInputSchema,
  toExperienceData,
  toProjectData,
  toSkillData,
} from "@/lib/portfolio-content";
import { jsonError } from "@/lib/api";

type RouteContext = { params: Promise<{ resource: string }> };

function unauthorized() {
  return NextResponse.json({ error: "Authentication required." }, { status: 401 });
}

function notFound() {
  return NextResponse.json({ error: "Resource not found." }, { status: 404 });
}

function validationError(error: z.ZodError) {
  return NextResponse.json(
    { error: "Validation failed.", details: error.flatten().fieldErrors },
    { status: 400 },
  );
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return unauthorized();
  const { resource } = await context.params;

  try {
    if (resource === "projects") {
      return NextResponse.json(
        await prisma.projects.findMany({ orderBy: [{ sortOrder: "asc" }, { projectTitle: "asc" }] }),
      );
    }
    if (resource === "skills") {
      return NextResponse.json(
        await prisma.techStack.findMany({ orderBy: [{ sortOrder: "asc" }, { techStackTitle: "asc" }] }),
      );
    }
    if (resource === "experience") {
      return NextResponse.json(
        await prisma.practicalExperience.findMany({
          orderBy: [{ sortOrder: "asc" }, { practicalExperienceTitle: "asc" }],
        }),
      );
    }
    if (resource === "messages") {
      return NextResponse.json(
        await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
      );
    }
    if (resource === "visits") {
      return NextResponse.json(
        await prisma.visitorEvent.findMany({
          orderBy: { visitedAt: "desc" },
          take: 200,
          select: { id: true, path: true, referrer: true, visitedAt: true },
        }),
      );
    }
    return notFound();
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return unauthorized();
  const { resource } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    if (resource === "projects") {
      const parsed = projectInputSchema.safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.projects.create({ data: toProjectData(parsed.data) }),
        { status: 201 },
      );
    }
    if (resource === "skills") {
      const parsed = skillInputSchema.safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.techStack.create({ data: toSkillData(parsed.data) }),
        { status: 201 },
      );
    }
    if (resource === "experience") {
      const parsed = experienceInputSchema.safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.practicalExperience.create({ data: toExperienceData(parsed.data) }),
        { status: 201 },
      );
    }
    return notFound();
  } catch (error) {
    return jsonError(error);
  }
}
