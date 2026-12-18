import { describe, expect, it } from "vitest";
import { pageMeta, serializeJsonLd } from "./seo";

describe("pageMeta", () => {
  it("returns title, description, and Open Graph tags", () => {
    const meta = pageMeta("Contact Méntämark", "Speak with a senior advisor.");

    const titles = meta.filter((m) => "title" in m);
    expect(titles).toHaveLength(1);
    expect(titles[0]?.["title"]).toBe("Contact Méntämark");

    const descriptions = meta.filter((m) => m["name"] === "description");
    expect(descriptions).toHaveLength(1);
    expect(descriptions[0]?.["content"]).toBe("Speak with a senior advisor.");

    const ogTitle = meta.filter((m) => m["property"] === "og:title");
    expect(ogTitle).toHaveLength(1);
    expect(ogTitle[0]?.["content"]).toBe("Contact Méntämark");

    const ogType = meta.filter((m) => m["property"] === "og:type");
    expect(ogType).toHaveLength(1);
    expect(ogType[0]?.["content"]).toBe("website");

    const ogLocale = meta.filter((m) => m["property"] === "og:locale");
    expect(ogLocale).toHaveLength(1);
    expect(ogLocale[0]?.["content"]).toBe("en_AE");

    const twitterCard = meta.filter((m) => m["name"] === "twitter:card");
    expect(twitterCard).toHaveLength(1);
    expect(twitterCard[0]?.["content"]).toBe("summary_large_image");
  });

  it("includes og:image, dimensions, alt, and twitter:image when a https image is provided", () => {
    const meta = pageMeta("Title", "Desc", {
      image: "https://example.com/og.png",
      imageAlt: "Custom Share Card",
    });

    const ogImage = meta.filter((m) => m["property"] === "og:image");
    expect(ogImage).toHaveLength(1);
    expect(ogImage[0]?.["content"]).toBe("https://example.com/og.png");
    expect(meta).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(meta).toContainEqual({ property: "og:image:height", content: "630" });
    expect(meta).toContainEqual({ property: "og:image:alt", content: "Custom Share Card" });

    const twitterImage = meta.filter((m) => m["name"] === "twitter:image");
    expect(twitterImage).toHaveLength(1);
    expect(twitterImage[0]?.["content"]).toBe("https://example.com/og.png");
  });

  it("omits images when no image or non-https image is provided", () => {
    const without = pageMeta("Title", "Desc");
    expect(without.filter((m) => m["property"] === "og:image")).toHaveLength(0);
    expect(without.filter((m) => m["name"] === "twitter:image")).toHaveLength(0);

    const withHttp = pageMeta("Title", "Desc", { image: "http://example.com/og.png" });
    expect(withHttp.filter((m) => m["property"] === "og:image")).toHaveLength(0);
  });
});

describe("serializeJsonLd", () => {
  it("escapes </script> breakout payloads and Unicode line separators", () => {
    const payload = {
      headline: "</script><script>alert('xss')&</script>\u2028\u2029",
    };
    const serialized = serializeJsonLd(payload);
    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("&");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(JSON.parse(serialized)).toEqual(payload);
  });
});
