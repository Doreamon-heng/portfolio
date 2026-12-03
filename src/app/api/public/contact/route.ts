import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAllowedOrigin, jsonWithCors, optionsWithCors } from "@/lib/cors";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(1).max(5000),
});

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers.get("origin"))) {
    return jsonWithCors(request, { error: "Origin is not allowed." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12000) {
    return jsonWithCors(request, { error: "Request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return jsonWithCors(request, { error: "Please provide a valid name, email, and message." }, {
      status: 400,
    });
  }

  try {
    const message = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        message: parsed.data.message,
      },
      select: { id: true },
    });

    return jsonWithCors(request, { ok: true, id: message.id }, { status: 201 });
  } catch (error) {
    console.error("Unable to save contact message.", error);
    return jsonWithCors(request, { error: "Unable to save your message. Please try again later." }, {
      status: 500,
    });
  }
}

export function OPTIONS(request: Request) {
  return optionsWithCors(request);
}
