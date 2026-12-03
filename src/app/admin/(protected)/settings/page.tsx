import {
  SiteSettingsManager,
  type SettingsSection,
} from "@/components/admin/SiteSettingsManager";

const settingsSections: SettingsSection[] = [
  "user",
  "profile",
  "profileAvatar",
  "backgroundWebsite",
  "header",
  "resume",
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { section } = await searchParams;
  const initialSection =
    typeof section === "string" && settingsSections.includes(section as SettingsSection)
      ? (section as SettingsSection)
      : "user";

  return <SiteSettingsManager key={initialSection} initialSection={initialSection} />;
}
