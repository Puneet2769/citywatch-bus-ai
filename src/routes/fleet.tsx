import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ArrowUpDown, Camera, Satellite } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { routes } from "@/data/fleet";
import { formatGps, useSimulatedBuses, type LiveBus } from "@/simulation/busSimulator";
import { useApp } from "@/state/appStore";
import { Input } from "@/components/ui/input";

type SortKey = "serial" | "route" | "speed" | "fareToday" | "status";

export const Route = createFileRoute("/fleet")({
  head: () => ({
    meta: [
      { title: "Live Fleet · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Track every bus in service with live simulated GPS, speed, trip progress, fare collection and device health.",
      },
      { property: "og:title", content: "Live Fleet · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "Search, sort and inspect the city bus fleet in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FleetPage,
});

function FleetPage() {
  const { settings } = useApp();
  const buses = useSimulatedBuses(settings.simulationRunning);
  const [query, setQuery] = useState("");
  const [route, setRoute] = useState("All");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "serial", dir: 1 });
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buses
      .filter((b) => (route === "All" ? true : b.route === route))
      .filter(
        (b) =>
          !q ||
          b.serial.toLowerCase().includes(q) ||
          b.driver.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * sort.dir;
        return String(av).localeCompare(String(bv)) * sort.dir;
      });
  }, [buses, query, route, sort]);

  const selected = rows.find((b) => b.id === openId) ?? null;
  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }));

  return (
    <AppShell title="Live Fleet" subtitle={`${buses.length} buses reporting simulated GPS`}>
      <div className="flex flex-col gap-4 p-5 lg:flex-row">
        <section className="min-w-0 flex-1 rounded-xl border border-border bg-card shadow-panel">
          <header className="flex flex-wrap items-center gap-2 border-b border-border p-3">
            <div className="relative min-w-52 flex-1">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search serial, driver or location"
                className="h-8 pl-8 text-[12px]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", ...routes.map((r) => r.id)].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoute(r)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    route === r
                      ? "bg-command text-command-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-secondary/60 text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
                <tr>
                  {(
                    [
                      ["serial", "Bus"],
                      ["route", "Route"],
                      ["status", "Status"],
                      ["speed", "Speed"],
                      ["fareToday", "Fare today"],
                    ] as [SortKey, string][]
                  ).map(([key, label]) => (
                    <th key={key} className="px-3 py-2">
                      <button onClick={() => toggleSort(key)} className="flex items-center gap-1 hover:text-foreground">
                        {label}
                        <ArrowUpDown className="size-3" />
                      </button>
                    </th>
                  ))}
                  <th className="px-3 py-2">GPS (simulated)</th>
                  <th className="px-3 py-2">Devices</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setOpenId(b.id)}
                    className={`cursor-pointer border-t border-border transition-colors ${
                      openId === b.id ? "bg-secondary" : "hover:bg-secondary/50"
                    }`}
                  >
                    <td className="px-3 py-2 font-semibold text-foreground">{b.serial}</td>
                    <td className="px-3 py-2 text-muted-foreground">{b.route}</td>
                    <td className="px-3 py-2">
                      <StatusPill status={b.status} />
                    </td>
                    <td className="px-3 py-2 tabular-nums">{b.speed} km/h</td>
                    <td className="px-3 py-2 tabular-nums">₹{b.fareToday.toLocaleString("en-IN")}</td>
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">
                      {formatGps(b.lat, b.lng)}
                    </td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <Camera className={`size-3.5 ${b.camera === "Online" ? "text-ok" : "text-critical"}`} />
                        <Satellite className={`size-3.5 ${b.gps === "Online" ? "text-ok" : "text-critical"}`} />
                      </span>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">
                      No buses match this search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="w-full shrink-0 rounded-xl border border-border bg-card p-4 shadow-panel lg:w-80">
          <h2 className="font-display text-sm font-semibold">Bus detail</h2>
          {selected ? (
            <BusDetail bus={selected} />
          ) : (
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
              Select any bus row to see its driver, crew, trip progress and live coordinates.
            </p>
          )}
        </aside>
      </div>
    </AppShell>
  );
}

function BusDetail({ bus }: { bus: LiveBus }) {
  const rows: [string, string][] = [
    ["Route", bus.route],
    ["Driver", bus.driver],
    ["Conductor", bus.conductor],
    ["Location", bus.location],
    ["Speed", `${bus.speed} km/h`],
    ["Heading", `${Math.round((bus.heading + 360) % 360)}°`],
    ["GPS (simulated)", formatGps(bus.lat, bus.lng)],
    ["Trip", `${bus.trip}/${bus.tripsPlanned}`],
    ["Trips completed", `${bus.tripsCompleted}`],
    ["Fare collected", `₹${bus.fareToday.toLocaleString("en-IN")}`],
    ["Started", bus.startTime],
    ["Expected end", bus.expectedEnd],
  ];
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold">{bus.serial}</p>
        <StatusPill status={bus.status} />
      </div>
      <dl className="mt-3 space-y-1 text-[11.5px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="w-[45%] shrink-0 text-muted-foreground">{k}</dt>
            <dd className="flex-1 font-medium text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-fleet"
          style={{ width: `${(bus.trip / bus.tripsPlanned) * 100}%` }}
        />
      </div>
      <p className="mt-1 text-[10.5px] text-muted-foreground">Trip progress for today's schedule</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Moving"
      ? "bg-ok-soft text-ok"
      : status === "At stop"
        ? "bg-moderate-soft text-moderate"
        : "bg-secondary text-muted-foreground";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${tone}`}>{status}</span>
  );
}
