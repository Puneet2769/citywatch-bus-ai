import { BusFront, TriangleAlert, Construction, Waypoints } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { buses } from "@/data/fleet";
import { useApp } from "@/state/appStore";

const tones = {
  primary: { text: "text-fleet", bg: "bg-fleet-soft", rail: "bg-fleet" },
  critical: { text: "text-critical", bg: "bg-critical-soft", rail: "bg-critical" },
  high: { text: "text-high", bg: "bg-high-soft", rail: "bg-high" },
  moderate: { text: "text-moderate", bg: "bg-moderate-soft", rail: "bg-moderate" },
} as const;

export function StatCards() {
  const { activeEvents } = useApp();

  const congestion = activeEvents.filter((e) => e.category === "Traffic congestion");
  const roadIssues = activeEvents.filter((e) => e.category !== "Traffic congestion");

  const cards = [
    {
      label: "Active Buses",
      value: buses.length,
      note: "live simulated GPS feed",
      tone: "primary" as const,
      icon: BusFront,
      to: "/fleet" as const,
    },
    {
      label: "Active Alerts",
      value: activeEvents.length,
      note: `${activeEvents.filter((e) => e.status !== "Verified").length} awaiting review`,
      tone: "critical" as const,
      icon: TriangleAlert,
      to: "/events" as const,
    },
    {
      label: "Road Issues",
      value: roadIssues.length,
      note: `${roadIssues.filter((e) => e.detections > 1).length} verified by 2+ buses`,
      tone: "high" as const,
      icon: Construction,
      to: "/infrastructure" as const,
    },
    {
      label: "Traffic Hotspots",
      value: congestion.length,
      note: `${congestion.filter((e) => e.severity === "critical").length} critical this hour`,
      tone: "moderate" as const,
      icon: Waypoints,
      to: "/traffic" as const,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((stat) => {
        const Icon = stat.icon;
        const tone = tones[stat.tone];
        return (
          <Link
            key={stat.label}
            to={stat.to}
            className="relative overflow-hidden rounded-xl border border-border bg-card px-4 py-3.5 shadow-panel transition hover:border-signal hover:shadow-popup"
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${tone.rail}`} />
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {stat.label}
              </p>
              <span className={`grid size-7 place-items-center rounded-lg ${tone.bg} ${tone.text}`}>
                <Icon className="size-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-1.5 font-display text-4xl font-semibold leading-none tracking-tight text-foreground">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">{stat.note}</p>
          </Link>
        );
      })}
    </div>
  );
}
