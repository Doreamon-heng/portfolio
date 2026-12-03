import { jsonWithCors, optionsWithCors } from "@/lib/cors";
import { getPortfolioContent } from "@/lib/portfolio-content";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return jsonWithCors(request, await getPortfolioContent(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to load portfolio content.", error);
    return jsonWithCors(request, { error: "Unable to load portfolio content." }, {
      status: 500,
    });
  }
}

export function OPTIONS(request: Request) {
  return optionsWithCors(request);
}
