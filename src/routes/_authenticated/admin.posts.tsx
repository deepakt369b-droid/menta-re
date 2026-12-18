import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { deleteAdminPost, listAdminPosts, saveAdminPost } from "@/lib/admin.functions";
import { uploadMedia } from "@/lib/admin-hooks";
import { slugify } from "@/lib/validation";

type Post = Awaited<ReturnType<typeof listAdminPosts>>[number];

export const Route = createFileRoute("/_authenticated/admin/posts")({ component: PostsAdmin });

const postSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(80),
  excerpt: z.string().trim().max(400),
  body: z.string().max(50000),
  category: z.string().trim().max(80).default("AML/CFT"),
  author: z.string().trim().max(120).optional().default(""),
  cover_alt: z.string().trim().max(200).optional().default(""),
  cover_ratio: z.enum(["4/5", "1/1", "3/2"]).default("4/5"),
  reading_time: z.string().trim().optional().default(""),
  seo_title: z.string().trim().max(70),
  seo_description: z.string().trim().max(170),
  status: z.enum(["draft", "published"]),
});

function PostsAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Post | "new" | null>(null);
  const {
    data: posts,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: () => listAdminPosts(),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteAdminPost({ data: { id } });
      if (!res.ok) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Post deleted");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (editing)
    return <PostEditor post={editing === "new" ? null : editing} onDone={() => setEditing(null)} />;

  return (
    <div>
      <div className="flex items-end justify-between gap-s2">
        <h1 className="display text-4xl">Blogs</h1>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          New post
        </button>
      </div>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      {error && <p className="mt-s4 text-destructive">Could not load posts.</p>}
      {posts && posts.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">No posts yet.</p>
      )}
      <ul className="mt-s4">
        {posts?.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-2 border-t py-s2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-lg">{p.title}</p>
              <p className="text-sm text-muted-foreground">
                /{p.slug} ·{" "}
                <span className={p.status === "published" ? "text-primary" : ""}>{p.status}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-outline min-h-10" onClick={() => setEditing(p)}>
                Edit
              </button>
              <button
                className="btn btn-outline min-h-10"
                disabled={del.isPending}
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) del.mutate(p.id);
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PostEditor({ post, onDone }: { post: Post | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [cover, setCover] = useState<string | null>(post?.cover_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMedia(file, "posts");
      setCover(uploaded.url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = postSchema.safeParse({ ...f, title, slug });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSaving(true);
    const v = parsed.data;
    try {
      const res = await saveAdminPost({
        data: {
          ...(post?.id ? { id: post.id } : {}),
          title: v.title,
          slug: v.slug,
          excerpt: v.excerpt,
          body: v.body,
          category: v.category,
          author: v.author || null,
          cover_url: cover,
          cover_alt: v.cover_alt || null,
          cover_ratio: v.cover_ratio,
          reading_time: v.reading_time ? Number(v.reading_time) : null,
          seo_title: v.seo_title || null,
          seo_description: v.seo_description || null,
          status: v.status,
        },
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Post saved");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
      onDone();
    } catch {
      toast.error("Could not save post.");
    } finally {
      setSaving(false);
    }
  }

  const err = (k: string) =>
    errors[k] && <p className="mt-1 text-sm text-destructive">{errors[k]}</p>;
  const label = "eyebrow mb-2 block text-muted-foreground";

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-s3" noValidate>
      <div className="flex items-end justify-between">
        <h1 className="display text-4xl">{post ? "Edit post" : "New post"}</h1>
        <button type="button" className="link-underline text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>
      <div>
        <label className={label} htmlFor="title">
          Title
        </label>
        <input
          id="title"
          className="field"
          value={title}
          aria-invalid={!!errors["title"]}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!post) setSlug(slugify(e.target.value));
          }}
        />
        {err("title")}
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
      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="category">
            Category
          </label>
          <input
            id="category"
            name="category"
            className="field"
            defaultValue={post?.category ?? "AML/CFT"}
          />
        </div>
        <div>
          <label className={label} htmlFor="author">
            Author
          </label>
          <input
            id="author"
            name="author"
            className="field"
            defaultValue={post?.author ?? ""}
          />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="excerpt">
          Excerpt
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          className="field"
          defaultValue={post?.excerpt ?? ""}
        />
        {err("excerpt")}
      </div>
      <div>
        <p className={label}>Cover image (JPEG, PNG, WebP, AVIF · max 5 MB)</p>
        {cover && (
          <img
            src={cover}
            alt=""
            className="mb-2 aspect-[16/9] w-full max-w-md rounded-sm object-cover"
          />
        )}
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={(e) => onUpload(e.target.files?.[0])}
            className="text-sm"
            aria-label="Upload cover image"
          />
          {cover && (
            <button
              type="button"
              className="btn btn-outline min-h-10"
              onClick={() => setCover(null)}
            >
              Remove
            </button>
          )}
        </div>
        {uploading && <p className="mt-1 text-sm text-muted-foreground">Uploading…</p>}
      </div>
      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="cover_alt">
            Cover alt text
          </label>
          <input
            id="cover_alt"
            name="cover_alt"
            className="field"
            defaultValue={post?.cover_alt ?? ""}
          />
        </div>
        <div>
          <label className={label} htmlFor="cover_ratio">
            Cover ratio
          </label>
          <select
            id="cover_ratio"
            name="cover_ratio"
            className="field"
            defaultValue={post?.cover_ratio ?? "4/5"}
          >
            <option value="4/5">4/5</option>
            <option value="1/1">1/1</option>
            <option value="3/2">3/2</option>
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="body">
          Body
        </label>
        <p className="mb-2 text-xs text-muted-foreground">
          Separate paragraphs with a blank line. Use "## " for headings and "- " for list items.
        </p>
        <textarea
          id="body"
          name="body"
          rows={16}
          className="field font-mono text-sm"
          defaultValue={post?.body ?? ""}
        />
        {err("body")}
        <div>
          <label className={label} htmlFor="reading_time">
            Reading time (min, optional)
          </label>
          <input
            id="reading_time"
            name="reading_time"
            type="number"
            min={1}
            max={120}
            className="field"
            defaultValue={post?.reading_time ?? ""}
          />
        </div>
      </div>
      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="seo_title">
            SEO title (≤70)
          </label>
          <input
            id="seo_title"
            name="seo_title"
            className="field"
            defaultValue={post?.seo_title ?? ""}
          />
          {err("seo_title")}
        </div>
        <div>
          <label className={label} htmlFor="seo_description">
            SEO description (≤170)
          </label>
          <input
            id="seo_description"
            name="seo_description"
            className="field"
            defaultValue={post?.seo_description ?? ""}
          />
          {err("seo_description")}
        </div>
      </div>
      <div>
        <label className={label} htmlFor="status">
          Status
        </label>
        <select id="status" name="status" className="field" defaultValue={post?.status ?? "draft"}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>
      <button
        type="submit"
        className="btn btn-primary"
        disabled={saving || uploading}
        aria-busy={saving}
      >
        {saving ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
