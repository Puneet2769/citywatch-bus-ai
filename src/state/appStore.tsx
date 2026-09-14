// Central client-side app state. Swap the initial data for API reads later —
// the component tree only depends on this context's shape.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { events as seedEvents, type RoadEvent } from "@/data/fleet";

export type RepairStage = "Reported" | "Scheduled" | "In progress" | "Resolved";

export type ManagedEvent = RoadEvent & {
  repair: RepairStage;
  dismissed: boolean;
};

export type Settings = {
  simulationRunning: boolean;
  showBuses: boolean;
  showEvents: boolean;
  autoVerifyAt: number;
  compactAlerts: boolean;
};

type Ctx = {
  events: ManagedEvent[];
  activeEvents: ManagedEvent[];
  verify: (id: string) => void;
  dismiss: (id: string) => void;
  restore: (id: string) => void;
  setRepair: (id: string, stage: RepairStage) => void;
  addConfirmation: (id: string) => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  readIds: string[];
  markAllRead: () => void;
  markRead: (id: string) => void;
  unreadCount: number;
};

const AppContext = createContext<Ctx | null>(null);

const initial: ManagedEvent[] = seedEvents.map((e) => ({
  ...e,
  repair: e.status === "Verified" ? "Scheduled" : "Reported",
  dismissed: false,
}));

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<ManagedEvent[]>(initial);
  const [settings, setSettings] = useState<Settings>({
    simulationRunning: true,
    showBuses: true,
    showEvents: true,
    autoVerifyAt: 85,
    compactAlerts: false,
  });
  const [readIds, setReadIds] = useState<string[]>([]);

  const patch = useCallback((id: string, fn: (e: ManagedEvent) => ManagedEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? fn(e) : e)));
  }, []);

  const verify = useCallback(
    (id: string) =>
      patch(id, (e) => ({
        ...e,
        status: "Verified",
        verification: Math.max(e.verification, 90),
        repair: e.repair === "Reported" ? "Scheduled" : e.repair,
      })),
    [patch],
  );

  const dismiss = useCallback((id: string) => patch(id, (e) => ({ ...e, dismissed: true })), [patch]);
  const restore = useCallback((id: string) => patch(id, (e) => ({ ...e, dismissed: false })), [patch]);

  const setRepair = useCallback(
    (id: string, stage: RepairStage) => patch(id, (e) => ({ ...e, repair: stage })),
    [patch],
  );

  const addConfirmation = useCallback(
    (id: string) =>
      patch(id, (e) => {
        const detections = e.detections + 1;
        const verification = Math.min(99, e.verification + 6);
        return {
          ...e,
          detections,
          verification,
          status: verification >= 85 ? "Verified" : verification >= 50 ? "Under review" : "Unverified",
        };
      }),
    [patch],
  );

  const updateSettings = useCallback(
    (p: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...p })),
    [],
  );

  const markAllRead = useCallback(() => setEvents((prev) => {
    setReadIds(prev.map((e) => e.id));
    return prev;
  }), []);

  const markRead = useCallback(
    (id: string) => setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id])),
    [],
  );

  const value = useMemo<Ctx>(() => {
    const activeEvents = events.filter((e) => !e.dismissed);
    return {
      events,
      activeEvents,
      verify,
      dismiss,
      restore,
      setRepair,
      addConfirmation,
      settings,
      updateSettings,
      readIds,
      markAllRead,
      markRead,
      unreadCount: activeEvents.filter((e) => !readIds.includes(e.id)).length,
    };
  }, [events, verify, dismiss, restore, setRepair, addConfirmation, settings, updateSettings, readIds, markAllRead, markRead]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppStoreProvider");
  return ctx;
}
