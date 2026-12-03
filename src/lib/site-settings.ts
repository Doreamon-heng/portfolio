import "server-only";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { SiteSettings } from "@/types";

export const defaultSiteSettings: SiteSettings = {
  displayName: "Ratha Heng",
  profileImageUrl: "/images/profile.png",
  profileAvatarUrl: "/images/profile.png",
  backgroundUrl: "https://www.pexels.com/download/video/28561463/",
  headerTitle: "Web Developer Application Experiences",
  headerSubtitle:
    "Web Developer | Next.js · Nuxt.js · React.js · Laravel · MERN Stack — Building high-performance web systems from interface to API.",
  resumeEnabled: true,
  hasCustomResume: false,
};

const optionalMediaUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((value) => {
    if (!value) return true;
    try {
      const protocol = new URL(value).protocol;
      return protocol === "https:" || protocol === "http:";
    } catch {
      return value.startsWith("/") && !value.startsWith("//");
    }
  }, "Use an HTTP(S) URL or a local path.");

export const siteSettingsUpdateSchema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("user"),
    displayName: z.string().trim().min(1).max(100),
  }),
  z.object({
    section: z.literal("profile"),
    imageUrl: optionalMediaUrlSchema,
  }),
  z.object({
    section: z.literal("profileAvatar"),
    imageUrl: optionalMediaUrlSchema,
  }),
  z.object({
    section: z.literal("backgroundWebsite"),
    imageUrl: optionalMediaUrlSchema,
  }),
  z.object({
    section: z.literal("header"),
    title: z.string().trim().min(1).max(160),
    subtitle: z.string().trim().min(1).max(1000),
  }),
  z.object({
    section: z.literal("resume"),
    enabled: z.boolean(),
  }),
]);

export type SiteSettingsUpdate = z.infer<typeof siteSettingsUpdateSchema>;

async function findSettingsRecords(ownerId: string | null) {
  const [profile, profileAvatar, backgroundWebsite, header, configuration] = await Promise.all([
    ownerId
      ? prisma.profile.findUnique({
          where: { userId: ownerId },
          select: { imageUrl: true },
        })
      : null,
    prisma.profileAvatar.findFirst({
      orderBy: { id: "asc" },
      select: { imageUrl: true },
    }),
    prisma.backgroundWebsite.findFirst({
      orderBy: { id: "asc" },
      select: { imageUrl: true },
    }),
    prisma.header.findFirst({
      orderBy: { id: "asc" },
      select: { title: true, Subtitle: true },
    }),
    prisma.siteConfiguration.findUnique({
      where: { id: "default" },
      select: { resumeEnabled: true, resumeFileName: true },
    }),
  ]);

  return { profile, profileAvatar, backgroundWebsite, header, configuration };
}

export async function getAdminSiteSettings(email: string): Promise<SiteSettings | null> {
  const owner = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true },
  });
  if (!owner) return null;

  const records = await findSettingsRecords(owner.id);
  return {
    displayName: owner.name?.trim() || defaultSiteSettings.displayName,
    profileImageUrl:
      records.profile?.imageUrl?.trim() || defaultSiteSettings.profileImageUrl,
    profileAvatarUrl:
      records.profileAvatar?.imageUrl?.trim() ||
      records.profile?.imageUrl?.trim() ||
      defaultSiteSettings.profileAvatarUrl,
    backgroundUrl:
      records.backgroundWebsite?.imageUrl?.trim() || defaultSiteSettings.backgroundUrl,
    headerTitle: records.header?.title ?? defaultSiteSettings.headerTitle,
    headerSubtitle: records.header?.Subtitle ?? defaultSiteSettings.headerSubtitle,
    resumeEnabled:
      records.configuration?.resumeEnabled ?? defaultSiteSettings.resumeEnabled,
    hasCustomResume: Boolean(records.configuration?.resumeFileName),
  };
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const owner = adminEmail
    ? await prisma.user.findUnique({
        where: { email: adminEmail },
        select: { id: true, name: true },
      })
    : null;
  const records = await findSettingsRecords(owner?.id ?? null);

  return {
    displayName: owner?.name?.trim() || defaultSiteSettings.displayName,
    profileImageUrl:
      records.profile?.imageUrl?.trim() || defaultSiteSettings.profileImageUrl,
    profileAvatarUrl:
      records.profileAvatar?.imageUrl?.trim() ||
      records.profile?.imageUrl?.trim() ||
      defaultSiteSettings.profileAvatarUrl,
    backgroundUrl:
      records.backgroundWebsite?.imageUrl?.trim() || defaultSiteSettings.backgroundUrl,
    headerTitle: records.header?.title?.trim() || defaultSiteSettings.headerTitle,
    headerSubtitle:
      records.header?.Subtitle?.trim() || defaultSiteSettings.headerSubtitle,
    resumeEnabled:
      records.configuration?.resumeEnabled ?? defaultSiteSettings.resumeEnabled,
    hasCustomResume: Boolean(records.configuration?.resumeFileName),
  };
}

export async function updateAdminSiteSettings(
  email: string,
  update: SiteSettingsUpdate,
) {
  const owner = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (!owner) return false;

  if (update.section === "user") {
    await prisma.user.update({
      where: { id: owner.id },
      data: { name: update.displayName },
    });
  } else if (update.section === "profile") {
    await prisma.$transaction(async (transaction) => {
      const profile = await transaction.profile.upsert({
        where: { userId: owner.id },
        create: { userId: owner.id, imageUrl: update.imageUrl },
        update: { imageUrl: update.imageUrl },
      });
      await transaction.user.update({
        where: { id: owner.id },
        data: { profileId: profile.id },
      });
    });
  } else if (update.section === "profileAvatar") {
    const record = await prisma.profileAvatar.findFirst({
      orderBy: { id: "asc" },
      select: { id: true },
    });
    if (record) {
      await prisma.profileAvatar.update({
        where: { id: record.id },
        data: { imageUrl: update.imageUrl },
      });
    } else {
      await prisma.profileAvatar.create({ data: { imageUrl: update.imageUrl } });
    }
  } else if (update.section === "backgroundWebsite") {
    const record = await prisma.backgroundWebsite.findFirst({
      orderBy: { id: "asc" },
      select: { id: true },
    });
    if (record) {
      await prisma.backgroundWebsite.update({
        where: { id: record.id },
        data: { imageUrl: update.imageUrl },
      });
    } else {
      await prisma.backgroundWebsite.create({ data: { imageUrl: update.imageUrl } });
    }
  } else if (update.section === "header") {
    const record = await prisma.header.findFirst({
      orderBy: { id: "asc" },
      select: { id: true },
    });
    if (record) {
      await prisma.header.update({
        where: { id: record.id },
        data: { title: update.title, Subtitle: update.subtitle },
      });
    } else {
      await prisma.header.create({
        data: { title: update.title, Subtitle: update.subtitle },
      });
    }
  } else {
    await prisma.siteConfiguration.upsert({
      where: { id: "default" },
      create: { id: "default", resumeEnabled: update.enabled },
      update: { resumeEnabled: update.enabled },
    });
  }

  return true;
}
