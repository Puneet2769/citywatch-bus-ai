import { Bell, MapPin, ShieldCheck, Check, UserRound, Settings as SettingsIcon, LogOut } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { areaName } from "@/data/fleet";
import { useApp } from "@/state/appStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const areas = [areaName, "Chennai North Division", "Chennai South Division", "Outer Ring Corridor"];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { activeEvents, unreadCount, markAllRead, readIds, markRead } = useApp();
  const [area, setArea] = useState(areaName);
  const navigate = useNavigate();

  return (
    <div className="ops-shell flex h-screen overflow-hidden bg-background font-sans text-foreground">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="ops-topbar flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-4">
          <div className="min-w-0">
            <h1 className="ops-page-title font-display text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-[12.5px] text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2.5">
            {actions}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 text-[12px] font-medium transition-colors hover:bg-secondary">
                <MapPin className="size-3.5 text-fleet" strokeWidth={2} />
                {area}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Administrative area</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={area}
                  onValueChange={(v) => {
                    setArea(v);
                    toast.success(`Now monitoring ${v}`);
                  }}
                >
                  {areas.map((a) => (
                    <DropdownMenuRadioItem key={a} value={a}>
                      {a}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="hidden items-center gap-1.5 rounded-lg bg-ok-soft px-3 py-1.5 text-[12px] font-semibold text-ok lg:flex">
              <ShieldCheck className="size-3.5" strokeWidth={2} />
              Transport Administrator
            </span>

            <Popover>
              <PopoverTrigger className="relative grid size-9 place-items-center rounded-lg border border-border bg-card transition-colors hover:bg-secondary">
                <Bell className="size-4" strokeWidth={2} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-critical px-1 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-3 py-2">
                  <p className="text-[12.5px] font-semibold">Notifications</p>
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] font-medium text-fleet hover:underline"
                  >
                    <Check className="size-3" /> Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {activeEvents.length === 0 && (
                    <p className="p-3 text-[11.5px] text-muted-foreground">No open detections.</p>
                  )}
                  {activeEvents.map((e) => (
                    <Link
                      key={e.id}
                      to="/events"
                      search={{ event: e.id }}
                      onClick={() => markRead(e.id)}
                      className="block border-b border-border/70 px-3 py-2 last:border-0 hover:bg-secondary/60"
                    >
                      <p className="flex items-center gap-2 text-[12px] font-semibold">
                        {!readIds.includes(e.id) && <span className="size-1.5 rounded-full bg-critical" />}
                        {e.category} detected
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {e.detectedBy} · {e.time} · {e.location}
                      </p>
                    </Link>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger className="grid size-9 place-items-center rounded-full bg-command text-[11px] font-semibold text-command-foreground">
                PP
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  P. Poddar
                  <span className="block text-[11px] font-normal text-muted-foreground">
                    Transport Administrator
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
                  <UserRound className="size-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
                  <SettingsIcon className="size-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    toast.success("Signed out of the demo session");
                    navigate({ to: "/" });
                  }}
                >
                  <LogOut className="size-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="ops-canvas min-h-0 flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
