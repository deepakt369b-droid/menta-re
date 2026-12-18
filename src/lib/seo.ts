export function pageMeta(
  title: string,
  description: string,
  extra: { type?: string; image?: string | null; imageAlt?: string | null } = {},
) {
  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: extra.type ?? "website" },
    { property: "og:locale", content: "en_AE" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (extra.image && extra.image.startsWith("https://")) {
    const alt = extra.imageAlt?.trim() || title;
    meta.push(
      { property: "og:image", content: extra.image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: alt },
      { name: "twitter:image", content: extra.image },
      { name: "twitter:image:alt", content: alt },
    );
  }
  return meta;
}

/**
 * Escapes `<`, `>`, `&`, and Unicode line separators so embedded JSON-LD cannot
 * break out of `<script type="application/ld+json">` into HTML/script execution.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
