
import { useCallback, useEffect, useState } from "react";

const SESSION_KEY = "kaintap_session";
const TIMEOUT_MS = 10 * 60 * 1000;

type KioskSession = {
  studentId: string;
  lastActivity: number;
};

function getSavedSession(): KioskSession | null {
  try {
    const saved = localStorage.getItem(SESSION_KEY);

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    // Support the earlier session format too.
    const studentId =
      typeof parsed.studentId === "string"
        ? parsed.studentId
        : typeof parsed.student?.studentId === "string"
          ? parsed.student.studentId
          : null;

    const lastActivity = Number(parsed.lastActivity);

    if (
      studentId === null ||
      !Number.isFinite(lastActivity) ||
      lastActivity <= 0 ||
      Date.now() - lastActivity >= TIMEOUT_MS
    ) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return {
      studentId,
      lastActivity,
    };
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function useKioskSession() {
  const [session, setSession] = useState<KioskSession | null>(
    () => getSavedSession()
  );

  const startSession = useCallback((studentId: string) => {
    const newSession: KioskSession = {
      studentId: studentId.trim().replace(/\D/g, ""),
      lastActivity: Date.now(),
    };

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify(newSession)
    );

    setSession(newSession);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const isAuthenticated = session !== null;
  const studentId = session?.studentId ?? "";

  useEffect(() => {
    if (!isAuthenticated) return;

    let lastRecorded = 0;

    const recordActivity = () => {
      const now = Date.now();

      // Avoid excessive localStorage writes.
      if (now - lastRecorded < 1000) return;

      lastRecorded = now;

      const current = getSavedSession();

      if (!current) {
        setSession(null);
        return;
      }

      const updatedSession = {
        ...current,
        lastActivity: now,
      };

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(updatedSession)
      );
    };

    const checkTimeout = () => {
      const current = getSavedSession();

      if (!current) {
        logout();
      }
    };

    const activityEvents = [
      "pointerdown",
      "pointermove",
      "keydown",
      "touchstart",
      "scroll",
      "wheel",
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(event, recordActivity, {
        passive: true,
      });
    });

    const intervalId = window.setInterval(
      checkTimeout,
      1000
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkTimeout();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_KEY) {
        const updated = getSavedSession();
        setSession(updated);

        if (!updated) {
          logout();
        }
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.addEventListener("storage", handleStorage);

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, recordActivity);
      });

      window.clearInterval(intervalId);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, [isAuthenticated, logout]);

  return {
    studentId,
    isAuthenticated,
    startSession,
    logout,
  };
}
