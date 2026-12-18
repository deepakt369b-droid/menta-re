import { queryOptions, useQuery } from "@tanstack/react-query";
import { getCurrentAdmin } from "@/lib/auth.functions";

export type Role = "super_admin" | "editor";

export const myRolesQuery = queryOptions({
  queryKey: ["my-roles"],
  queryFn: async (): Promise<Role[]> => {
    const { user } = await getCurrentAdmin();
    return user ? [user.role] : [];
  },
});

export function useMyRoles() {
  return useQuery(myRolesQuery);
}

/** Uploads an image through the authenticated server upload endpoint. */
export async function uploadMedia(
  file: File,
  folder: "posts" | "gallery" | "team",
): Promise<{ key: string; url: string }> {
  const allowed = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"]);
  if (file.type && !allowed.has(file.type.toLowerCase())) {
    throw new Error("Only JPEG, PNG, WebP, and AVIF images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
    credentials: "same-origin",
  });
  const json = (await res.json().catch(() => null)) as
    | { ok: true; key: string; url: string }
    | { ok: false; error?: string }
    | null;

  if (!res.ok || !json || !json.ok) {
    throw new Error((json && "error" in json && json.error) || "Could not upload image.");
  }
  return { key: json.key, url: json.url };
}
