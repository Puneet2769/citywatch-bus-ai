import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Waypoints, Gauge } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { routes } from "@/data/fleet";
import { useSimulatedBuses } from "@/simulation/busSimulator";
import { useApp } from "@/state/appStore";

export const Route = createFileRoute("/traffic")({
  head: () => ({
    meta: [
      { title: "Traffic · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Live traffic hotspots, per-route average speed and congestion severity across the city bus network.",
      },
      { property: "og:title", content: "Traffic · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "See where the fleet is slowing down and which junctions are congested right now.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrafficPage,
});

function TrafficPage() {
  const { activeEvents, settings } = useApp();
  const buses = useSimulatedBuses(settings.simulationRunning);
  const [routeFilter, setRouteFilter] = useState("All");

  const hotspots = activeEvents.filter(
    (e) => e.category === "Traffic congestion" || e.category === "Waterlogging",
  );

  const perRoute = routes.map((r) => {
    const rb = buses.filter((b) => b.route === r.id);
    const avg = rb.length ? Math.round(rb.reduce((s, b) => s + b.speed, 0) / rb.length) : 0;
    return { ...r, buses: rb.length, avg, flow: Math.min(100, Math.round((avg / 60) * 100)) };
  });

  const shown = routeFilter === "All" ? perRoute : perRoute.filter((r) => r.id === routeFilter);

  return (
    <AppShell title="Traffic" subtitle="Congestion and flow derived from the live fleet">
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...routes.map((r) => r.id)].map((r) => (
            <button
              key={r}
              onClick={() => setRouteFilter(r)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                routeFilter === r
                  ? "bg-command text-command-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((r) => (
            <article key={r.id} className="rounded-xl border border-border bg-card p-4 shadow-panel">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-semibold">{r.name}</p>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Gauge className="size-3.5" /> {r.avg} km/h avg
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-[width] duration-700"
                  style={{ width: `${r.flow}%`, backgroundColor: r.color }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {r.buses} buses in service ·{" "}
                {r.flow > 66 ? "free flowing" : r.flow > 40 ? "moderate" : "congested"}
              </p>
            </article>
          ))}
        </div>

        <section className="rounded-xl border border-border bg-card shadow-panel">
          <header className="flex items-center gap-2 border-b border-border px-4 py-3">
            <Waypoints className="size-4 text-moderate" />
            <h2 className="font-display text-sm font-semibold">Active hotspots</h2>
            <span className="ml-auto text-[11px] text-muted-foreground">{hotspots.length} open</span>
          </header>
          <ul className="divide-y divide-border">
            {hotspots.map((h) => (
              <li key={h.id}>
                <Link
                  to="/events"
                  search={{ event: h.id }}
                  className="flex items-center gap-3 px-4 py-2.5 text-[12px] hover:bg-secondary/50"
                >
                  <span className="font-semibold">{h.location}</span>
                  <span className="text-muted-foreground">{h.category}</span>
                  <span className="ml-auto text-muted-foreground">{h.time}</span>
                  <span className="w-14 text-right font-semibold">{h.verification}%</span>
                </Link>
              </li>
            ))}
            {hotspots.length === 0 && (
              <li className="px-4 py-6 text-center text-[12px] text-muted-foreground">
                No congestion reported right now.
              </li>
            )}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
