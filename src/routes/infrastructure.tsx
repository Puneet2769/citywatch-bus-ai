import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Construction } from "lucide-react";
import { AppShell } from "@/components/dashboard/AppShell";
import { eventMeta, type EventCategory } from "@/data/fleet";
import { useApp, type RepairStage } from "@/state/appStore";

const stages: RepairStage[] = ["Reported", "Scheduled", "In progress", "Resolved"];

export const Route = createFileRoute("/infrastructure")({
  head: () => ({
    meta: [
      { title: "Infrastructure · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Track road defects detected by the bus fleet through reporting, scheduling, repair and resolution.",
      },
      { property: "og:title", content: "Infrastructure · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "A repair pipeline for potholes, damaged roads, dividers, signs and crossings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InfraPage,
});

function InfraPage() {
  const { activeEvents, setRepair } = useApp();
  const [category, setCategory] = useState<"All" | EventCategory>("All");

  const issues = activeEvents
    .filter((e) => e.category !== "Traffic congestion")
    .filter((e) => category === "All" || e.category === category);

  const categories = Array.from(new Set(activeEvents.map((e) => e.category))).filter(
    (c) => c !== "Traffic congestion",
  );

  return (
    <AppShell title="Infrastructure" subtitle="Road defect repair pipeline">
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...categories] as ("All" | EventCategory)[]).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                category === c
                  ? "bg-command text-command-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid gap-3 lg:grid-cols-4">
          {stages.map((stage) => {
            const col = issues.filter((e) => e.repair === stage);
            return (
              <section key={stage} className="rounded-xl border border-border bg-card shadow-panel">
                <header className="flex items-center gap-2 border-b border-border px-3 py-2.5">
                  <Construction className="size-3.5 text-high" />
                  <h2 className="text-[12px] font-semibold">{stage}</h2>
                  <span className="ml-auto rounded-full bg-secondary px-2 text-[10.5px] font-semibold text-muted-foreground">
                    {col.length}
                  </span>
                </header>
                <div className="space-y-2 p-2.5">
                  {col.map((e) => (
                    <article key={e.id} className="rounded-lg border border-border p-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="grid size-5 place-items-center rounded text-[10px] text-white"
                          style={{ backgroundColor: eventMeta[e.category].color }}
                        >
                          {eventMeta[e.category].glyph}
                        </span>
                        <Link
                          to="/events"
                          search={{ event: e.id }}
                          className="truncate text-[12px] font-semibold hover:underline"
                        >
                          {e.category} #{e.id}
                        </Link>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">{e.location}</p>
                      <p className="mt-1 text-[10.5px] text-muted-foreground">
                        {e.detections} confirmations · {e.verification}% verified
                      </p>
                      <div className="mt-2 flex gap-1.5">
                        {prevStage(stage) && (
                          <MoveButton
                            label="◀"
                            onClick={() => {
                              setRepair(e.id, prevStage(stage)!);
                              toast.success(`#${e.id} → ${prevStage(stage)}`);
                            }}
                          />
                        )}
                        {nextStage(stage) && (
                          <MoveButton
                            label={`Move to ${nextStage(stage)}`}
                            grow
                            onClick={() => {
                              setRepair(e.id, nextStage(stage)!);
                              toast.success(`#${e.id} → ${nextStage(stage)}`);
                            }}
                          />
                        )}
                      </div>
                    </article>
                  ))}
                  {col.length === 0 && (
                    <p className="px-1 py-3 text-center text-[11px] text-muted-foreground">Empty</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

const nextStage = (s: RepairStage) => stages[stages.indexOf(s) + 1];
const prevStage = (s: RepairStage) => stages[stages.indexOf(s) - 1];

function MoveButton({
  label,
  onClick,
  grow,
}: {
  label: string;
  onClick: () => void;
  grow?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md border border-border px-2 py-1 text-[10.5px] font-semibold transition-colors hover:bg-secondary ${grow ? "flex-1" : ""}`}
    >
      {label}
    </button>
  );
}
