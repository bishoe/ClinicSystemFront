import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client";
import { GET_MY_ACTIVE_SHIFT, START_SHIFT, END_MY_SHIFT } from "./shiftQueries";
import React from "react";
import { GET_SHIFT_SETTINGS } from "./shiftSettingsQueries";
// ─── Types ────────────────────────────────────────────────────────────────────

export interface ShiftDto {
  shiftID: number;
  employeeID: number;
  employeeName: string;
  clinicID: number;
  clinicName: string;
  userID: number;
  startTime: string;
  endTime: string | null;
  isActive: boolean;
  durationHours: number;
  status: string;
}

interface ShiftContextType {
  activeShift: ShiftDto | null;
  loading: boolean;
  minutesRemaining: number | null;
  hoursElapsed: number;
  isWarning: boolean; // أقل من 15 دقيقة
  startShift: (employeeID: number, clinicID: number, userID: number) => Promise<void>;
  endShift: () => Promise<void>;
  refetch: () => void;
}

const ShiftContext = createContext<ShiftContextType | null>(null);

// ─── Constants ────────────────────────────────────────────────────────────────

const DEFAULT_SHIFT_HOURS = 8;
const WARN_BEFORE_MINUTES = 15;
const POLL_INTERVAL_MS = 60_000; // كل دقيقة

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ShiftProvider({ children, userId, employeeId, clinicId }: {
  children: ReactNode;
  userId: number;
  employeeId: number;
  clinicId: number;
}) {
  const [minutesRemaining, setMinutesRemaining] = useState<number | null>(null);
  const [hoursElapsed, setHoursElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoEndFired = useRef(false);
  const client = useApolloClient();

  const { data, loading, refetch } = useQuery(GET_MY_ACTIVE_SHIFT, {
    pollInterval: POLL_INTERVAL_MS,
    fetchPolicy: "cache-and-network",
  });

  const [startShiftMutation] = useMutation(START_SHIFT);
  const [endShiftMutation] = useMutation(END_MY_SHIFT);

  const activeShift: ShiftDto | null = data?.myActiveShift ?? null;
const { data: settingsData } = useQuery(GET_SHIFT_SETTINGS, {
  fetchPolicy: "cache-first",
});
const shiftDurationHours = settingsData?.shiftSettings?.shiftDurationHours ?? 8;
const warnBeforeMinutes  = settingsData?.shiftSettings?.shiftWarnBeforeMinutes ?? 15;
// غيّر السطر ده مؤقتاً للتجربة
    // تحذير بعد دقيقة
const autoLogout         = settingsData?.shiftSettings?.autoLogoutOnShiftEnd ?? true;
  // ─── Timer ──────────────────────────────────────────────────────────────────

  const tick = useCallback(() => {
    if (!activeShift) {
      setMinutesRemaining(null);
      setHoursElapsed(0);
      return;
    }
    const start = new Date(activeShift.startTime).getTime();
    const now = Date.now();
    const elapsedMs = now - start;
    const totalMs = shiftDurationHours * 60 * 60 * 1000;
        const remainingMs = totalMs - elapsedMs;

    setHoursElapsed(elapsedMs / (1000 * 60 * 60));
    setMinutesRemaining(Math.max(0, Math.floor(remainingMs / 60_000)));

    // Auto-end when time is up
    if (remainingMs <= 0 && !autoEndFired.current) {
      autoEndFired.current = true;
      endShiftMutation().then(() => {
        refetch();
        // logout logic يتعمل من مكان استخدام الـ hook
        if (autoLogout) window.dispatchEvent(new CustomEvent("shift:ended", { detail: { auto: true } }));
      });
    }
  }, [activeShift, endShiftMutation, refetch]);

useEffect(() => {
  tick();
  timerRef.current = setInterval(tick, 30_000);
  return () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };
}, [tick]);

// reset الـ flag بس لما الشيفت يتغير
useEffect(() => {
  autoEndFired.current = false;
}, [activeShift?.shiftID]);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  const startShift = useCallback(async (eID: number, cID: number, uID: number) => {
    await startShiftMutation({
      variables: { input: { employeeID: eID, clinicID: cID, userID: uID } },
    });
    refetch();
  }, [startShiftMutation, refetch]);

  const endShift = useCallback(async () => {
    await endShiftMutation();
    refetch();
    autoEndFired.current = false;
  }, [endShiftMutation, refetch]);

  const isWarning =
    minutesRemaining !== null &&
    minutesRemaining <= warnBeforeMinutes &&
    minutesRemaining > 0 &&
    !!activeShift;

  return (
    <ShiftContext.Provider value={{
      activeShift,
      loading,
      minutesRemaining,
      hoursElapsed,
      isWarning,
      startShift,
      endShift,
      refetch,
    }}>
      {children}
    </ShiftContext.Provider>
  );
}

export function useShift() {
  const ctx = useContext(ShiftContext);
  if (!ctx) throw new Error("useShift must be used inside ShiftProvider");
  return ctx;
}
