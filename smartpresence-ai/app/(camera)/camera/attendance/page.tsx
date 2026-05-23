"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Clock } from "lucide-react";

import { WebcamStream } from "@/components/camera/webcam-stream";
import { LiveClock } from "@/components/camera/live-clock";
import { ActiveSessionBanner } from "@/components/camera/active-session-banner";

interface Detection {
  studentId?: string;
  studentName?: string;
  confidence: number;
  recognized: boolean;
}

interface RecognizedStudent {
  studentId: string;
  studentName: string;
  confidence: number;
  detectedAt: Date;
}

export default function CameraAttendancePage() {
  const [facesDetected, setFacesDetected] = useState(0);
  const [recognized, setRecognized] = useState<RecognizedStudent[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [roomId, setRoomId] = useState<string | undefined>(undefined);

  const handleDetections = useCallback((detections: Detection[]) => {
    setFacesDetected(detections.length);

    // Ajouter les nouveaux étudiants reconnus à la liste
    detections.forEach((det) => {
      if (det.recognized && det.studentId && det.studentName) {
        setRecognized((prev) => {
          const exists = prev.find((s) => s.studentId === det.studentId);
          if (exists) return prev;
          return [
            { studentId: det.studentId!, studentName: det.studentName!, confidence: det.confidence, detectedAt: new Date() },
            ...prev,
          ].slice(0, 20); // garder max 20
        });
      }
    });
  }, []);

  // Callback quand la session/salle change dans le banner
  const handleSessionChange = useCallback((sid?: string, rid?: string) => {
    setSessionId(sid);
    setRoomId(rid);
    setRecognized([]); // reset si on change de session
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700/50 bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <ActiveSessionBanner onSessionChange={handleSessionChange} />
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-1 flex-col items-center gap-6">

            {/* Titre + compteur */}
            <div className="flex w-full max-w-5xl flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                  Détection de présence faciale
                </h2>
                <p className="mt-3 max-w-xl text-lg text-slate-400">
                  Les visages sont analysés automatiquement toutes les 2,5 secondes.
                </p>
              </div>
              <motion.div
                key={facesDetected}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-slate-600 bg-slate-800/50 px-6 py-4 text-center"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-400">
                  Analyse en cours…
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-white">
                  {String(facesDetected).padStart(2, "0")}
                </p>
                <p className="text-sm text-slate-400">Visages détectés</p>
              </motion.div>
            </div>

            {/* Webcam réelle */}
            <WebcamStream
              className="w-full"
              mode="attendance"
              sessionId={sessionId}
              roomId={roomId}
              onDetections={handleDetections}
              sendInterval={2500}
            />

            {/* Statut session */}
            <div className="flex w-full max-w-5xl flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-700/90 bg-slate-900/70 px-6 py-5 shadow-lg shadow-black/20">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Statut de la session
                </p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {sessionId ? "Enregistrement actif" : "Aucune session sélectionnée"}
                </p>
              </div>
              <div className="max-w-lg rounded-xl border border-slate-700 bg-slate-950/80 px-5 py-4 text-center text-lg font-semibold leading-relaxed text-slate-200 md:text-xl">
                Regardez la caméra pour être marqué présent
              </div>
            </div>

            {/* Liste des étudiants reconnus */}
            <AnimatePresence mode="popLayout">
              {recognized.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-5xl rounded-2xl border border-slate-700/90 bg-slate-900/70 p-5"
                >
                  <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-400">
                    Étudiants reconnus — {recognized.length}
                  </p>
                  <div className="flex flex-col gap-2">
                    {recognized.map((s) => (
                      <motion.div
                        key={s.studentId}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between rounded-xl border border-green-800/40 bg-green-950/30 px-4 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-green-400" />
                          <span className="font-semibold text-white">{s.studentName}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-green-400">
                            {Math.round(s.confidence * 100)}% confiance
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3 w-3" />
                            {s.detectedAt.toLocaleTimeString("fr-FR")}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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
