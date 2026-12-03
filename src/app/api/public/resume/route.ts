import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function pdfResponse(bytes: Uint8Array, fileName: string, download: boolean) {
  const asciiFileName = fileName.replace(/[^\w.-]/g, "_") || "resume.pdf";
  const encodedFileName = encodeURIComponent(fileName).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  const disposition = download ? "attachment" : "inline";
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);

  return new Response(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${asciiFileName}"; filename*=UTF-8''${encodedFileName}`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: Request) {
  try {
    const configuration = await prisma.siteConfiguration.findUnique({
      where: { id: "default" },
      select: { resumePdf: true, resumeFileName: true },
    });
    const download = new URL(request.url).searchParams.get("download") === "1";

    if (configuration?.resumePdf && configuration.resumeFileName) {
      return pdfResponse(configuration.resumePdf, configuration.resumeFileName, download);
    }

    const defaultPdf = await readFile(join(process.cwd(), "public", "resume.pdf"));
    return pdfResponse(defaultPdf, "resume.pdf", download);
  } catch (error) {
    console.error("Could not retrieve the public CV.", error);
    return NextResponse.json({ error: "Could not retrieve the CV." }, { status: 500 });
  }
}
