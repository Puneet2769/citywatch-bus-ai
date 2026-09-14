import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ShieldCheck, X, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/dashboard/AppShell";
import { VerificationMeter } from "@/components/dashboard/VerificationMeter";
import { eventMeta, severityLabel, type EventCategory, type Severity } from "@/data/fleet";
import { useApp, type RepairStage } from "@/state/appStore";
import { Input } from "@/components/ui/input";

const stages: RepairStage[] = ["Reported", "Scheduled", "In progress", "Resolved"];

export const Route = createFileRoute("/events")({
  validateSearch: (s: Record<string, unknown>) => ({
    event: typeof s["event"] === "string" ? (s["event"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Detected Events · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Review AI road-hazard detections, cross-bus verification scores and repair progress across the city.",
      },
      { property: "og:title", content: "Detected Events · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "Filter, verify and triage every road hazard detected by the bus fleet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const { event: focusId } = Route.useSearch();
  const navigate = useNavigate({ from: "/events" });
  const { events, verify, dismiss, restore, addConfirmation, setRepair, markRead } = useApp();
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState<"All" | Severity>("All");
  const [status, setStatus] = useState<"All" | "Verified" | "Under review" | "Unverified">("All");
  const [showDismissed, setShowDismissed] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((e) => (showDismissed ? true : !e.dismissed))
      .filter((e) => severity === "All" || e.severity === severity)
      .filter((e) => status === "All" || e.status === status)
      .filter(
        (e) =>
          !q ||
          e.category.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.detectedBy.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q),
      )
      .sort((a, b) => b.verification - a.verification);
  }, [events, query, severity, status, showDismissed]);

  const selected = events.find((e) => e.id === focusId) ?? list[0] ?? null;
  const select = (id: string) => {
    markRead(id);
    navigate({ search: { event: id } });
  };

  return (
    <AppShell title="Detected Events" subtitle="AI detections cross-verified by multiple buses">
      <div className="flex flex-col gap-4 p-5 lg:flex-row">
        <section className="min-w-0 flex-1 rounded-xl border border-border bg-card shadow-panel">
          <header className="space-y-2 border-b border-border p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category, location, bus or event id"
                className="h-8 pl-8 text-[12px]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "critical", "high", "moderate"] as const).map((s) => (
                <Chip key={s} active={severity === s} onClick={() => setSeverity(s)} label={s} />
              ))}
              <span className="mx-1 w-px bg-border" />
              {(["All", "Verified", "Under review", "Unverified"] as const).map((s) => (
                <Chip key={s} active={status === s} onClick={() => setStatus(s)} label={s} />
              ))}
              <Chip
                active={showDismissed}
                onClick={() => setShowDismissed((v) => !v)}
                label="Include dismissed"
              />
            </div>
          </header>

          <ul className="divide-y divide-border">
            {list.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => select(e.id)}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                    selected?.id === e.id ? "bg-secondary" : "hover:bg-secondary/50"
                  }`}
                >
                  <span
                    className="grid size-6 shrink-0 place-items-center rounded-md text-[11px] text-white"
                    style={{ backgroundColor: eventMeta[e.category as EventCategory].color }}
                  >
                    {eventMeta[e.category as EventCategory].glyph}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[12.5px] font-semibold">
                        {e.category} #{e.id}
                      </span>
                      {e.dismissed && (
                        <span className="rounded-full bg-secondary px-1.5 text-[10px] text-muted-foreground">
                          dismissed
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {e.detectedBy} · {e.time} · {e.location}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-right sm:block">
                    <span className="block text-[11px] font-semibold">{e.verification}%</span>
                    <span className="text-[10px] text-muted-foreground">{e.status}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      e.severity === "critical"
                        ? "bg-critical-soft text-critical"
                        : e.severity === "high"
                          ? "bg-high-soft text-high"
                          : "bg-moderate-soft text-moderate"
                    }`}
                  >
                    {severityLabel[e.severity]}
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && (
              <li className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                No events match these filters.
              </li>
            )}
          </ul>
        </section>

        <aside className="w-full shrink-0 space-y-4 lg:w-80">
          <div className="rounded-xl border border-border bg-card p-4 shadow-panel">
            <h2 className="font-display text-sm font-semibold">Event detail</h2>
            {selected ? (
              <div className="mt-3 space-y-3">
                <p className="font-display text-base font-semibold">
                  {selected.category} #{selected.id}
                </p>
                <dl className="space-y-1 text-[11.5px]">
                  {(
                    [
                      ["Detected by", `${selected.detectedBy} (+${selected.detections - 1} buses)`],
                      ["Time", selected.time],
                      ["Location", selected.location],
                      ["GPS", selected.gps],
                      ["AI confidence", `${selected.confidence}%`],
                      ["Status", selected.status],
                      ["Repair stage", selected.repair],
                    ] as [string, string][]
                  ).map(([k, v]) => (
                    <div key={k} className="flex gap-3">
                      <dt className="w-[42%] shrink-0 text-muted-foreground">{k}</dt>
                      <dd className="flex-1 font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="border-t border-border pt-3">
                  <VerificationMeter event={selected} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Action
                    onClick={() => {
                      addConfirmation(selected.id);
                      toast.success("Confirmation added from another bus");
                    }}
                    icon={<Plus className="size-3.5" />}
                    label="Add confirmation"
                  />
                  <Action
                    onClick={() => {
                      verify(selected.id);
                      toast.success(`#${selected.id} verified`);
                    }}
                    icon={<ShieldCheck className="size-3.5" />}
                    label="Verify"
                    tone="ok"
                  />
                  {selected.dismissed ? (
                    <Action
                      onClick={() => {
                        restore(selected.id);
                        toast.success(`#${selected.id} restored`);
                      }}
                      icon={<RotateCcw className="size-3.5" />}
                      label="Restore"
                    />
                  ) : (
                    <Action
                      onClick={() => {
                        dismiss(selected.id);
                        toast(`#${selected.id} dismissed`);
                      }}
                      icon={<X className="size-3.5" />}
                      label="Dismiss"
                      tone="critical"
                    />
                  )}
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Repair stage
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {stages.map((s) => (
                      <Chip
                        key={s}
                        active={selected.repair === s}
                        onClick={() => {
                          setRepair(selected.id, s);
                          toast.success(`#${selected.id} → ${s}`);
                        }}
                        label={s}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[11.5px] text-muted-foreground">Select an event to inspect it.</p>
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${
        active ? "bg-command text-command-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function Action({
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
    neutral: "border-border bg-card hover:bg-secondary",
    ok: "border-transparent bg-ok-soft text-ok",
    critical: "border-transparent bg-critical-soft text-critical",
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
