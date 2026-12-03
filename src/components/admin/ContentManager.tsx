"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { IosSpinner } from "@/components/ui/IosSpinner";

type Resource = "projects" | "skills" | "experience";
type FormValue = string | boolean;
type FormValues = Record<string, FormValue>;
type Item = { id: string; [key: string]: FormValue };

type Field = {
  name: string;
  label: string;
  kind?: "textarea" | "checkbox" | "select" | "image";
  options?: string[];
};

const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function isResource(value: string): value is Resource {
  return value === "projects" || value === "skills" || value === "experience";
}

function isPreviewableImage(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

const fieldSets: Record<Resource, Field[]> = {
  projects: [
    { name: "title", label: "Title" },
    { name: "description", label: "Description", kind: "textarea" },
    { name: "category", label: "Category", kind: "select", options: ["Fullstack", "Frontend", "Backend"] },
    { name: "tags", label: "Tags (comma-separated)" },
    { name: "image", label: "Project image", kind: "image" },
    { name: "demoUrl", label: "Live demo URL (optional)" },
    { name: "githubUrl", label: "GitHub URL (optional)" },
    { name: "deploy", label: "Deployment platform or JSON list", kind: "textarea" },
    { name: "featured", label: "Featured", kind: "checkbox" },
    { name: "sortOrder", label: "Sort order" },
  ],
  skills: [
    { name: "name", label: "Skill name" },
    { name: "category", label: "Category" },
    { name: "image", label: "Skill image", kind: "image" },
  ],
  experience: [
    { name: "role", label: "Role" },
    { name: "description", label: "Description (one point per line)", kind: "textarea" },
    { name: "technologies", label: "Technologies (comma-separated)" },
    { name: "sortOrder", label: "Sort order" },
  ],
};

const emptyForms: Record<Resource, FormValues> = {
  projects: {
    title: "",
    description: "",
    category: "Fullstack",
    tags: "",
    image: "",
    demoUrl: "",
    githubUrl: "",
    deploy: "",
    featured: false,
    sortOrder: "0",
  },
  skills: { name: "", category: "", image: "", sortOrder: "0" },
  experience: { role: "", description: "", technologies: "", sortOrder: "0" },
};

function fieldValue(record: object, key: string): unknown {
  return Object.entries(record).find(([name]) => name === key)?.[1];
}

function stringValue(record: object, key: string) {
  const value = fieldValue(record, key);
  return typeof value === "string" ? value : "";
}

function numberValue(record: object, key: string) {
  const value = fieldValue(record, key);
  return typeof value === "number" ? value : 0;
}

function booleanValue(record: object, key: string) {
  return fieldValue(record, key) === true;
}

function stringList(value: unknown): string[] {
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value;
  }
  return [];
}

function parseDescription(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed.join("\n");
    }
  } catch {
    return value;
  }
  return value;
}

function toItem(resource: Resource, value: unknown): Item | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const id = stringValue(value, "id");
  if (!id) return null;

  if (resource === "projects") {
    const tags = stringList(fieldValue(value, "tags"));
    return {
      id,
      title: stringValue(value, "projectTitle"),
      description: stringValue(value, "projectDescription"),
      category: stringValue(value, "category"),
      tags: tags.join(", "),
      image: stringValue(value, "projectImageUrl"),
      demoUrl: stringValue(value, "projectLink"),
      githubUrl: stringValue(value, "githubUrl"),
      deploy: stringValue(value, "deployed"),
      featured: booleanValue(value, "featured"),
      sortOrder: String(numberValue(value, "sortOrder")),
    };
  }

  if (resource === "skills") {
    return {
      id,
      name: stringValue(value, "techStackTitle"),
      category: stringValue(value, "TypeOfTechStack"),
      image: stringValue(value, "imageUrl"),
      sortOrder: String(numberValue(value, "sortOrder")),
    };
  }

  const technologies = stringList(fieldValue(value, "technologies"));
  return {
    id,
    role: stringValue(value, "practicalExperienceTitle"),
    description: parseDescription(stringValue(value, "practicalExperienceDescription")),
    technologies: technologies.join(", "),
    sortOrder: String(numberValue(value, "sortOrder")),
  };
}

function payloadFor(resource: Resource, form: FormValues) {
  const sortOrder = Number(form.sortOrder);
  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    throw new Error("Sort order must be a non-negative whole number.");
  }

  if (resource === "projects") {
    const deployText = String(form.deploy).trim();
    let deploy: unknown = deployText;
    if (deployText.startsWith("[")) {
      try {
        deploy = JSON.parse(deployText);
      } catch {
        throw new Error("Deployment list must be valid JSON.");
      }
      if (!Array.isArray(deploy)) {
        throw new Error("Deployment list must be a JSON array.");
      }
    }

    return {
      title: String(form.title),
      description: String(form.description),
      category: String(form.category),
      tags: String(form.tags).split(",").map((tag) => tag.trim()).filter(Boolean),
      image: String(form.image),
      demoUrl: String(form.demoUrl).trim(),
      githubUrl: String(form.githubUrl).trim(),
      deploy,
      featured: form.featured === true,
      sortOrder,
    };
  }

  if (resource === "skills") {
    return {
      name: String(form.name),
      category: String(form.category),
      image: String(form.image),
      sortOrder,
    };
  }

  return {
    role: String(form.role),
    description: String(form.description).split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
    technologies: String(form.technologies).split(",").map((item) => item.trim()).filter(Boolean),
    sortOrder,
  };
}

