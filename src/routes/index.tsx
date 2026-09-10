import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, ChevronDown, MapPin, ShieldCheck, BusFront, TriangleAlert } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { StatCards } from "@/components/dashboard/StatCards";
import { CityMap, type Selection } from "@/components/dashboard/CityMap";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { areaName, type RoadEvent } from "@/data/fleet";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Urban Bus Intelligence · City Transport Monitoring" },
      {
        name: "description",
        content:
          "City-wide bus fleet command dashboard: live GIS map, AI road-hazard detections and multi-bus verification scores.",
      },
      { property: "og:title", content: "Urban Bus Intelligence · City Transport Monitoring" },
      {
        property: "og:description",
        content:
          "Monitor buses, traffic hotspots and verified road issues across the city from a single operations dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [section, setSection] = useState("Dashboard");
  const [selection, setSelection] = useState<Selection>(null);
  const [showBuses, setShowBuses] = useState(true);
  const [showEvents, setShowEvents] = useState(true);
  const [focus, setFocus] = useState<{ x: number; y: number; token: number } | null>(null);

  const focusEvent = (event: RoadEvent) => {
    setSelection({ kind: "event", id: event.id });
    setFocus({ x: event.x, y: event.y, token: Date.now() });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-foreground">
      <Sidebar active={section} onSelect={setSection} />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Urban Bus Intelligence
            </h1>
            <p className="text-[12.5px] text-muted-foreground">City Transport Monitoring System</p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 text-[12px] font-medium">
              <MapPin className="size-3.5 text-fleet" strokeWidth={2} />
              {areaName}
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </span>
            <span className="flex items-center gap-1.5 rounded-lg bg-ok-soft px-3 py-1.5 text-[12px] font-semibold text-ok">
              <ShieldCheck className="size-3.5" strokeWidth={2} />
              Transport Administrator
            </span>
            <button className="relative grid size-9 place-items-center rounded-lg border border-border bg-card transition-colors hover:bg-secondary">
              <Bell className="size-4" strokeWidth={2} />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-critical" />
            </button>
            <button className="grid size-9 place-items-center rounded-full bg-command text-[11px] font-semibold text-command-foreground">
              PP
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-4 p-5">
          <StatCards />

          <div className="flex min-h-0 flex-1 gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center gap-2">
                <FilterToggle
                  active={showBuses}
                  onClick={() => setShowBuses((v) => !v)}
                  icon={<BusFront className="size-3.5" strokeWidth={2} />}
                  label="Buses"
                />
                <FilterToggle
                  active={showEvents}
                  onClick={() => setShowEvents((v) => !v)}
                  icon={<TriangleAlert className="size-3.5" strokeWidth={2} />}
                  label="Detected events"
                />
                <p className="ml-auto text-[11px] text-muted-foreground">
                  Simulated feed · ready for live GPS + AI detection stream
                </p>
              </div>
              <CityMap
                selection={selection}
                onSelect={setSelection}
                showBuses={showBuses}
                showEvents={showEvents}
                focus={focus}
              />
            </div>

            <AlertsPanel
              selectedId={selection?.kind === "event" ? selection.id : null}
              onFocus={focusEvent}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FilterToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
        active
          ? "border-fleet bg-fleet-soft text-fleet"
          : "border-border bg-card text-muted-foreground hover:bg-secondary"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
