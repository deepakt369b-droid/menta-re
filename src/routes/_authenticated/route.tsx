import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getCurrentAdmin } from "@/lib/auth.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { user } = await getCurrentAdmin();
    if (!user) throw redirect({ to: "/auth" });
    return { user };
  },
  component: () => <Outlet />,
});
