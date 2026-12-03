import NextAuth from "next-auth";
import Facebook from "next-auth/providers/facebook";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

function isLoopbackUrl(value: string | undefined) {
  if (!value) return false;

  try {
    const hostname = new URL(value).hostname;
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

const configuredAuthUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
if (process.env.NODE_ENV === "production" && isLoopbackUrl(configuredAuthUrl)) {
  delete process.env.AUTH_URL;
  delete process.env.NEXTAUTH_URL;
  console.warn(
    "Ignoring a loopback Auth.js URL in production; using the request host instead.",
  );
}

function normalizeEmail(email: string | null | undefined) {
  return email?.trim().toLowerCase() ?? "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      allowDangerousEmailAccountLinking: true,
    }),
    Facebook({
      allowDangerousEmailAccountLinking: true,
      authorization: { params: { scope: "public_profile" } },
      userinfo: {
        url: "https://graph.facebook.com/me?fields=id,name,picture",
      },
      profile(profile) {
        const ownerFacebookId = process.env.AUTH_FACEBOOK_ADMIN_ID?.trim();
        const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
        const isOwner =
          Boolean(ownerFacebookId) && profile.id === ownerFacebookId;

        return {
          id: profile.id,
          name: profile.name,
          email: isOwner && adminEmail ? adminEmail : null,
          image: profile.picture.data.url,
        };
      },
    }),
    Resend({
      from: process.env.AUTH_EMAIL_FROM,
      apiKey: process.env.AUTH_RESEND_KEY,
      async sendVerificationRequest({ identifier, url, provider }) {
        const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
        if (!adminEmail || normalizeEmail(identifier) !== adminEmail) return;

        if (!provider.apiKey || !provider.from) {
          throw new Error("AUTH_RESEND_KEY and AUTH_EMAIL_FROM must be configured.");
        }

        const host = new URL(url).host;
        const safeUrl = escapeHtml(url);
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: provider.from,
            to: [identifier],
            subject: `Sign in to ${host}`,
            html: `<p>Use this one-time link to sign in to the admin dashboard:</p><p><a href="${safeUrl}">Sign in</a></p><p>If you did not request this link, you can ignore this email.</p>`,
            text: `Use this one-time link to sign in to the admin dashboard:\n${url}\n\nIf you did not request this link, ignore this email.`,
          }),
        });

        if (!response.ok) {
          throw new Error(`Magic-link email delivery failed with status ${response.status}.`);
        }
      },
    }),
  ],
  session: { strategy: "database" },
  pages: {
    signIn: "/admin/login",
    verifyRequest: "/admin/verify-request",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);

      if (account?.provider === "facebook") {
        const ownerFacebookId = process.env.AUTH_FACEBOOK_ADMIN_ID?.trim();
        if (!ownerFacebookId) {
          console.error(
            "Facebook sign-in rejected: AUTH_FACEBOOK_ADMIN_ID is not configured.",
          );
          return false;
        }
        if (!/^\d+$/.test(ownerFacebookId)) {
          console.error(
            "Facebook sign-in rejected: AUTH_FACEBOOK_ADMIN_ID must be the numeric owner profile ID, not an access token.",
          );
          return false;
        }
        if (
          profile === undefined ||
          !("id" in profile) ||
          profile.id !== ownerFacebookId
        ) {
          console.error(
            "Facebook sign-in rejected: the Facebook profile does not match the configured owner.",
          );
          return false;
        }
        if (!adminEmail || normalizeEmail(user.email) !== adminEmail) {
          console.error(
            "Facebook sign-in rejected: the owner email is missing or does not match.",
          );
          return false;
        }
        return true;
      }

      if (!adminEmail || normalizeEmail(user.email) !== adminEmail) return false;

      if (account?.provider === "google") {
        return (
          profile !== undefined &&
          "email_verified" in profile &&
          profile.email_verified === true
        );
      }

      return account?.provider === "resend";
    },
  },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
});
