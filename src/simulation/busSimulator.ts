// Client-side simulated GPS source.
// This module is the ONLY place that produces bus positions. To move to a real
// backend later, replace `useSimulatedBuses` internals with an API/websocket
// subscription that emits the same `LiveBus[]` shape.

import { useEffect, useState } from "react";
import { buses, type Bus } from "@/data/fleet";

export type BusStatus = "Moving" | "At stop" | "Idle";

export type LiveBus = Bus & {
  /** simulated GPS */
  lat: number;
  lng: number;
  /** degrees, 0 = north, clockwise */
  heading: number;
  status: BusStatus;
};

/** How often the simulated GPS "ping" arrives (ms). */
export const TICK_MS = 1200;

type Point = { x: number; y: number };

/** Predefined loops over the demo map area (normalized 0-100 coords). */
const routePaths: Record<string, Point[]> = {
  "R-12": [
    { x: 12, y: 46 },
    { x: 30, y: 46 },
    { x: 46, y: 52 },
    { x: 62, y: 52 },
    { x: 78, y: 60 },
    { x: 90, y: 66 },
    { x: 72, y: 70 },
    { x: 46, y: 62 },
    { x: 22, y: 52 },
  ],
  "R-07": [
    { x: 68, y: 72 },
    { x: 56, y: 62 },
    { x: 46, y: 46 },
    { x: 40, y: 34 },
    { x: 56, y: 30 },
    { x: 72, y: 40 },
    { x: 72, y: 56 },
    { x: 60, y: 78 },
  ],
  "R-21": [
    { x: 46, y: 12 },
    { x: 62, y: 12 },
    { x: 80, y: 24 },
    { x: 86, y: 42 },
    { x: 72, y: 46 },
    { x: 56, y: 34 },
    { x: 46, y: 22 },
    { x: 34, y: 16 },
  ],
  "R-33": [
    { x: 12, y: 84 },
    { x: 24, y: 90 },
    { x: 38, y: 82 },
    { x: 34, y: 68 },
    { x: 22, y: 60 },
    { x: 10, y: 66 },
    { x: 8, y: 76 },
  ],
};

/** Map-space (0-100) to plausible Chennai-area GPS. */
export function toGps(x: number, y: number) {
  return { lat: 13.16 - (y / 100) * 0.26, lng: 80.13 + (x / 100) * 0.2 };
}

export function formatGps(lat: number, lng: number) {
  return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
}

type SimState = {
  bus: Bus;
  path: Point[];
  /** index of the segment currently being travelled */
  seg: number;
  /** 0-1 progress along the current segment */
  t: number;
  /** ticks remaining of a stop dwell */
  dwell: number;
  speed: number;
  heading: number;
};

const pathLen = (p: Point[]) => p.length;

/** Non-optional waypoint access (paths are never empty). */
const at = (p: Point[], i: number): Point => p[((i % p.length) + p.length) % p.length]!;

function segmentLength(path: Point[], seg: number) {
  const a = at(path, seg);
  const b = at(path, seg + 1);
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function createStates(): SimState[] {
  const perRoute: Record<string, number> = {};
  return buses.map((bus) => {
    const path = routePaths[bus.route] ?? routePaths["R-12"]!;
    const n = perRoute[bus.route] ?? 0;
    perRoute[bus.route] = n + 1;
    // Spread buses of the same route around their loop so they never overlap.
    const start = (n * pathLen(path)) / 4;
    const seg = Math.floor(start) % pathLen(path);
    return {
      bus,
      path,
      seg,
      t: start - Math.floor(start),
      dwell: 0,
      speed: bus.speed > 0 ? bus.speed : 18,
      heading: 0,
    };
  });
}

function project(s: SimState): LiveBus {
  const a = at(s.path, s.seg);
  const b = at(s.path, s.seg + 1);
  const x = a.x + (b.x - a.x) * s.t;
  const y = a.y + (b.y - a.y) * s.t;
  const { lat, lng } = toGps(x, y);
  const status: BusStatus = s.dwell > 0 ? "At stop" : s.speed === 0 ? "Idle" : "Moving";
  return {
    ...s.bus,
    x,
    y,
    lat,
    lng,
    heading: s.heading,
    speed: s.dwell > 0 ? 0 : Math.round(s.speed),
    status,
  };
}

function advance(s: SimState) {
  if (s.dwell > 0) {
    s.dwell -= 1;
    return;
  }
  const a = at(s.path, s.seg);
  const b = at(s.path, s.seg + 1);
  s.heading = (Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI;

  // Gentle speed drift so readings look like real telemetry.
  s.speed = Math.max(8, Math.min(60, s.speed + (Math.random() - 0.5) * 6));

  // Map-units travelled this tick (tuned so a loop takes a couple of minutes).
  const step = (s.speed * (TICK_MS / 1000)) / 90;
  s.t += step / Math.max(0.001, segmentLength(s.path, s.seg));

  while (s.t >= 1) {
    s.t -= 1;
    // Loop back to the first waypoint when the route ends.
    s.seg = (s.seg + 1) % pathLen(s.path);
    if (Math.random() < 0.25) s.dwell = 1; // brief stop at a waypoint
  }
}

/** Subscribe to the simulated GPS feed. Pass `false` to pause the feed. */
export function useSimulatedBuses(running = true): LiveBus[] {
  const [states] = useState(createStates);
  const [live, setLive] = useState<LiveBus[]>(() => states.map(project));

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      states.forEach(advance);
      setLive(states.map(project));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [states, running]);

  return live;
}
