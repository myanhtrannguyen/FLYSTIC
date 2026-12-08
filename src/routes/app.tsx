import {
  createFileRoute,
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import {
  BookOpen,
  Menu,
  Gift,
  House,
  MapPin,
  Leaf,
  Megaphone,
  Swords,
  QrCode,
  ScanSearch,
  Trophy,
  UserRound,
} from "lucide-react";
import { useEffect } from "react";
import { StudentBackdrop } from "@/components/StudentBackdrop";
import { WorkspaceNavigation } from "@/components/WorkspaceNavigation";
import { useFlystic, useTranslation } from "@/lib/flystic-store";
import { GameProvider } from "@/lib/game/GameProvider";

export const Route = createFileRoute("/app")({ component: StudentLayout });

function StudentLayout() {
  const { state, isReady } = useFlystic();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isPublicMap = pathname === "/app/map";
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
    { to: "/app/city", label: t("gameCity"), icon: Leaf },
    { to: "/app/campaign", label: t("campaignNavBtn"), icon: Megaphone },
    { to: "/app/arena", label: t("gameArena"), icon: Swords },
    { to: "/app/leaderboard", label: t("studentLeaderboard"), icon: Trophy },
    { to: "/app/profile", label: t("routeProfile"), icon: UserRound },
  ] as const;
  const activeLabel =
    links.find((link) => link.to === pathname)?.label ?? t("routeHome");

  return (
    <div className="relative min-h-screen bg-surface">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <StudentBackdrop />
      </div>
      <div className="relative lg:flex">
        {isStudent && (
          <aside className="border-b border-border bg-card px-4 py-4 lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5 xl:w-64">
            <div className="flex items-center justify-between gap-3 lg:sticky lg:top-16 lg:block">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-2 font-bold lg:mb-4"
              >
                <img
                  src="/icons/flystic-icon.svg"
                  alt=""
                  width={32}
                  height={32}
                />
                FLYSTIC
              </Link>
              <details key={pathname} className="group relative lg:hidden">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:bg-secondary">
                  <Menu size={16} aria-hidden="true" />
                  {activeLabel}
                </summary>
                <div className="absolute right-0 top-full z-20 mt-2 w-[min(19rem,85vw)] rounded-xl border border-border bg-card p-2 shadow-lg">
                  <WorkspaceNavigation links={links} />
                </div>
              </details>
              <div className="hidden lg:block">
                <WorkspaceNavigation links={links} />
              </div>
            </div>
          </aside>
        )}
        <main className="min-w-0 flex-1 pb-8">
          {isStudent && state.user ? (
            <GameProvider
              key={state.user.id}
              userId={state.user.id}
              points={state.points}
            >
              <Outlet />
            </GameProvider>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
