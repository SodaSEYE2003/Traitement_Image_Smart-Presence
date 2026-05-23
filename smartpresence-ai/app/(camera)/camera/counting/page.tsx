"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";

import { WebcamStream } from "@/components/camera/webcam-stream";
import { PulsePeopleCounter } from "@/components/camera/pulse-people-counter";
import { ActiveSessionBanner } from "@/components/camera/active-session-banner";
import { LiveClock } from "@/components/camera/live-clock";

export default function CameraCountingPage() {
  const [count, setCount] = useState(0);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [roomId, setRoomId] = useState<string>("room-1");
  const [history, setHistory] = useState<{ time: string; count: number }[]>([]);

  const handleCount = useCallback((newCount: number) => {
    setCount(newCount);
    setHistory((prev) => [
      { time: new Date().toLocaleTimeString("fr-FR"), count: newCount },
      ...prev,
    ].slice(0, 10));
  }, []);

  const handleSessionChange = useCallback((sid?: string, rid?: string) => {
    setSessionId(sid);
    if (rid) setRoomId(rid);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700/50 bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <ActiveSessionBanner onSessionChange={handleSessionChange} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="flex flex-1 flex-col items-center gap-8">

            {/* Titre */}
            <div className="w-full max-w-5xl">
              <h2 className="text-center text-3xl font-bold tracking-tight text-white md:text-5xl">
                Comptage de personnes
              </h2>
              <p className="mt-3 text-center text-sm text-slate-500 md:text-base">
                Détection automatique par IA — mise à jour toutes les 2,5 secondes.
              </p>
            </div>

            {/* Webcam réelle */}
            <WebcamStream
              className="w-full"
              mode="counting"
              sessionId={sessionId}
              roomId={roomId}
              onPeopleCount={handleCount}
              sendInterval={2500}
            />

            {/* Compteur */}
            <PulsePeopleCounter count={count} />

            {/* Historique */}
            {history.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-5xl rounded-2xl border border-slate-700/90 bg-slate-900/70 p-5"
              >
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-400">
                  Historique des comptages
                </p>
                <div className="flex flex-wrap gap-2">
                  {history.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs"
                    >
                      <span className="font-mono font-bold text-blue-400">{h.count}</span>
                      <span className="text-slate-500">{h.time}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Horloge */}
          <div className="flex shrink-0 justify-end lg:w-[280px]">
            <LiveClock large />
          </div>
        </div>
      </div>
    </div>
  );
}
