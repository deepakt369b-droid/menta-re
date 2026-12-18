import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboardCounts } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Overview });

function Overview() {
  const { data } = useQuery({
    queryKey: ["admin-counts"],
    queryFn: () => getAdminDashboardCounts(),
  });
  const cards = [
    { label: "Blog posts", value: data?.posts, to: "/admin/posts" as const },
    { label: "Gallery images", value: data?.gallery, to: "/admin/gallery" as const },
    { label: "Team members", value: data?.team, to: "/admin/team" as const },
    { label: "Inquiries", value: data?.inquiries, to: "/admin/inquiries" as const },
  ];
  return (
    <div>
      <h1 className="display text-4xl">Overview</h1>
      <dl className="mt-s4 grid gap-s3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="border-t py-s2 transition-colors hover:text-primary"
          >
            <dt className="eyebrow text-muted-foreground">{c.label}</dt>
            <dd className="display mt-s1 text-5xl">{c.value ?? "—"}</dd>
          </Link>
        ))}
      </dl>
    </div>
  );
}
