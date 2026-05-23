import type { Session, SessionStatus } from "./academic-data";

export const SESSIONS_KEY = "smartpresence_sessions";

export function readSessions(): Session[] {
  if (typeof window === "undefined") return getSampleSessions();
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return getSampleSessions();
    return JSON.parse(raw) as Session[];
  } catch {
    return getSampleSessions();
  }
}

function getSampleSessions(): Session[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    {
      id: "session-1",
      classId: "L1",
      subjectId: "Base de données",
      roomId: "room-1", // Salle A
      date: today,
      startTime: "08:00",
      endTime: "10:00",
      status: "planned",
    },
    {
      id: "session-2",
      classId: "L2",
      subjectId: "Intelligence Artificielle",
      roomId: "room-2", // Amphi 1
      date: today,
      startTime: "10:00",
      endTime: "12:00",
      status: "ongoing",
    },
    {
      id: "session-3",
      classId: "M1",
      subjectId: "Réseaux",
      roomId: "room-3", // Lab Info
      date: today,
      startTime: "14:00",
      endTime: "16:00",
      status: "planned",
    },
  ];
}

export function writeSessions(sessions: Session[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  window.dispatchEvent(new Event("smartpresence-sessions-updated"));
}

export function addSession(session: Omit<Session, "id">) {
  const sessions = readSessions();
  const newSession: Session = {
    ...session,
    id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  };
  sessions.push(newSession);
  writeSessions(sessions);
  return newSession;
}

export function updateSessionStatus(sessionId: string, status: SessionStatus) {
  const sessions = readSessions();
  const sessionIndex = sessions.findIndex(s => s.id === sessionId);
  if (sessionIndex !== -1) {
    sessions[sessionIndex].status = status;
    writeSessions(sessions);
  }
}

export function getOngoingSessionInRoom(roomId: string): Session | null {
  const sessions = readSessions();
  return sessions.find(s => s.roomId === roomId && s.status === "ongoing") || null;
}

export function getAllOngoingSessions(): Session[] {
  const sessions = readSessions();
  return sessions.filter(s => s.status === "ongoing");
}

// Legacy functions for backward compatibility
export const ACTIVE_SESSION_KEY = "smartpresence_active_session";

export interface ActiveSession {
  className: string;
  subjectName: string;
  sessionName?: string;
  startedAt: string;
}

export function readActiveSession(): ActiveSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ActiveSession;
  } catch {
    return null;
  }
}

export function writeActiveSession(session: ActiveSession) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("smartpresence-session-updated"));
}

export function clearActiveSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  window.dispatchEvent(new Event("smartpresence-session-updated"));
}

