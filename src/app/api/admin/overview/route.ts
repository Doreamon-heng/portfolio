import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const since = new Date();
  since.setDate(since.getDate() - 7);

  try {
    const [projects, skills, experience, messages, newMessages, visits, visitsThisWeek, recentVisits, recentMessages] =
      await Promise.all([
        prisma.projects.count(),
        prisma.techStack.count(),
        prisma.practicalExperience.count(),
        prisma.contactMessage.count(),
        prisma.contactMessage.count({ where: { status: "NEW" } }),
        prisma.visitorEvent.count(),
        prisma.visitorEvent.count({ where: { visitedAt: { gte: since } } }),
        prisma.visitorEvent.findMany({
          orderBy: { visitedAt: "desc" },
          take: 10,
          select: { id: true, path: true, referrer: true, visitedAt: true },
        }),
        prisma.contactMessage.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, name: true, email: true, message: true, status: true, createdAt: true },
        }),
      ]);

    return NextResponse.json({
      counts: { projects, skills, experience, messages, newMessages, visits, visitsThisWeek },
      recentVisits,
      recentMessages,
    });
  } catch (error) {
    return jsonError(error);
  }
}
