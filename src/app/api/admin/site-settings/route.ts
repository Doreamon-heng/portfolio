import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import {
  getAdminSiteSettings,
  siteSettingsUpdateSchema,
  updateAdminSiteSettings,
} from "@/lib/site-settings";

function unauthorized() {
  return NextResponse.json({ error: "Authentication required." }, { status: 401 });
}

function validationError(error: z.ZodError) {
  return NextResponse.json(
    { error: "Validation failed.", details: error.flatten().fieldErrors },
    { status: 400 },
  );
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin?.email) return unauthorized();

  try {
    const settings = await getAdminSiteSettings(admin.email);
    if (!settings) {
      return NextResponse.json({ error: "Owner account was not found." }, { status: 404 });
    }
    return NextResponse.json(settings);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin?.email) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const updated = await updateAdminSiteSettings(admin.email, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Owner account was not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
