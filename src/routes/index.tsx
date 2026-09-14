import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BusFront, TriangleAlert, Pause, Play } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { StatCards } from "@/components/dashboard/StatCards";
import { CityMap, type Selection } from "@/components/dashboard/CityMap";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import type { RoadEvent } from "@/data/fleet";
import { useApp } from "@/state/appStore";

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
  const { activeEvents, settings, updateSettings } = useApp();
  const [selection, setSelection] = useState<Selection>(null);
  const [focus, setFocus] = useState<{ x: number; y: number; token: number } | null>(null);

  const focusEvent = (event: RoadEvent) => {
    setSelection({ kind: "event", id: event.id });
    setFocus({ x: event.x, y: event.y, token: Date.now() });
  };

  return (
    <AppShell title="Urban Bus Intelligence" subtitle="City Transport Monitoring System">
      <div className="flex min-h-0 flex-col gap-4 p-5 xl:h-full">
        <StatCards />

        <div className="flex min-h-0 flex-1 flex-col gap-4 xl:flex-row">
          <div className="flex min-h-[28rem] min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <FilterToggle
                active={settings.showBuses}
                onClick={() => updateSettings({ showBuses: !settings.showBuses })}
                icon={<BusFront className="size-3.5" strokeWidth={2} />}
                label="Buses"
              />
              <FilterToggle
                active={settings.showEvents}
                onClick={() => updateSettings({ showEvents: !settings.showEvents })}
                icon={<TriangleAlert className="size-3.5" strokeWidth={2} />}
                label="Detected events"
              />
              <FilterToggle
                active={settings.simulationRunning}
                onClick={() => updateSettings({ simulationRunning: !settings.simulationRunning })}
                icon={
                  settings.simulationRunning ? (
                    <Pause className="size-3.5" strokeWidth={2} />
                  ) : (
                    <Play className="size-3.5" strokeWidth={2} />
                  )
                }
                label={settings.simulationRunning ? "Pause feed" : "Resume feed"}
              />
              <p className="ml-auto text-[11px] text-muted-foreground">
                Simulated feed · ready for live GPS + AI detection stream
              </p>
            </div>
            <CityMap
              selection={selection}
              onSelect={setSelection}
              showBuses={settings.showBuses}
              showEvents={settings.showEvents}
              focus={focus}
              events={activeEvents}
            />
          </div>

          <AlertsPanel
            selectedId={selection?.kind === "event" ? selection.id : null}
            onFocus={focusEvent}
          />
        </div>
      </div>
    </AppShell>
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
