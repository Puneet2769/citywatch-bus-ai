import { ChevronRight } from "lucide-react";
import { events, eventMeta, severityLabel, type RoadEvent } from "@/data/fleet";
import { VerificationMeter } from "./VerificationMeter";

const dot = {
  critical: "bg-critical",
  high: "bg-high",
  moderate: "bg-moderate",
} as const;

const chip = {
  critical: "bg-critical-soft text-critical",
  high: "bg-high-soft text-high",
  moderate: "bg-moderate-soft text-moderate",
} as const;

export function AlertsPanel({
  selectedId,
  onFocus,
}: {
  selectedId: string | null;
  onFocus: (event: RoadEvent) => void;
}) {
  const sorted = [...events].sort((a, b) => b.verification - a.verification);
  const selected = events.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="flex w-[22rem] shrink-0 flex-col gap-4">
      <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card shadow-panel">
        <header className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-foreground">Recent Alerts</h2>
            <p className="text-[11px] text-muted-foreground">Ranked by verification strength</p>
          </div>
          <span className="rounded-full bg-critical-soft px-2 py-0.5 text-[10px] font-semibold text-critical">
            {events.length} open
          </span>
        </header>
        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {sorted.map((ev) => (
            <button
              key={ev.id}
              onClick={() => onFocus(ev)}
              className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                selectedId === ev.id
                  ? "border-signal bg-secondary"
                  : "border-transparent hover:border-border hover:bg-secondary/60"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`size-2 shrink-0 rounded-full ${dot[ev.severity]}`} />
                <p className="truncate text-[12.5px] font-semibold text-foreground">
                  {ev.category} detected
                </p>
                <ChevronRight className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
              </div>
              <p className="mt-1 pl-4 text-[11px] text-muted-foreground">
                {ev.detectedBy} · {ev.time} · {ev.location}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5 pl-4">
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${chip[ev.severity]}`}>
                  {severityLabel[ev.severity]}
                </span>
                <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {ev.detections} bus confirmations
                </span>
                <span className="ml-auto text-[10px] font-semibold text-foreground">
                  {ev.verification}%
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
        <h2 className="font-display text-sm font-semibold text-foreground">Event Details</h2>
        {selected ? (
          <div className="mt-3">
            <div className="flex items-center gap-2">
              <span
                className="grid size-6 place-items-center rounded-md text-[11px] text-white"
                style={{ backgroundColor: eventMeta[selected.category].color }}
              >
                {eventMeta[selected.category].glyph}
              </span>
              <p className="font-display text-[13px] font-semibold text-foreground">
                {selected.category} #{selected.id}
              </p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <Metric k="Detected by" v={`${selected.detections} buses`} />
              <Metric k="AI confidence" v={`${selected.confidence}%`} />
              <Metric k="First seen" v={selected.time} />
              <Metric k="Status" v={selected.status} />
            </dl>
            <p className="mt-2.5 text-[11px] text-muted-foreground">{selected.gps}</p>
            <div className="mt-3 border-t border-border pt-3">
              <VerificationMeter event={selected} />
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
            Select an alert or a map marker to inspect which buses detected it and how strongly the
            detection has been cross-verified.
          </p>
        )}
      </section>
    </div>
  );
}

function Metric({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg bg-secondary/70 px-2.5 py-2">
      <dt className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{k}</dt>
      <dd className="mt-0.5 text-[12.5px] font-semibold text-foreground">{v}</dd>
    </div>
  );
}
