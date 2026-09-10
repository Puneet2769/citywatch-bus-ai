import { ShieldCheck, ShieldQuestion, ShieldAlert } from "lucide-react";
import type { RoadEvent } from "@/data/fleet";

export function VerificationMeter({ event, compact = false }: { event: RoadEvent; compact?: boolean }) {
  const tone =
    event.status === "Verified" ? "ok" : event.status === "Under review" ? "high" : "moderate";
  const Icon =
    event.status === "Verified" ? ShieldCheck : event.status === "Under review" ? ShieldQuestion : ShieldAlert;

  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Icon className={`size-3.5 text-${tone}`} strokeWidth={2} />
          Verification score
        </span>
        <span className="font-semibold text-foreground">{event.verification}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full bg-${tone} transition-[width] duration-500`}
          style={{ width: `${event.verification}%` }}
        />
      </div>
      {!compact && (
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          Confirmed independently by <span className="font-semibold text-foreground">{event.detections} bus{event.detections > 1 ? "es" : ""}</span> at
          the same location · status{" "}
          <span className="font-semibold text-foreground">{event.status}</span>
        </p>
      )}
    </div>
  );
}
