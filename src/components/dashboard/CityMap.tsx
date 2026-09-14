import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Locate, Camera, Satellite, Radio } from "lucide-react";
import { eventMeta, severityLabel, type RoadEvent } from "@/data/fleet";
import { useApp } from "@/state/appStore";
import { useSimulatedBuses, formatGps, TICK_MS, type LiveBus } from "@/simulation/busSimulator";
import { VerificationMeter } from "./VerificationMeter";

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export type Selection =
  | { kind: "bus"; id: string }
  | { kind: "event"; id: string }
  | null;

export function CityMap({
  selection,
  onSelect,
  showBuses,
  showEvents,
  focus,
  events,
}: {
  selection: Selection;
  onSelect: (s: Selection) => void;
  showBuses: boolean;
  showEvents: boolean;
  focus: { x: number; y: number; token: number } | null;
  events: RoadEvent[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stateRef = useRef({ zoom, offset });
  stateRef.current = { zoom, offset };

  const zoomAt = useCallback((next: number, px: number, py: number) => {
    const { zoom: z, offset: o } = stateRef.current;
    const clamped = clamp(next, MIN_ZOOM, MAX_ZOOM);
    const k = clamped / z;
    setZoom(clamped);
    setOffset({ x: px - (px - o.x) * k, y: py - (py - o.y) * k });
  }, []);

  const wheelRef = useRef((e: WheelEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
    const next = stateRef.current.zoom * Math.exp(-dy * 0.0018);
    zoomAt(next, e.clientX - rect.left, e.clientY - rect.top);
  });
  wheelRef.current = (e: WheelEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
    const next = stateRef.current.zoom * Math.exp(-dy * 0.0018);
    zoomAt(next, e.clientX - rect.left, e.clientY - rect.top);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelRef.current(e);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Focus request from the alerts panel: centre the point at 2.4x zoom.
  useEffect(() => {
    if (!focus) return;
    const el = containerRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const z = 2.4;
    setZoom(z);
    setOffset({
      x: width / 2 - (focus.x / 100) * width * z,
      y: height / 2 - (focus.y / 100) * height * z,
    });
  }, [focus]);

  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  // Simulated GPS feed — swap this hook for a live API later.
  const { settings } = useApp();
  const buses = useSimulatedBuses(settings.simulationRunning);

  const selectedBus = selection?.kind === "bus" ? buses.find((b) => b.id === selection.id) : undefined;
  const selectedEvent =
    selection?.kind === "event" ? events.find((e) => e.id === selection.id) : undefined;

  const inv = 1 / zoom;

  return (
    <div className="relative flex-1 overflow-hidden rounded-xl border border-border bg-map shadow-panel">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setOffset({
            x: drag.current.ox + (e.clientX - drag.current.x),
            y: drag.current.oy + (e.clientY - drag.current.y),
          });
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        className={`absolute inset-0 touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <div
          className="absolute inset-0 origin-top-left"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
        >
          <CityCanvas />

          {showEvents &&
            events.map((ev) => (
              <MarkerShell key={ev.id} x={ev.x} y={ev.y} inv={inv} z={selectedEvent?.id === ev.id ? 30 : 10}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect({ kind: "event", id: ev.id });
                  }}
                  title={`${ev.category} · ${ev.location}`}
                  className="grid size-6 place-items-center rounded-md border border-white/70 text-[11px] leading-none text-white shadow-marker transition-transform hover:scale-110"
                  style={{ backgroundColor: eventMeta[ev.category].color }}
                >
                  {eventMeta[ev.category].glyph}
                </button>
                {selectedEvent?.id === ev.id && <EventPopup event={ev} />}
              </MarkerShell>
            ))}

          {showBuses &&
            buses.map((bus) => (
              <MarkerShell key={bus.id} x={bus.x} y={bus.y} inv={inv} z={selectedBus?.id === bus.id ? 40 : 20} smooth>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect({ kind: "bus", id: bus.id });
                  }}
                  className={`flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold shadow-marker transition-transform hover:scale-105 ${
                    selectedBus?.id === bus.id
                      ? "border-signal bg-command text-command-foreground"
                      : "border-white bg-fleet text-white"
                  }`}
                >
                  <span className="text-[9px]">🚌</span>
                  {bus.serial}
                </button>
                {selectedBus?.id === bus.id && <BusPopup bus={bus} />}
              </MarkerShell>
            ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
        <div className="pointer-events-auto rounded-lg border border-border bg-card/95 px-3 py-2 text-xs shadow-panel backdrop-blur">
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Live city map
          </p>
          <p className="mt-1 text-foreground">
            {buses.length} buses tracked · {events.length} open detections
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ok">
            <Radio className="size-3 animate-pulse" strokeWidth={2.4} />
            Simulated GPS · live
          </span>
        </div>
        <div className="pointer-events-auto flex flex-col gap-1.5">
          <MapButton onClick={() => zoomAt(zoom * 1.4, halfW(containerRef), halfH(containerRef))}>
            <Plus className="size-4" />
          </MapButton>
          <MapButton onClick={() => zoomAt(zoom / 1.4, halfW(containerRef), halfH(containerRef))}>
            <Minus className="size-4" />
          </MapButton>
          <MapButton
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
          >
            <Locate className="size-4" />
          </MapButton>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-border bg-card/95 px-3 py-2 shadow-panel backdrop-blur">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Event legend
        </p>
        <div className="mt-1.5 grid grid-cols-3 gap-x-4 gap-y-1">
          {Object.entries(eventMeta).map(([label, meta]) => (
            <span key={label} className="flex items-center gap-1.5 text-[11px] text-foreground">
              <span
                className="grid size-3.5 place-items-center rounded-[3px] text-[8px] leading-none text-white"
                style={{ backgroundColor: meta.color }}
              >
                {meta.glyph}
              </span>
              {label}
            </span>
          ))}
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-3 right-3 text-[10px] text-muted-foreground">
        Scroll to zoom · drag to pan · zoom {zoom.toFixed(1)}×
      </p>
    </div>
  );
}

const halfW = (r: React.RefObject<HTMLDivElement | null>) =>
  (r.current?.getBoundingClientRect().width ?? 0) / 2;
const halfH = (r: React.RefObject<HTMLDivElement | null>) =>
  (r.current?.getBoundingClientRect().height ?? 0) / 2;

function MapButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="grid size-8 place-items-center rounded-lg border border-border bg-card/95 text-foreground shadow-panel backdrop-blur transition-colors hover:bg-secondary"
    >
      {children}
    </button>
  );
}

function MarkerShell({
  x,
  y,
  inv,
  z,
  smooth,
  children,
}: {
  x: number;
  y: number;
  inv: number;
  z: number;
  smooth?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        zIndex: z,
        transition: smooth ? `left ${TICK_MS}ms linear, top ${TICK_MS}ms linear` : undefined,
      }}
    >
      <div
        className="relative"
        style={{ transform: `translate(-50%, -50%) scale(${inv})`, transformOrigin: "center" }}
      >
        {children}
      </div>
    </div>
  );
}

function PopupShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-64 -translate-x-1/2 rounded-xl border border-border bg-card p-3.5 text-left shadow-popup">
      {children}
    </div>
  );
}

function BusPopup({ bus }: { bus: LiveBus }) {
  return (
    <PopupShell>
      <div className="flex items-center justify-between">
        <p className="font-display text-base font-semibold text-foreground">{bus.serial}</p>
        <span className="rounded-full bg-fleet-soft px-2 py-0.5 text-[10px] font-semibold text-fleet">
          Route {bus.route}
        </span>
      </div>
      <dl className="mt-2.5 space-y-1 text-[11.5px]">
        <Row k="Driver" v={bus.driver} />
        <Row k="Conductor" v={bus.conductor} />
        <Row k="Location" v={bus.location} />
        <Row k="Status" v={bus.status} />
        <Row k="Speed" v={`${bus.speed} km/h`} />
        <Row k="GPS (simulated)" v={formatGps(bus.lat, bus.lng)} />
        <Row k="Heading" v={`${Math.round((bus.heading + 360) % 360)}°`} />
        <Row k="Trip" v={`${bus.trip}/${bus.tripsPlanned}`} />
        <Row k="Trips completed today" v={`${bus.tripsCompleted}`} />
        <Row k="Fare collected" v={`₹${bus.fareToday.toLocaleString("en-IN")}`} />
        <Row k="Started" v={bus.startTime} />
        <Row k="Expected end" v={bus.expectedEnd} />
      </dl>
      <div className="mt-2.5 flex gap-1.5 border-t border-border pt-2.5">
        <StatusChip icon={<Camera className="size-3" />} label="Camera" ok={bus.camera === "Online"} />
        <StatusChip icon={<Satellite className="size-3" />} label="GPS" ok={bus.gps === "Online"} />
      </div>
    </PopupShell>
  );
}

function EventPopup({ event }: { event: RoadEvent }) {
  const meta = eventMeta[event.category];
  return (
    <PopupShell>
      <div className="flex items-center gap-2">
        <span
          className="grid size-5 place-items-center rounded-[5px] text-[10px] text-white"
          style={{ backgroundColor: meta.color }}
        >
          {meta.glyph}
        </span>
        <p className="font-display text-sm font-semibold text-foreground">{event.category}</p>
        <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${sevChip(event.severity)}`}>
          {severityLabel[event.severity]}
        </span>
      </div>
      <dl className="mt-2.5 space-y-1 text-[11.5px]">
        <Row k="Event ID" v={`#${event.id}`} />
        <Row k="Detected by" v={`${event.detectedBy} (+${event.detections - 1} more buses)`} />
        <Row k="Time" v={event.time} />
        <Row k="Location" v={event.location} />
        <Row k="GPS" v={event.gps} />
        <Row k="AI confidence" v={`${event.confidence}%`} />
      </dl>
      <div className="mt-2.5 border-t border-border pt-2.5">
        <VerificationMeter event={event} />
      </div>
    </PopupShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-[42%] shrink-0 text-muted-foreground">{k}</dt>
      <dd className="flex-1 font-medium text-foreground">{v}</dd>
    </div>
  );
}

function StatusChip({ icon, label, ok }: { icon: React.ReactNode; label: string; ok: boolean }) {
  return (
    <span
      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] font-semibold ${
        ok ? "bg-ok-soft text-ok" : "bg-critical-soft text-critical"
      }`}
    >
      {icon}
      {label} {ok ? "Online" : "Offline"}
    </span>
  );
}

export function sevChip(sev: "critical" | "high" | "moderate") {
  if (sev === "critical") return "bg-critical-soft text-critical";
  if (sev === "high") return "bg-high-soft text-high";
  return "bg-moderate-soft text-moderate";
}

/** Stylised GIS basemap: districts, arterial roads, river and rail. */
function CityCanvas() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <defs>
        <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V5" fill="none" stroke="rgba(15,30,50,0.05)" strokeWidth="0.15" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="var(--map)" />
      <rect width="100" height="100" fill="url(#grid)" />

      {/* districts */}
      <path d="M4 8 H44 V38 H4 Z" fill="rgba(63,127,191,0.05)" stroke="rgba(63,127,191,0.18)" strokeWidth="0.25" />
      <path d="M48 6 H94 V42 H48 Z" fill="rgba(90,162,122,0.05)" stroke="rgba(90,162,122,0.18)" strokeWidth="0.25" />
      <path d="M6 56 H40 V94 H6 Z" fill="rgba(192,138,62,0.05)" stroke="rgba(192,138,62,0.18)" strokeWidth="0.25" />
      <path d="M56 58 H92 V92 H56 Z" fill="rgba(155,107,176,0.05)" stroke="rgba(155,107,176,0.18)" strokeWidth="0.25" />

      {/* river */}
      <path
        d="M0 70 C18 66 26 78 40 74 C56 69 62 84 80 80 C90 78 96 84 100 82"
        fill="none"
        stroke="rgba(61,148,168,0.28)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* arterials */}
      <g stroke="rgba(20,38,60,0.22)" fill="none" strokeLinecap="round">
        <path d="M0 46 H100" strokeWidth="1.1" />
        <path d="M0 24 H100" strokeWidth="0.7" />
        <path d="M46 0 V100" strokeWidth="1.1" />
        <path d="M22 0 V100" strokeWidth="0.7" />
        <path d="M72 0 V100" strokeWidth="0.7" />
        <path d="M0 88 H100" strokeWidth="0.7" />
        <path d="M0 0 L100 62" strokeWidth="0.5" />
        <path d="M100 4 L20 100" strokeWidth="0.5" />
      </g>
      <g stroke="rgba(20,38,60,0.1)" fill="none" strokeWidth="0.3">
        <path d="M0 12 H100 M0 34 H100 M0 58 H100 M0 76 H100" />
        <path d="M10 0 V100 M34 0 V100 M58 0 V100 M84 0 V100" />
      </g>

      {/* rail */}
      <path d="M0 34 C24 30 40 44 62 40 C80 37 92 46 100 44" fill="none" stroke="rgba(20,38,60,0.25)" strokeWidth="0.4" strokeDasharray="1.4 1.1" />

      <text x="24" y="14" fontSize="1.9" fill="rgba(20,38,60,0.35)" textAnchor="middle">CENTRAL ZONE</text>
      <text x="71" y="12" fontSize="1.9" fill="rgba(20,38,60,0.35)" textAnchor="middle">NORTH INDUSTRIAL</text>
      <text x="23" y="62" fontSize="1.9" fill="rgba(20,38,60,0.35)" textAnchor="middle">OLD TOWN</text>
      <text x="74" y="64" fontSize="1.9" fill="rgba(20,38,60,0.35)" textAnchor="middle">TECH CORRIDOR</text>
    </svg>
  );
}
