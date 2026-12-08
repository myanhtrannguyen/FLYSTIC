import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

type WorkspaceLink = {
  to:
    | "/app"
    | "/app/map"
    | "/app/scan"
    | "/app/identify"
    | "/app/guide"
    | "/app/rewards"
    | "/app/leaderboard"
    | "/app/profile"
    | "/app/city"
    | "/app/campaign"
    | "/app/arena"
    | "/admin"
    | "/admin/new"
    | "/admin/transactions"
    | "/admin/reports";
  label: string;
  icon: LucideIcon;
};

export function WorkspaceNavigation({
  links,
}: {
  links: readonly WorkspaceLink[];
}) {
  return (
    <nav className="flex flex-wrap gap-1 lg:flex-col">
      {links.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true }}
          activeProps={{ className: "bg-primary/15 text-primary" }}
          inactiveProps={{
            className:
              "text-muted-foreground hover:bg-secondary hover:text-foreground",
          }}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition lg:px-4 lg:py-3"
        >
          <Icon size={17} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
