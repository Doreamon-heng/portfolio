import { getPublicSiteSettings } from "@/lib/site-settings";
import { jsonWithCors, optionsWithCors } from "@/lib/cors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return jsonWithCors(request, await getPublicSiteSettings(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to load public site settings.", error);
    return jsonWithCors(
      request,
      { error: "Unable to load public site settings." },
      { status: 500 },
    );
  }
}

export function OPTIONS(request: Request) {
  return optionsWithCors(request);
}
