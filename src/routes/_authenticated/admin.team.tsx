import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import {
  deleteAdminTeamMember,
  listAdminTeam,
  reorderAdminTeam,
  saveAdminTeamMember,
  seedCanonicalTeam,
} from "@/lib/admin.functions";
import { uploadMedia } from "@/lib/admin-hooks";
import { slugify } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/admin/team")({ component: TeamAdmin });

type TeamMember = Awaited<ReturnType<typeof listAdminTeam>>[number];

const teamSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(80),
  role: z.string().trim().min(1, "Role is required").max(120),
  bio: z.string().max(5000),
  tier: z.enum(["leadership", "associate"]),
  portrait_alt: z.string().trim().max(200).optional().default(""),
  sort_order: z.coerce.number().default(0),
  published: z.boolean().default(false),
});

function TeamAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-team"],
    queryFn: () => listAdminTeam(),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-team"] });
    qc.invalidateQueries({ queryKey: ["team"] });
  };

  const del = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteAdminTeamMember({ data: { id } });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Team member removed");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const seed = useMutation({
    mutationFn: async () => {
      const res = await seedCanonicalTeam();
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Canonical 7 team members loaded into CMS");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const move = useMutation({
    mutationFn: async ({ index, delta }: { index: number; delta: -1 | 1 }) => {
      if (!data) return;
      const target = index + delta;
      if (target < 0 || target >= data.length) return;
      const next = [...data];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item!);
      const res = await reorderAdminTeam({
        data: { items: next.map((m, i) => ({ id: m.id, sort_order: i })) },
      });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => refresh(),
    onError: (e: Error) => toast.error(e.message),
  });

  if (editing)
    return (
      <TeamEditor member={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
    );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-s2">
        <h1 className="display text-4xl">Team</h1>
        <div className="flex gap-2">
          {!isLoading && data && data.length === 0 && (
            <button
              type="button"
              className="btn btn-outline"
              disabled={seed.isPending}
              onClick={() => seed.mutate()}
            >
              {seed.isPending ? "Loading…" : "Load canonical 7 members"}
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setEditing("new")}>
            New member
          </button>
        </div>
      </div>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading...</p>}
      {!isLoading && data && data.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">
          No CMS overrides yet. Public pages fall back to the 7 canonical team profiles until you
          load or add members here.
        </p>
      )}
      <ul className="mt-s4 divide-y">
        {data?.map((m, idx) => (
          <li
            key={m.id}
            className="flex flex-col gap-2 border-t py-s2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              {m.photo_url ? (
                <img
                  src={m.photo_url}
                  alt={m.portrait_alt || m.name}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <div className="size-10 rounded-full bg-muted" />
              )}
              <div>
                <p className="text-lg">{m.name}</p>
                <p className="text-sm text-muted-foreground">
                  {m.role} · {m.tier} · /{m.slug} · {m.published ? "Published" : "Draft"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline min-h-10 px-3"
                disabled={idx === 0 || move.isPending}
                onClick={() => move.mutate({ index: idx, delta: -1 })}
                aria-label={`Move ${m.name} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn btn-outline min-h-10 px-3"
                disabled={idx === data.length - 1 || move.isPending}
                onClick={() => move.mutate({ index: idx, delta: 1 })}
                aria-label={`Move ${m.name} down`}
              >
                ↓
              </button>
              <button className="btn btn-outline min-h-10" onClick={() => setEditing(m)}>
                Edit
              </button>
              <button
                className="btn btn-outline min-h-10 text-destructive"
                disabled={del.isPending}
                onClick={() => {
                  if (confirm("Remove team member?")) del.mutate(m.id);
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamEditor({ member, onDone }: { member: TeamMember | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(member?.name ?? "");
  const [slug, setSlug] = useState(member?.slug ?? "");
  const [role, setRole] = useState(member?.role ?? "");
  const [bio, setBio] = useState(member?.bio ?? "");
  const [tier, setTier] = useState<"leadership" | "associate">(member?.tier ?? "leadership");
  const [credentialsText, setCredentialsText] = useState(
    (member?.credentials ?? []).join(", "),
  );
  const [focusAreasText, setFocusAreasText] = useState((member?.focus_areas ?? []).join(", "));
  const [photoUrl, setPhotoUrl] = useState<string | null>(member?.photo_url ?? null);
  const [photoKey, setPhotoKey] = useState<string | null>(member?.photo_key ?? null);
  const [portraitAlt, setPortraitAlt] = useState(member?.portrait_alt ?? "");
  const [sortOrder, setSortOrder] = useState(member?.sort_order ?? 0);
  const [published, setPublished] = useState(member?.published ?? true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const label = "eyebrow mb-2 block text-muted-foreground";

  async function onPhotoUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadMedia(file, "team");
      setPhotoUrl(result.url);
      setPhotoKey(result.key);
      toast.success("Photo uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = teamSchema.safeParse({
      name,
      slug,
      role,
      bio,
      tier,
      portrait_alt: portraitAlt,
      sort_order: sortOrder,
      published,
    });
    if (!v.success) {
      const errs: Record<string, string> = {};
      v.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSaving(true);

    try {
      const res = await saveAdminTeamMember({
        data: {
          ...(member?.id ? { id: member.id } : {}),
          slug: v.data.slug,
          name: v.data.name,
          role: v.data.role,
          bio: v.data.bio,
          tier: v.data.tier,
          credentials: credentialsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          focus_areas: focusAreasText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          photo_url: photoUrl,
          photo_key: photoKey,
          portrait_alt: v.data.portrait_alt || v.data.name,
          sort_order: v.data.sort_order,
          published: v.data.published,
        },
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Team member saved");
      qc.invalidateQueries({ queryKey: ["admin-team"] });
      qc.invalidateQueries({ queryKey: ["team"] });
      onDone();
    } catch {
      toast.error("Could not save team member.");
    } finally {
      setSaving(false);
    }
  }

  const err = (k: string) =>
    errors[k] && <p className="mt-1 text-sm text-destructive">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-s3" noValidate>
      <div className="flex items-end justify-between">
        <h1 className="display text-4xl">{member ? "Edit team member" : "New team member"}</h1>
        <button type="button" className="link-underline text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>

      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="name">
            Name
          </label>
          <input
            id="name"
            className="field"
            value={name}
            aria-invalid={!!errors["name"]}
            onChange={(e) => {
              setName(e.target.value);
              if (!member) setSlug(slugify(e.target.value));
            }}
          />
          {err("name")}
        </div>
        <div>
          <label className={label} htmlFor="slug">
            Slug
          </label>
          <input
            id="slug"
            className="field"
            value={slug}
            aria-invalid={!!errors["slug"]}
            onChange={(e) => setSlug(e.target.value)}
          />
          {err("slug")}
        </div>
      </div>

      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="role">
            Title / Role
          </label>
          <input
            id="role"
            className="field"
            value={role}
            aria-invalid={!!errors["role"]}
            onChange={(e) => setRole(e.target.value)}
          />
          {err("role")}
        </div>
        <div>
          <label className={label} htmlFor="tier">
            Tier
          </label>
          <select
            id="tier"
            className="field"
            value={tier}
            onChange={(e) => setTier(e.target.value as "leadership" | "associate")}
          >
            <option value="leadership">Leadership</option>
            <option value="associate">Associate</option>
          </select>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="credentials">
          Credentials (comma-separated)
        </label>
        <input
          id="credentials"
          className="field"
          value={credentialsText}
          onChange={(e) => setCredentialsText(e.target.value)}
        />
      </div>

      <div>
        <label className={label} htmlFor="focus_areas">
          Focus areas (comma-separated)
        </label>
        <input
          id="focus_areas"
          className="field"
          value={focusAreasText}
          onChange={(e) => setFocusAreasText(e.target.value)}
        />
      </div>

      <div>
        <label className={label} htmlFor="bio">
          Bio
        </label>
        <textarea
          id="bio"
          className="field"
          rows={6}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
        {err("bio")}
      </div>

      <div>
        <p className={label}>Portrait (JPEG, PNG, WebP, AVIF · max 5 MB)</p>
        {photoUrl && (
          <img
            src={photoUrl}
            alt={portraitAlt || name}
            className="mb-2 aspect-square w-32 rounded-full object-cover"
          />
        )}
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading || saving}
            onChange={(e) => onPhotoUpload(e.target.files?.[0])}
            className="text-sm"
          />
          {photoUrl && (
            <button
              type="button"
              className="btn btn-outline min-h-10"
              onClick={() => {
                setPhotoUrl(null);
                setPhotoKey(null);
              }}
              disabled={saving}
            >
              Remove
            </button>
          )}
        </div>
        {uploading && <p className="mt-1 text-sm text-muted-foreground">Uploading...</p>}
      </div>

      <div>
        <label className={label} htmlFor="portrait_alt">
          Portrait alt text
        </label>
        <input
          id="portrait_alt"
          className="field"
          value={portraitAlt}
          placeholder={name}
          onChange={(e) => setPortraitAlt(e.target.value)}
        />
      </div>

      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="sort_order">
            Sort order
          </label>
          <input
            id="sort_order"
            type="number"
            className="field"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Published
          </label>
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={saving || uploading}
        aria-busy={saving}
      >
        {saving ? "Saving..." : "Save team member"}
      </button>
    </form>
  );
}
