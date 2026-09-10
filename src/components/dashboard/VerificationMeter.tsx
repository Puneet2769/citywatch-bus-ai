import { ShieldCheck, ShieldQuestion, ShieldAlert } from "lucide-react";
import type { RoadEvent } from "@/data/fleet";

const tones = {
  Verified: { icon: ShieldCheck, text: "text-ok", bar: "bg-ok" },
  "Under review": { icon: ShieldQuestion, text: "text-high", bar: "bg-high" },
  Unverified: { icon: ShieldAlert, text: "text-moderate", bar: "bg-moderate" },
} as const;

export function VerificationMeter({
  event,
  compact = false,
}: {
  event: RoadEvent;
  compact?: boolean;
}) {
  const tone = tones[event.status];
  const Icon = tone.icon;

  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Icon className={`size-3.5 ${tone.text}`} strokeWidth={2} />
          Verification score
        </span>
        <span className="font-semibold text-foreground">{event.verification}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full ${tone.bar} transition-[width] duration-500`}
          style={{ width: `${event.verification}%` }}
        />
      </div>
      {!compact && (
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          Confirmed independently by{" "}
          <span className="font-semibold text-foreground">
            {event.detections} bus{event.detections > 1 ? "es" : ""}
          </span>{" "}
          at the same location · status{" "}
          <span className="font-semibold text-foreground">{event.status}</span>
        </p>
      )}
    </div>
  );
}
