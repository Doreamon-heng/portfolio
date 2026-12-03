import { ContentManager } from "@/components/admin/ContentManager";

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { resource } = await searchParams;
  const initialResource =
    resource === "skills" || resource === "experience" ? resource : "projects";

  return <ContentManager key={initialResource} initialResource={initialResource} />;
}
