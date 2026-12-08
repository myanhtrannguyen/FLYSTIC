import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
} from "@tanstack/react-router";
import {
  ChartColumn,
  ClipboardList,
  LayoutDashboard,
  Plus,
} from "lucide-react";
import { useEffect } from "react";
import { WorkspaceNavigation } from "@/components/WorkspaceNavigation";
import {
  getLocalizedCollectionPoint,
  useFlystic,
  useTranslation,
} from "@/lib/flystic-store";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

function AdminLayout() {
  const { state, signOut, isReady } = useFlystic();
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isReady) return;
    if (!state.user) void navigate({ to: "/auth" });
    else if (state.user.role !== "admin") void navigate({ to: "/app" });
  }, [isReady, state.user, navigate]);

  if (!isReady || !state.user || state.user.role !== "admin") return null;

  const links = [
    { to: "/admin", label: t("routeDashboard"), icon: LayoutDashboard },
    { to: "/admin/new", label: t("routeNewTransaction"), icon: Plus },
    {
      to: "/admin/transactions",
      label: t("routeTransactions"),
      icon: ClipboardList,
    },
    { to: "/admin/reports", label: t("routeReports"), icon: ChartColumn },
  ] as const;
  const station = state.user.collectionPoint
    ? getLocalizedCollectionPoint(state.user.collectionPoint, t).name
    : null;

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="border-b border-border bg-card px-4 py-4 lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5 xl:w-64">
        <div className="lg:sticky lg:top-16">
          <div className="mb-4 flex items-center justify-between gap-3 lg:flex-wrap">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 font-bold"
            >
              <img
                src="/icons/flystic-icon.svg"
                alt=""
                width={32}
                height={32}
              />
              <span>
                <span className="block">FLYSTIC</span>
                <span className="block text-xs font-medium text-muted-foreground">
                  {t("adminConsoleTitle")}
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                void navigate({ to: "/" });
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-coral hover:bg-coral/10"
            >
              {t("adminSignOut")}
            </button>
          </div>
          <WorkspaceNavigation links={links} />
          <div className="mt-5 hidden rounded-xl bg-secondary p-3 lg:block">
            <p className="text-sm font-semibold">{state.user.name}</p>
            {station && (
              <p className="mt-1 text-xs text-muted-foreground">{station}</p>
            )}
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 pb-8">
        <Outlet />
      </main>
    </div>
  );
}
