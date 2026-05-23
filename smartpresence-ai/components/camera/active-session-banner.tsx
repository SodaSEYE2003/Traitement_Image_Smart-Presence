"use client";

import { useEffect, useState } from "react";
import { BookOpen, GraduationCap, MapPin } from "lucide-react";

import { getOngoingSessionInRoom, readSessions } from "@/lib/session-store";
import { SAMPLE_ROOMS, type Room } from "@/lib/academic-data";

const ROOMS_KEY = "smartpresence_rooms";

function readRooms(): Room[] {
  if (typeof window === "undefined") return SAMPLE_ROOMS;
  try {
    const raw = window.localStorage.getItem(ROOMS_KEY);
    if (!raw) return SAMPLE_ROOMS;
    return JSON.parse(raw) as Room[];
  } catch {
    return SAMPLE_ROOMS;
  }
}

interface ActiveSessionBannerProps {
  onSessionChange?: (sessionId?: string, roomId?: string) => void;
}

export function ActiveSessionBanner({ onSessionChange }: ActiveSessionBannerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentSession, setCurrentSession] = useState<any>(null);

  useEffect(() => {
    const loadedRooms = readRooms();
    setRooms(loadedRooms);
    if (loadedRooms.length > 0) {
      setSelectedRoomId(loadedRooms[0].id);
    }
  }, []);

  useEffect(() => {
    if (selectedRoomId) {
      const session = getOngoingSessionInRoom(selectedRoomId);
      setCurrentSession(session);
      onSessionChange?.(session?.id, selectedRoomId);
    } else {
      setCurrentSession(null);
      onSessionChange?.(undefined, undefined);
    }
  }, [selectedRoomId]);

  useEffect(() => {
    const refreshSession = () => {
      if (selectedRoomId) {
        const session = getOngoingSessionInRoom(selectedRoomId);
        setCurrentSession(session);
        onSessionChange?.(session?.id, selectedRoomId);
      }
    };
    window.addEventListener("smartpresence-sessions-updated", refreshSession);
    return () => window.removeEventListener("smartpresence-sessions-updated", refreshSession);
  }, [selectedRoomId]);

  const getRoomName = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    return room?.roomName || roomId;
  };

  return (
    <div className="space-y-4">
      {/* Sélection de la salle */}
      <div className="flex items-center gap-4">
        <label htmlFor="room-select" className="text-sm font-medium text-slate-300">
          Salle sélectionnée:
        </label>
        <select
          id="room-select"
          className="h-10 rounded-xl border border-slate-600/60 bg-slate-800/80 px-3 text-sm text-slate-100 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          value={selectedRoomId}
          onChange={(e) => setSelectedRoomId(e.target.value)}
        >
          <option value="">Sélectionner une salle</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.roomName} {room.building ? `(${room.building})` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Session en cours */}
      {currentSession ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-600/60 bg-slate-900/80 px-4 py-3 text-sm text-slate-100">
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5">
            <GraduationCap className="h-4 w-4 text-[#93c5fd]" />
            {currentSession.classId}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5">
            <BookOpen className="h-4 w-4 text-[#93c5fd]" />
            {currentSession.subjectId}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5">
            <MapPin className="h-4 w-4 text-[#93c5fd]" />
            {getRoomName(currentSession.roomId)}
          </span>
          <span className="text-slate-400">
            {currentSession.startTime} - {currentSession.endTime}
          </span>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-500/35 bg-amber-50/10 px-4 py-3 text-sm font-medium text-amber-200">
          {selectedRoomId
            ? `Aucun cours en cours dans la salle ${getRoomName(selectedRoomId)}`
            : "Sélectionnez une salle pour afficher les informations de session"}
        </div>
      )}
    </div>
  );
}
