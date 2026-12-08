import {
  createFileRoute,
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import {
  BookOpen,
  Gift,
  House,
  MapPin,
  QrCode,
  ScanSearch,
  Trophy,
  UserRound,
} from "lucide-react";
import { useEffect } from "react";
import { StudentBackdrop } from "@/components/StudentBackdrop";
import { WorkspaceNavigation } from "@/components/WorkspaceNavigation";
import { useFlystic, useTranslation } from "@/lib/flystic-store";

export const Route = createFileRoute("/app")({ component: StudentLayout });

function StudentLayout() {
  const { state, isReady } = useFlystic();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isPublicMap = useLocation({
    select: (location) => location.pathname === "/app/map",
  });
  const isStudent = state.user?.role === "student";

  useEffect(() => {
    if (!isReady || isPublicMap) return;
    if (!state.user) void navigate({ to: "/auth" });
    else if (state.user.role !== "student") void navigate({ to: "/admin" });
  }, [isReady, isPublicMap, state.user, navigate]);

  if (!isPublicMap && (!isReady || !isStudent)) return null;

  const links = [
    { to: "/app", label: t("routeHome"), icon: House },
    { to: "/app/map", label: t("routeMap"), icon: MapPin },
    { to: "/app/scan", label: t("routeScan"), icon: QrCode },
    { to: "/app/identify", label: t("identifyTitle"), icon: ScanSearch },
    { to: "/app/guide", label: t("studentGuideSorting"), icon: BookOpen },
    { to: "/app/rewards", label: t("routeRewards"), icon: Gift },
    { to: "/app/leaderboard", label: t("studentLeaderboard"), icon: Trophy },
    { to: "/app/profile", label: t("routeProfile"), icon: UserRound },
  ] as const;

  return (
    <div className="relative min-h-screen bg-surface">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <StudentBackdrop />
      </div>
      <div className="relative lg:flex">
        {isStudent && (
          <aside className="border-b border-border bg-card px-4 py-4 lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5 xl:w-64">
            <div className="lg:sticky lg:top-16">
              <Link
                to="/app"
                className="mb-4 inline-flex items-center gap-2 px-2 font-bold"
              >
                <img
                  src="/icons/flystic-icon.svg"
                  alt=""
                  width={32}
                  height={32}
                />
                FLYSTIC
              </Link>
              <WorkspaceNavigation links={links} />
            </div>
          </aside>
        )}
        <main className="min-w-0 flex-1 pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
