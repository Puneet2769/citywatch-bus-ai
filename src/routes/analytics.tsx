import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/dashboard/AppShell";
import { buses, eventMeta, routes, type EventCategory } from "@/data/fleet";
import { useSimulatedBuses } from "@/simulation/busSimulator";
import { useApp } from "@/state/appStore";

const ranges = ["Today", "7 days", "30 days"] as const;

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Fleet and detection analytics: fare collection by route, detections by category and verification quality.",
      },
      { property: "og:title", content: "Analytics · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "Understand detection volume, verification strength and revenue per route.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { activeEvents, settings } = useApp();
  const live = useSimulatedBuses(settings.simulationRunning);
  const [range, setRange] = useState<(typeof ranges)[number]>("Today");
  const mult = range === "Today" ? 1 : range === "7 days" ? 6.4 : 26.8;

  const byCategory = Object.entries(
    activeEvents.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(1, ...byCategory.map(([, n]) => n));

  const fareByRoute = routes.map((r) => ({
    ...r,
    fare: Math.round(
      buses.filter((b) => b.route === r.id).reduce((s, b) => s + b.fareToday, 0) * mult,
    ),
  }));
  const maxFare = Math.max(1, ...fareByRoute.map((r) => r.fare));

  const avgVerification = Math.round(
    activeEvents.reduce((s, e) => s + e.verification, 0) / Math.max(1, activeEvents.length),
  );
  const avgSpeed = Math.round(live.reduce((s, b) => s + b.speed, 0) / Math.max(1, live.length));
  const trips = buses.reduce((s, b) => s + b.tripsCompleted, 0);

  return (
    <AppShell title="Analytics" subtitle="Fleet performance and detection quality">
      <div className="space-y-4 p-5">
        <div className="flex gap-1.5">
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                range === r
                  ? "bg-command text-command-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label="Avg verification" value={`${avgVerification}%`} note="across open detections" />
          <Kpi label="Avg fleet speed" value={`${avgSpeed} km/h`} note="live simulated feed" />
          <Kpi label="Trips completed" value={`${Math.round(trips * mult)}`} note={range.toLowerCase()} />
          <Kpi
            label="Fare collected"
            value={`₹${fareByRoute.reduce((s, r) => s + r.fare, 0).toLocaleString("en-IN")}`}
            note={range.toLowerCase()}
          />
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
            <h2 className="font-display text-sm font-semibold">Detections by category</h2>
            <div className="mt-3 space-y-2">
              {byCategory.map(([cat, n]) => (
                <div key={cat} className="flex items-center gap-2 text-[11.5px]">
                  <span className="w-40 shrink-0 truncate text-muted-foreground">{cat}</span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${(n / maxCat) * 100}%`,
                        backgroundColor: eventMeta[cat as EventCategory].color,
                      }}
                    />
                  </span>
                  <span className="w-6 text-right font-semibold">{n}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
            <h2 className="font-display text-sm font-semibold">Fare collection by route</h2>
            <div className="mt-4 flex h-48 items-end gap-6 px-2">
              {fareByRoute.map((r) => (
                <div key={r.id} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10.5px] font-semibold text-muted-foreground">
                    ₹{(r.fare / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full rounded-t-md transition-[height] duration-500"
                    style={{ height: `${(r.fare / maxFare) * 100}%`, backgroundColor: r.color }}
                  />
                  <span className="text-[11px] font-semibold">{r.id}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-panel">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-display text-3xl font-semibold leading-none tracking-tight">{value}</p>
      <p className="mt-1.5 text-[11px] text-muted-foreground">{note}</p>
    </article>
  );
}
