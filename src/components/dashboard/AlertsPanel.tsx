import { ChevronRight, ShieldCheck, X, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { eventMeta, severityLabel, type RoadEvent, type Severity } from "@/data/fleet";
import { VerificationMeter } from "./VerificationMeter";
import { useApp } from "@/state/appStore";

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

const filters = ["All", "critical", "high", "moderate"] as const;

export function AlertsPanel({
  selectedId,
  onFocus,
}: {
  selectedId: string | null;
  onFocus: (event: RoadEvent) => void;
}) {
  const { activeEvents, verify, dismiss, addConfirmation, markRead } = useApp();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  const visible = activeEvents
    .filter((e) => filter === "All" || e.severity === (filter as Severity))
    .sort((a, b) => b.verification - a.verification);
  const selected = activeEvents.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[22rem]">
      <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card shadow-panel">
        <header className="border-b border-border px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-foreground">Recent Alerts</h2>
              <p className="text-[11px] text-muted-foreground">Ranked by verification strength</p>
            </div>
            <span className="rounded-full bg-critical-soft px-2 py-0.5 text-[10px] font-semibold text-critical">
              {activeEvents.length} open
            </span>
          </div>
          <div className="mt-2.5 flex gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize transition-colors ${
                  filter === f
                    ? "bg-command text-command-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>
        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {visible.length === 0 && (
            <p className="p-3 text-[11.5px] text-muted-foreground">No alerts match this filter.</p>
          )}
          {visible.map((ev) => (
            <button
              key={ev.id}
              onClick={() => {
                onFocus(ev);
                markRead(ev.id);
              }}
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
            <div className="mt-3 flex gap-1.5">
              <ActionButton
                onClick={() => {
                  addConfirmation(selected.id);
                  toast.success("Another bus confirmation recorded");
                }}
                icon={<Plus className="size-3.5" />}
                label="Add confirmation"
              />
              <ActionButton
                onClick={() => {
                  verify(selected.id);
                  toast.success(`${selected.category} #${selected.id} marked verified`);
                }}
                icon={<ShieldCheck className="size-3.5" />}
                label="Verify"
                tone="ok"
              />
              <ActionButton
                onClick={() => {
                  dismiss(selected.id);
                  toast(`Alert #${selected.id} dismissed`);
                }}
                icon={<X className="size-3.5" />}
                label="Dismiss"
                tone="critical"
              />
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

function ActionButton({
  onClick,
  icon,
  label,
  tone = "neutral",
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tone?: "neutral" | "ok" | "critical";
}) {
  const tones = {
    neutral: "border-border bg-card text-foreground hover:bg-secondary",
    ok: "border-transparent bg-ok-soft text-ok hover:brightness-95",
    critical: "border-transparent bg-critical-soft text-critical hover:brightness-95",
  } as const;
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${tones[tone]}`}
    >
      {icon}
      {label}
    </button>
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
