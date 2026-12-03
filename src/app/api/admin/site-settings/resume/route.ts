import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const maxFileSize = 10 * 1024 * 1024;
const maxRequestSize = maxFileSize + 64 * 1024;

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxRequestSize) {
    return NextResponse.json({ error: "CV must be 10 MB or smaller." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Upload must be sent as multipart form data." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a PDF file to upload." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The selected CV is empty." }, { status: 400 });
  }
  if (file.size > maxFileSize) {
    return NextResponse.json({ error: "CV must be 10 MB or smaller." }, { status: 413 });
  }
  if (file.type && file.type !== "application/pdf") {
    return NextResponse.json({ error: "Upload a PDF file." }, { status: 415 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length < 5 || bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return NextResponse.json({ error: "The selected file is not a valid PDF." }, { status: 415 });
  }

  const fileName =
    file.name
      .split(/[\\/]/)
      .pop()
      ?.replace(/[\u0000-\u001f\u007f]/g, "")
      .slice(0, 255) || "resume.pdf";

  try {
    await prisma.siteConfiguration.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        resumePdf: bytes,
        resumeFileName: fileName,
      },
      update: {
        resumePdf: bytes,
        resumeFileName: fileName,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Could not save uploaded CV.", error);
    return NextResponse.json({ error: "Could not save the uploaded CV." }, { status: 500 });
  }
}
