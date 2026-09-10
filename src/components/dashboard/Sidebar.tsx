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
import { areaName } from "@/data/fleet";

const nav = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Live Fleet", icon: BusFront },
  { label: "Events", icon: TriangleAlert },
  { label: "Traffic", icon: Waypoints },
  { label: "Infrastructure", icon: Construction },
  { label: "Analytics", icon: ChartNoAxesCombined },
];

export function Sidebar({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (label: string) => void;
}) {
  return (
    <aside className="flex w-64 shrink-0 flex-col bg-command text-command-foreground">
      <div className="flex items-center gap-3 border-b border-command-border px-5 py-5">
        <span className="grid size-9 place-items-center rounded-lg bg-command-accent text-lg">
          🚍
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold tracking-wide">Urban Bus</p>
          <p className="font-display text-sm font-semibold tracking-wide">Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-command-muted">
          Operations
        </p>
        {nav.map(({ label, icon: Icon }) => {
          const isActive = label === active;
          return (
            <button
              key={label}
              onClick={() => onSelect(label)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-command-accent font-medium text-command-foreground shadow-inset-active"
                  : "text-command-muted hover:bg-command-hover hover:text-command-foreground"
              }`}
            >
              <Icon className="size-4" strokeWidth={1.9} />
              {label}
              {isActive && <span className="ml-auto h-4 w-1 rounded-full bg-signal" />}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-command-border px-3 py-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="grid size-9 place-items-center rounded-full bg-command-accent text-xs font-semibold">
            PP
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium">P. Poddar</p>
            <p className="truncate text-[11px] text-command-muted">Transport Administrator</p>
          </div>
        </div>
        <div className="mt-1 flex items-start gap-2 rounded-lg bg-command-hover px-3 py-2 text-[11px] text-command-muted">
          <MapPin className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
          <span>{areaName}</span>
        </div>
        <div className="mt-2 space-y-1">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-command-muted transition-colors hover:bg-command-hover hover:text-command-foreground">
            <Settings className="size-4" strokeWidth={1.9} />
            Settings
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-command-muted transition-colors hover:bg-command-hover hover:text-command-foreground">
            <LogOut className="size-4" strokeWidth={1.9} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
