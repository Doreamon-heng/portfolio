import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAllowedOrigin, jsonWithCors, optionsWithCors } from "@/lib/cors";

const visitSchema = z.object({
  path: z.string().trim().startsWith("/").max(500),
});

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin is not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = visitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonWithCors(request, { error: "Invalid visit data." }, { status: 400 });
  }

  let referrer: string | null = null;
  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    try {
      referrer = new URL(refererHeader).origin;
    } catch {
      referrer = null;
    }
  }

  try {
    await prisma.visitorEvent.create({
      data: { path: parsed.data.path.split(/[?#]/, 1)[0], referrer },
    });
    return jsonWithCors(request, { ok: true }, { status: 201 });
  } catch (error) {
    console.error("Unable to record visitor event.", error);
    return jsonWithCors(request, { error: "Unable to record visit." }, { status: 500 });
  }
}

export function OPTIONS(request: Request) {
  return optionsWithCors(request);
}
