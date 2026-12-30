import {
  LayoutDashboard,
  BusFront,
  TriangleAlert,
  Waypoints,
  Construction,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  MapPin,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { areaName } from "@/data/fleet";
import { useApp } from "@/state/appStore";

const nav = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/" as const },
  { label: "Live Fleet", icon: BusFront, to: "/fleet" as const },
  { label: "Events", icon: TriangleAlert, to: "/events" as const },
  { label: "Traffic", icon: Waypoints, to: "/traffic" as const },
  { label: "Infrastructure", icon: Construction, to: "/infrastructure" as const },
  { label: "Analytics", icon: ChartNoAxesCombined, to: "/analytics" as const },
];

export function Sidebar() {
  const { unreadCount } = useApp();
  const navigate = useNavigate();

  return (
    <aside className="ops-sidebar flex w-64 shrink-0 flex-col bg-command text-command-foreground">
      <Link to="/" className="ops-brand flex items-center gap-3 border-b border-command-border px-5 py-5">
        <span className="ops-brand-mark grid size-9 place-items-center rounded-lg bg-command-accent text-lg">
          🚍
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold tracking-wide">Urban Bus</p>
          <p className="font-display text-sm font-semibold tracking-wide">Intelligence</p>
        </div>
      </Link>

      <nav className="ops-nav flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-command-muted">
          Operations
        </p>
        {nav.map(({ label, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            activeOptions={{ exact: to === "/" }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-command-muted transition-colors hover:bg-command-hover hover:text-command-foreground data-[status=active]:bg-command-accent data-[status=active]:font-medium data-[status=active]:text-command-foreground data-[status=active]:shadow-inset-active"
          >
            <Icon className="size-4" strokeWidth={1.9} />
            {label}
            {label === "Events" && unreadCount > 0 && (
              <span className="ml-auto rounded-full bg-critical px-1.5 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="ops-sidebar-footer border-t border-command-border px-3 py-4">
        <Link to="/settings" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-command-hover">
          <span className="grid size-9 place-items-center rounded-full bg-command-accent text-xs font-semibold">
            PP
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium">P. Poddar</p>
            <p className="truncate text-[11px] text-command-muted">Transport Administrator</p>
          </div>
        </Link>
        <div className="mt-1 flex items-start gap-2 rounded-lg bg-command-hover px-3 py-2 text-[11px] text-command-muted">
          <MapPin className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
          <span>{areaName}</span>
        </div>
        <div className="mt-2 space-y-1">
          <Link
            to="/settings"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-command-muted transition-colors hover:bg-command-hover hover:text-command-foreground data-[status=active]:bg-command-accent data-[status=active]:text-command-foreground"
          >
            <Settings className="size-4" strokeWidth={1.9} />
            Settings
          </Link>
          <button
            onClick={() => {
              toast.success("Signed out of the demo session");
              navigate({ to: "/" });
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-command-muted transition-colors hover:bg-command-hover hover:text-command-foreground"
          >
            <LogOut className="size-4" strokeWidth={1.9} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
