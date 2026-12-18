import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { logoutAdmin } from "@/lib/auth.functions";
import { useMyRoles } from "@/lib/admin-hooks";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [{ title: "Méntämark CMS" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const links = [
  { to: "/admin", label: "Overview", exact: true },
  { to: "/admin/posts", label: "Blogs" },
  { to: "/admin/gallery", label: "Gallery" },
  { to: "/admin/team", label: "Team" },
  { to: "/admin/inquiries", label: "Inquiries" },
  { to: "/admin/settings", label: "Settings & Providers" },
] as const;

function AdminLayout() {
  const { data: roles, isLoading } = useMyRoles();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await logoutAdmin();
    navigate({ to: "/auth", replace: true });
  }

  if (isLoading) return <div className="p-s5 text-muted-foreground">Loading…</div>;
  if (!roles?.length)
    return (
      <div className="min-h-dvh-safe flex items-center justify-center p-s4">
        <div className="max-w-md">
          <h1 className="display text-4xl">No access yet</h1>
          <p className="mt-s2 text-muted-foreground">
            Your account ({user.email}) has no CMS role. Ask a super admin to grant you access.
          </p>
          <button onClick={signOut} className="btn btn-outline mt-s3">
            Sign out
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-sidebar text-sidebar-foreground lg:min-h-screen">
        <div className="flex items-center justify-between p-s3 lg:block">
          <Link to="/" className="text-lg font-medium">
            Méntämark
          </Link>
          <p className="eyebrow text-sidebar-primary lg:mt-1">
            CMS · {roles.includes("super_admin") ? "Super admin" : "Editor"}
          </p>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-s2 pb-s2 lg:flex-col lg:px-s2"
        >
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              {...("exact" in l && l.exact ? { activeOptions: { exact: true } } : {})}
              className="whitespace-nowrap rounded-sm px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden p-s3 text-xs text-sidebar-foreground/70 lg:block">
          <p className="truncate">{user.email}</p>
          <button onClick={signOut} className="link-underline mt-2">
            Sign out
          </button>
        </div>
      </aside>
      <main className="p-s3 lg:p-s5">
        <Outlet />
        <button onClick={signOut} className="btn btn-outline mt-s5 lg:hidden">
          Sign out
        </button>
      </main>
    </div>
  );
}
