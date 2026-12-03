import { auth } from "@/auth";

function normalizeEmail(email: string | null | undefined) {
  return email?.trim().toLowerCase() ?? "";
}

export async function requireAdmin() {
  const session = await auth();
  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);

  if (!adminEmail || normalizeEmail(session?.user?.email) !== adminEmail) {
    return null;
  }

  return session?.user ?? null;
}
