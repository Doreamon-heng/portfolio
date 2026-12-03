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

type RouteContext = { params: Promise<{ resource: string; id: string }> };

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

export async function PUT(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return unauthorized();
  const { resource, id } = await context.params;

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
        await prisma.projects.update({ where: { id }, data: toProjectData(parsed.data) }),
      );
    }
    if (resource === "skills") {
      const parsed = skillInputSchema.safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.techStack.update({ where: { id }, data: toSkillData(parsed.data) }),
      );
    }
    if (resource === "experience") {
      const parsed = experienceInputSchema.safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.practicalExperience.update({
          where: { id },
          data: toExperienceData(parsed.data),
        }),
      );
    }
    if (resource === "messages") {
      const parsed = z.object({ status: z.enum(["NEW", "READ", "ARCHIVED"]) }).safeParse(body);
      if (!parsed.success) return validationError(parsed.error);
      return NextResponse.json(
        await prisma.contactMessage.update({ where: { id }, data: parsed.data }),
      );
    }
    return notFound();
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return unauthorized();
  const { resource, id } = await context.params;

  try {
    if (resource === "projects") {
      await prisma.projects.delete({ where: { id } });
    } else if (resource === "skills") {
      await prisma.techStack.delete({ where: { id } });
    } else if (resource === "experience") {
      await prisma.practicalExperience.delete({ where: { id } });
    } else if (resource === "messages") {
      await prisma.contactMessage.delete({ where: { id } });
    } else {
      return notFound();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