export function ContentManager({ initialResource }: { initialResource: Resource }) {
  const router = useRouter();
  const [resource, setResource] = useState<Resource>(initialResource);
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState<FormValues>(emptyForms[initialResource]);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fields = useMemo(() => fieldSets[resource], [resource]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/${resource}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Content API returned status ${response.status}.`);
      const result: unknown = await response.json();
      if (!Array.isArray(result)) throw new Error("Content API returned an invalid list.");
      setItems(result.map((item) => toItem(resource, item)).filter((item): item is Item => item !== null));
    } catch (loadError) {
      console.error(`Could not load ${resource}.`, loadError);
      setError(`Unable to load ${resource}. Confirm that the database migrations are applied.`);
    } finally {
      setLoading(false);
    }
  }, [resource]);

  async function uploadImage(file: File | undefined) {
    if (!file) return;

    setError("");
    setNotice("");
    if (!allowedImageTypes.has(file.type)) {
      setError("Choose a JPEG, PNG, WebP, AVIF, or GIF image.");
      return;
    }
    if (file.size === 0) {
      setError("The selected image is empty.");
      return;
    }
    if (file.size > maxImageSize) {
      setError("Choose an image that is 5 MB or smaller.");
      return;
    }

    setUploadingImage(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/uploads", {
        method: "POST",
        body,
      });
      const result: unknown = await response.json().catch(() => null);
      const resultObject =
        typeof result === "object" && result !== null ? result : null;

      if (!response.ok) {
        const message =
          resultObject && "error" in resultObject && typeof resultObject.error === "string"
            ? resultObject.error
            : `Image upload failed with status ${response.status}.`;
        throw new Error(message);
      }

      const url =
        resultObject && "url" in resultObject && typeof resultObject.url === "string"
          ? resultObject.url
          : "";
      if (!url || !isPreviewableImage(url)) {
        throw new Error("Image upload returned an invalid URL.");
      }

      setForm((current) => ({ ...current, image: url }));
      setNotice("Image uploaded. Save the item to publish it.");
    } catch (uploadError) {
      console.error("Could not upload portfolio image.", uploadError);
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload image.");
    } finally {
      setUploadingImage(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadItems(), 0);
    return () => window.clearTimeout(timer);
  }, [loadItems, resource]);

  function startEdit(item: Item) {
    setEditingId(item.id);
    const nextForm = { ...emptyForms[resource] };
    for (const field of fields) {
      const value = item[field.name];
      nextForm[field.name] =
        typeof value === "boolean" || typeof value === "string" ? value : "";
    }
    if (resource === "skills" && typeof item.sortOrder === "string") {
      nextForm.sortOrder = item.sortOrder;
    }
    setForm(nextForm);
    setNotice("");
  }

  function resetForm() {
    setEditingId("");
    setForm(emptyForms[resource]);
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = payloadFor(resource, form);
      const response = await fetch(
        editingId ? `/api/admin/${resource}/${encodeURIComponent(editingId)}` : `/api/admin/${resource}`,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const result: unknown = await response.json().catch(() => null);
        const message =
          typeof result === "object" && result !== null && "error" in result &&
          typeof result.error === "string"
            ? result.error
            : `Save request failed with status ${response.status}.`;
        throw new Error(message);
      }

      setNotice(editingId ? "Changes saved." : "Item created.");
      resetForm();
      await loadItems();
    } catch (saveError) {
      console.error(`Could not save ${resource}.`, saveError);
      setError(saveError instanceof Error ? saveError.message : "Unable to save item.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id: string) {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/${resource}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(`Delete request failed with status ${response.status}.`);
      if (editingId === id) resetForm();
      setNotice("Item deleted.");
      await loadItems();
    } catch (deleteError) {
      console.error(`Could not delete ${resource}.`, deleteError);
      setError("Unable to delete item.");
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Portfolio content</h2>
            <p className="mt-1 text-sm text-slate-400">Manage the data shown on the public site.</p>
          </div>
          <select
            value={resource}
            disabled={saving || uploadingImage}
            onChange={(event) => {
              if (!isResource(event.target.value)) return;
              setResource(event.target.value);
              setEditingId("");
              setForm(emptyForms[event.target.value]);
              setNotice("");
              router.replace(`/admin/content?resource=${event.target.value}`, { scroll: false });
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="projects">Projects</option>
            <option value="skills">Skills</option>
            <option value="experience">Experience</option>
          </select>
        </div>

        {error && <p role="alert" className="mb-4 rounded-lg border border-rose-900 bg-rose-950/40 p-3 text-sm text-rose-300">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-900 bg-emerald-950/40 p-3 text-sm text-emerald-300">{notice}</p>}

        <div className="space-y-3">
          {loading && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
              <IosSpinner label={`Loading ${resource}`} className="size-5 text-cyan-300" />
              <span aria-hidden="true">Loading {resource}...</span>
            </div>
          )}
          {!loading && !error && items.length === 0 && (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
              No {resource} found. Create the first item using the form.
            </p>
          )}
          {items.map((item) => {
            const image = typeof item.image === "string" ? item.image : "";

            return (
              <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {resource !== "experience" && (
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
                      {image && isPreviewableImage(image) ? (
                        <Image
                          src={image}
                          alt=""
                          fill
                          sizes="56px"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-[10px] text-slate-500">
                          No image
                        </span>
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold">{String(item.title ?? item.name ?? item.role ?? "Untitled")}</h3>
                    <p className="mt-1 break-all text-xs text-slate-500">{String(item.category ?? item.id)}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => startEdit(item)} className="rounded-md border border-slate-700 px-3 py-1.5 text-xs hover:border-cyan-500">
                    Edit
                  </button>
                  <button type="button" onClick={() => void deleteItem(item.id)} className="rounded-md border border-rose-900 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-950/50">
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="h-fit rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">{editingId ? "Edit item" : "Create item"}</h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-400 hover:text-white">
              Cancel edit
            </button>
          )}
        </div>

        <form onSubmit={saveItem} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              {field.kind === "checkbox" ? (
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={form[field.name] === true}
                    onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.checked }))}
                    className="accent-cyan-500"
                  />
                  {field.label}
                </label>
              ) : (
                <>
                  <label htmlFor={`field-${field.name}`} className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {field.label}
                  </label>
                  {field.kind === "image" ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <label
                          htmlFor={`field-${field.name}`}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-500 hover:text-cyan-100 has-[:disabled]:cursor-wait has-[:disabled]:opacity-60"
                        >
                          <Upload aria-hidden="true" size={15} />
                          {uploadingImage ? (
                            <span className="inline-flex items-center gap-2">
                              <IosSpinner label="Uploading image" className="size-4 text-slate-200" />
                              Uploading image...
                            </span>
                          ) : "Choose from device"}
                          <input
                            id={`field-${field.name}`}
                            type="file"
                            accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
                            disabled={uploadingImage || saving}
                            onChange={(event) => {
                              const input = event.currentTarget;
                              const file = input.files?.[0];
                              input.value = "";
                              void uploadImage(file);
                            }}
                            className="sr-only"
                          />
                        </label>
                        <p className="text-xs text-slate-500">
                          JPEG, PNG, WebP, AVIF, or GIF · up to 5 MB
                        </p>
                      </div>

                      {String(form.image ?? "") && isPreviewableImage(String(form.image)) && (
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
                          <Image
                            src={String(form.image)}
                            alt={`${field.label} preview`}
                            fill
                            sizes="(max-width: 768px) 100vw, 360px"
                            unoptimized
                            className="object-contain"
                          />
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor={`field-${field.name}-url`}
                          className="mb-1.5 block text-xs font-semibold text-slate-300"
                        >
                          Or paste an image URL
                        </label>
                        <input
                          id={`field-${field.name}-url`}
                          type="text"
                          value={String(form[field.name] ?? "")}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, [field.name]: event.target.value }))
                          }
                          required
                          placeholder="https://..."
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  ) : field.kind === "textarea" ? (
                    <textarea
                      id={`field-${field.name}`}
                      value={String(form[field.name] ?? "")}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      rows={field.name === "description" ? 5 : 3}
                      required
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                    />
                  ) : field.kind === "select" ? (
                    <select
                      id={`field-${field.name}`}
                      value={String(form[field.name] ?? "")}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                    >
                      {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input
                      id={`field-${field.name}`}
                      type={field.name === "sortOrder" ? "number" : "text"}
                      min={field.name === "sortOrder" ? 0 : undefined}
                      value={String(form[field.name] ?? "")}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      required={!["demoUrl", "githubUrl"].includes(field.name)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                    />
                  )}
                  {field.name === "deploy" && (
                    <p className="mt-1 text-xs text-slate-500">
                      Use a platform name or JSON, e.g. {"[{\"platform\":\"Vercel\",\"url\":\"https://example.com\"}]"}.
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="w-full rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {uploadingImage ? (
              <span className="inline-flex items-center justify-center gap-2">
                <IosSpinner label="Uploading image" className="size-4 text-slate-950" />
                Uploading image...
              </span>
            ) : saving ? (
              <span className="inline-flex items-center justify-center gap-2">
                <IosSpinner label="Saving item" className="size-4 text-slate-950" />
                Saving...
              </span>
            ) : editingId ? (
              "Save changes"
            ) : (
              "Create item"
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
