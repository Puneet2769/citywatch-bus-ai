import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/dashboard/AppShell";
import { useApp } from "@/state/appStore";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { areaName } from "@/data/fleet";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Urban Bus Intelligence" },
      {
        name: "description",
        content:
          "Control the simulated GPS feed, map layers, verification threshold and administrator profile details.",
      },
      { property: "og:title", content: "Settings · Urban Bus Intelligence" },
      {
        property: "og:description",
        content: "Operator preferences for the city bus monitoring dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings } = useApp();

  return (
    <AppShell title="Settings" subtitle="Operator preferences and feed controls">
      <div className="grid gap-4 p-5 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
          <h2 className="font-display text-sm font-semibold">Live feed</h2>
          <div className="mt-3 divide-y divide-border">
            <Toggle
              label="Simulated GPS feed"
              note="Pause to freeze all bus positions"
              checked={settings.simulationRunning}
              onChange={(v) => {
                updateSettings({ simulationRunning: v });
                toast.success(v ? "Feed resumed" : "Feed paused");
              }}
            />
            <Toggle
              label="Show buses on map"
              note="Bus markers with serial labels"
              checked={settings.showBuses}
              onChange={(v) => updateSettings({ showBuses: v })}
            />
            <Toggle
              label="Show detected events"
              note="Road hazard and traffic markers"
              checked={settings.showEvents}
              onChange={(v) => updateSettings({ showEvents: v })}
            />
            <Toggle
              label="Compact alert list"
              note="Denser rows in the alerts panel"
              checked={settings.compactAlerts}
              onChange={(v) => updateSettings({ compactAlerts: v })}
            />
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
          <h2 className="font-display text-sm font-semibold">Verification policy</h2>
          <p className="mt-2 text-[11.5px] text-muted-foreground">
            A detection is treated as verified once its cross-bus verification score reaches this
            threshold.
          </p>
          <div className="mt-4 flex items-center gap-4">
            <Slider
              value={[settings.autoVerifyAt]}
              min={50}
              max={99}
              step={1}
              onValueChange={([v]) => updateSettings({ autoVerifyAt: v ?? 85 })}
              className="flex-1"
            />
            <span className="w-12 text-right font-display text-lg font-semibold">
              {settings.autoVerifyAt}%
            </span>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-4 shadow-panel">
          <h2 className="font-display text-sm font-semibold">Administrator</h2>
          <dl className="mt-3 space-y-1 text-[11.5px]">
            {(
              [
                ["Name", "P. Poddar"],
                ["Role", "Transport Administrator"],
                ["Area", areaName],
                ["Access", "Full operations · demo session"],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-32 shrink-0 text-muted-foreground">{k}</dt>
                <dd className="flex-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <button
            onClick={() => toast.success("Preferences saved for this session")}
            className="mt-4 rounded-lg bg-command px-3 py-2 text-[12px] font-semibold text-command-foreground transition hover:opacity-90"
          >
            Save preferences
          </button>
        </section>
      </div>
    </AppShell>
  );
}

function Toggle({
  label,
  note,
  checked,
  onChange,
}: {
  label: string;
  note: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-[12.5px] font-medium">{label}</p>
        <p className="text-[11px] text-muted-foreground">{note}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
