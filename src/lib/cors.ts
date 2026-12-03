import { NextResponse } from "next/server";

function configuredOrigins() {
  return (process.env.PUBLIC_SITE_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function isAllowedOrigin(origin: string | null) {
  if (!origin) return true;

  const allowedOrigins = configuredOrigins();
  if (allowedOrigins.length > 0) return allowedOrigins.includes(origin);

  if (process.env.AUTH_URL) {
    return origin === new URL(process.env.AUTH_URL).origin;
  }

  return origin.startsWith("http://localhost:");
}

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  if (!origin || !isAllowedOrigin(origin)) return {};

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export function jsonWithCors(
  request: Request,
  body: unknown,
  init?: ResponseInit,
) {
  const response = NextResponse.json(body, init);
  for (const [name, value] of Object.entries(corsHeaders(request))) {
    response.headers.set(name, value);
  }
  return response;
}

export function optionsWithCors(request: Request) {
  if (!isAllowedOrigin(request.headers.get("origin"))) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
