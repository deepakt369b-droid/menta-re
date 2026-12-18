import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  createAdminGalleryItem,
  deleteAdminGalleryItem,
  listAdminGallery,
  updateAdminGalleryItem,
} from "@/lib/admin.functions";
import { uploadMedia } from "@/lib/admin-hooks";

export const Route = createFileRoute("/_authenticated/admin/gallery")({ component: GalleryAdmin });

type GalleryRow = Awaited<ReturnType<typeof listAdminGallery>>[number];

function GalleryAdmin() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<GalleryRow | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: () => listAdminGallery(),
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-gallery"] });
    qc.invalidateQueries({ queryKey: ["gallery"] });
  };
  const del = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteAdminGalleryItem({ data: { id } });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Image removed");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("file") as File | null;
    if (!editing && (!file || !file.size)) {
      toast.error("Choose an image");
      return;
    }
    setBusy(true);
    try {
      let imageUrl = editing?.image_url ?? "";
      let storageKey = editing?.storage_key ?? null;
      if (file && file.size > 0) {
        const uploaded = await uploadMedia(file, "gallery");
        imageUrl = uploaded.url;
        storageKey = uploaded.key;
      }

      const payload = {
        title: String(f.get("title") ?? "").slice(0, 160),
        category: String(f.get("category") ?? "").slice(0, 80),
        caption: String(f.get("caption") ?? "").slice(0, 200),
        format: String(f.get("format") ?? "").slice(0, 80),
        alt: String(f.get("alt") ?? "").slice(0, 200),
        event_date: String(f.get("event_date") ?? "").trim() || null,
        location: String(f.get("location") ?? "").trim() || null,
        image_url: imageUrl,
        storage_key: storageKey,
        sort_order: Number(f.get("sort_order") || 0),
        published: f.get("published") === "on",
      };

      const res = editing
        ? await updateAdminGalleryItem({ data: { ...payload, id: editing.id } })
        : await createAdminGalleryItem({ data: payload });

      if (!res.ok) throw new Error(res.error);
      toast.success(editing ? "Gallery item updated" : "Image added");
      setEditing(null);
      form.reset();
      refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const label = "eyebrow mb-2 block text-muted-foreground";
  return (
    <div>
      <div className="flex items-end justify-between gap-s2">
        <h1 className="display text-4xl">Gallery</h1>
        {editing && (
          <button type="button" className="link-underline text-sm" onClick={() => setEditing(null)}>
            Cancel edit
          </button>
        )}
      </div>

      <form
        key={editing?.id ?? "new"}
        onSubmit={onSubmit}
        className="mt-s4 grid max-w-3xl gap-s2 border-t pt-s3 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className={label} htmlFor="file">
            {editing
              ? "Replace image (optional · JPEG, PNG, WebP, AVIF · max 5 MB)"
              : "Image (JPEG, PNG, WebP, AVIF · max 5 MB)"}
          </label>
          {editing && (
            <img
              src={editing.image_url}
              alt={editing.alt}
              className="mb-2 aspect-[4/3] w-40 rounded-sm object-cover"
            />
          )}
          <input
            id="file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={busy}
            className="text-sm"
          />
        </div>
        <div>
          <label className={label} htmlFor="title">
            Title
          </label>
          <input
            id="title"
            name="title"
            className="field"
            defaultValue={editing?.title ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="category">
            Category
          </label>
          <input
            id="category"
            name="category"
            className="field"
            defaultValue={editing?.category ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="format">
            Format
          </label>
          <input
            id="format"
            name="format"
            className="field"
            placeholder="Boardroom briefing / Workshop"
            defaultValue={editing?.format ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="event_date">
            Event date
          </label>
          <input
            id="event_date"
            name="event_date"
            className="field"
            placeholder="Nov 2026"
            defaultValue={editing?.event_date ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="location">
            Location
          </label>
          <input
            id="location"
            name="location"
            className="field"
            placeholder="Dubai, UAE"
            defaultValue={editing?.location ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="sort_order">
            Order
          </label>
          <input
            id="sort_order"
            name="sort_order"
            type="number"
            defaultValue={editing?.sort_order ?? 0}
            className="field"
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="caption">
            Caption
          </label>
          <input
            id="caption"
            name="caption"
            className="field"
            defaultValue={editing?.caption ?? ""}
            disabled={busy}
          />
        </div>
        <div>
          <label className={label} htmlFor="alt">
            Alt text (accessibility)
          </label>
          <input
            id="alt"
            name="alt"
            className="field"
            defaultValue={editing?.alt ?? ""}
            disabled={busy}
          />
        </div>
        <div className="flex items-center">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="published"
              defaultChecked={editing ? editing.published : true}
              disabled={busy}
            />
            Published
          </label>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Add image"}
          </button>
        </div>
      </form>

      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      <ul className="mt-s5 grid gap-s3 sm:grid-cols-2 lg:grid-cols-4">
        {data?.map((g) => (
          <li key={g.id}>
            <img
              src={g.image_url}
              alt={g.alt}
              className="aspect-[4/3] w-full rounded-sm object-cover"
            />
            <p className="mt-1 truncate text-sm font-medium">{g.title || g.caption || "—"}</p>
            <p className="text-xs text-muted-foreground">
              {g.category || "Uncategorised"} · {g.published ? "Published" : "Draft"}
            </p>
            <div className="mt-1 flex gap-3">
              <button
                type="button"
                className="link-underline text-sm"
                onClick={() => setEditing(g)}
              >
                Edit
              </button>
              <button
                type="button"
                className="link-underline text-sm text-destructive"
                disabled={del.isPending}
                onClick={() => {
                  if (confirm("Remove this image?")) del.mutate(g.id);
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
