// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  galleryItems,
  posts,
  setTestDb,
  siteSettings,
  teamMembers,
  type AppDatabase,
} from "./db";
import { INITIAL_SQLITE_STATEMENTS } from "./db/migrate-sql";
import { createSqliteProxyDb } from "./db/sqlite-proxy-adapter";
import * as cacheModule from "./cache";

const testState = vi.hoisted(() => ({
  db: null as AppDatabase | null,
}));

vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({
    server: (fn: unknown) => fn,
  }),
  createServerFn: () => {
    let validator: ((input: unknown) => unknown) | undefined;
    const chain = {
      middleware: () => chain,
      inputValidator: (fn: (input: unknown) => unknown) => {
        validator = fn;
        return chain;
      },
      handler: (fn: (ctx: { data: unknown; context: unknown }) => Promise<unknown>) => {
        return async (opts?: { data?: unknown }) => {
          const parsed = validator ? validator(opts?.data) : opts?.data;
          return fn({
            data: parsed,
            context: {
              db: testState.db,
              adminUser: { id: "admin-1", email: "admin@mentamark.com", role: "super_admin" },
            },
          });
        };
      },
    };
    return chain;
  },
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: vi.fn(),
  setResponseStatus: vi.fn(),
}));

import {
  createAdminGalleryItem,
  deleteAdminGalleryItem,
  deleteAdminPost,
  deleteAdminTeamMember,
  saveAdminPost,
  saveAdminTeamMember,
  seedCanonicalTeam,
  updateAdminGalleryItem,
  updateSiteSettings,
} from "./admin.functions";

function makeInMemoryDb(): AppDatabase {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const stmt of INITIAL_SQLITE_STATEMENTS) {
    sqlite.exec(stmt);
  }
  return createSqliteProxyDb(sqlite);
}

describe("admin CMS mutations cache invalidation", () => {
  beforeEach(() => {
    testState.db = makeInMemoryDb();
    setTestDb(testState.db);
  });

  afterEach(() => {
    setTestDb(null);
    testState.db = null;
    vi.restoreAllMocks();
  });

  it("invalidates public:team on team save, canonical seed, and delete", async () => {
    const spy = vi.spyOn(cacheModule, "invalidateCache");

    await seedCanonicalTeam();
    expect(spy).toHaveBeenCalledWith("public:team");

    spy.mockClear();
    const res = await saveAdminTeamMember({
      data: {
        name: "Nadia Al Hashimi",
        slug: "nadia-al-hashimi",
        role: "Senior Sanctions Advisor",
        credentials: ["CAMS", "LLB"],
        bio: "Advises UAE banks and DNFBPs on sanctions governance.",
        focus_areas: ["Targeted Financial Sanctions"],
        tier: "associate",
        published: true,
        sort_order: 9,
      },
    });
    expect(res.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith("public:team");

    const row = await testState.db!.select({ id: teamMembers.id })
      .from(teamMembers)
      .where(eq(teamMembers.slug, "nadia-al-hashimi"))
      .get();
    expect(row).toBeDefined();

    spy.mockClear();
    await deleteAdminTeamMember({ data: { id: row!.id } });
    expect(spy).toHaveBeenCalledWith("public:team");
  });

  it("invalidates public:published_posts on post save and delete", async () => {
    const spy = vi.spyOn(cacheModule, "invalidateCache");

    const res = await saveAdminPost({
      data: {
        title: "CBUAE Thematic Review Notes",
        slug: "cbuae-thematic-review-notes",
        excerpt: "Key governance observations for licensed firms.",
        body: "Detailed guidance body.",
        category: "Regulatory Brief",
        author: "Editorial Team",
        reading_time: 6,
        status: "published",
      },
    });
    expect(res.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith("public:published_posts");

    const row = await testState.db!.select({ id: posts.id })
      .from(posts)
      .where(eq(posts.slug, "cbuae-thematic-review-notes"))
      .get();
    expect(row).toBeDefined();

    spy.mockClear();
    await deleteAdminPost({ data: { id: row!.id } });
    expect(spy).toHaveBeenCalledWith("public:published_posts");
  });

  it("invalidates public:gallery on gallery create, update, and delete", async () => {
    const spy = vi.spyOn(cacheModule, "invalidateCache");

    const res = await createAdminGalleryItem({
      data: {
        title: "Board MLRO Briefing",
        category: "Board Briefings",
        caption: "Executive session in Dubai.",
        image_url: "/api/media/local/briefing.webp",
        published: true,
      },
    });
    expect(res.ok).toBe(true);
    expect(spy).toHaveBeenCalledWith("public:gallery");

    const row = await testState.db!.select({ id: galleryItems.id })
      .from(galleryItems)
      .where(eq(galleryItems.title, "Board MLRO Briefing"))
      .get();
    expect(row).toBeDefined();

    spy.mockClear();
    await updateAdminGalleryItem({
      data: {
        id: row!.id,
        title: "Updated Board MLRO Briefing",
        image_url: "/api/media/local/briefing.webp",
        published: true,
      },
    });
    expect(spy).toHaveBeenCalledWith("public:gallery");

    spy.mockClear();
    await deleteAdminGalleryItem({ data: { id: row!.id } });
    expect(spy).toHaveBeenCalledWith("public:gallery");
  });

  it("invalidates public:site_settings when social links or settings are updated", async () => {
    const spy = vi.spyOn(cacheModule, "invalidateCache");

    await updateSiteSettings({
      data: {
        site_title: "Méntämark Global Consulting",
        site_description: "UAE AML/CFT advisory",
        contact_recipient_email: "info@mentamark.com",
        social_linkedin: "https://www.linkedin.com/company/mentamark",
        social_x: "https://x.com/mentamark",
        social_instagram: "",
      },
    });
    expect(spy).toHaveBeenCalledWith("public:site_settings");
  });
});
