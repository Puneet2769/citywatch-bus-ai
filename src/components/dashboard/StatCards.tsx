import { BusFront, TriangleAlert, Construction, Waypoints } from "lucide-react";
import { stats } from "@/data/fleet";

const icons = [BusFront, TriangleAlert, Construction, Waypoints];

const tones = {
  primary: { text: "text-fleet", bg: "bg-fleet-soft", rail: "bg-fleet" },
  critical: { text: "text-critical", bg: "bg-critical-soft", rail: "bg-critical" },
  high: { text: "text-high", bg: "bg-high-soft", rail: "bg-high" },
  moderate: { text: "text-moderate", bg: "bg-moderate-soft", rail: "bg-moderate" },
} as const;

export function StatCards() {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map((stat, i) => {
        const Icon = icons[i] ?? BusFront;
        const tone = tones[stat.tone];
        return (
          <article
            key={stat.label}
            className="relative overflow-hidden rounded-xl border border-border bg-card px-4 py-3.5 shadow-panel"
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
          </article>
        );
      })}
    </div>
  );
}
