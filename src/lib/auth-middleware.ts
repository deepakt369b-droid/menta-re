import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { getSessionUser, type SessionUser } from "./auth";
import { getDb, type AppDatabase } from "./db";

export type AdminAuthContext = {
  db: AppDatabase;
  user: SessionUser;
};

/** Rejects unauthenticated requests before any admin server function executes. */
export const requireAdminAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const req = getRequest();
    const db = await getDb();
    const user = await getSessionUser(db, req);
    if (!user) {
      setResponseStatus(401);
      throw new Error("Authentication required.");
    }
    return next({ context: { db, user } satisfies AdminAuthContext });
  },
);

/** Restricts sensitive operations (e.g. settings, user/provider secrets) to super_admin. */
export const requireSuperAdmin = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const req = getRequest();
    const db = await getDb();
    const user = await getSessionUser(db, req);
    if (!user) {
      setResponseStatus(401);
      throw new Error("Authentication required.");
    }
    if (user.role !== "super_admin") {
      setResponseStatus(403);
      throw new Error("Super admin access required.");
    }
    return next({ context: { db, user } satisfies AdminAuthContext });
  },
);
