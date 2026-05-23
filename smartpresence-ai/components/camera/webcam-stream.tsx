"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CameraOff, Loader2, AlertCircle, Hand, ShieldCheck, ShieldX } from "lucide-react";
import { cn } from "@/lib/utils";

interface Detection {
  studentId?: string;
  studentName?: string;
  confidence: number;
  recognized: boolean;
  bbox?: number[];
}

interface DetectionResponse {
  detections: Detection[];
  faces_detected: number;
  faces_recognized: number;
  hand_raised: boolean;
  liveness_real: boolean;
  liveness_score: number;
  should_register: boolean;
  processing_time_ms: number;
}

interface WebcamStreamProps {
  className?: string;
  mode?: "attendance" | "counting";
  sessionId?: string;
  roomId?: string;
  onDetections?: (detections: Detection[], meta: Omit<DetectionResponse, "detections">) => void;
  onPeopleCount?: (count: number) => void;
  sendInterval?: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function WebcamStream({
  className,
  mode = "attendance",
  sessionId,
  roomId,
  onDetections,
  onPeopleCount,
  sendInterval = 1000,
}: WebcamStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [status, setStatus] = useState<"idle" | "loading" | "active" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [detections, setDetections] = useState<Detection[]>([]);
  const [peopleCount, setPeopleCount] = useState(0);
  const [handRaised, setHandRaised] = useState(false);
  const [livenessReal, setLivenessReal] = useState<boolean | null>(null);
  const [shouldRegister, setShouldRegister] = useState(false);
  const lastFrameTime = useRef(Date.now());
  const [fps, setFps] = useState(0);

  const startCamera = useCallback(async () => {
    setStatus("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus("active");
    } catch (e: any) {
      setErrorMsg(
        e.name === "NotAllowedError"
          ? "Accès à la caméra refusé."
          : "Impossible d'accéder à la caméra."
      );
      setStatus("error");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStatus("idle");
  }, []);

  const captureAndSend = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || status !== "active") return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const frame_b64 = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];

    const now = Date.now();
    setFps(Math.round(1000 / (now - lastFrameTime.current)));
    lastFrameTime.current = now;

    try {
      if (mode === "attendance" && sessionId) {
        const res = await fetch(`${API_BASE}/api/detection/recognize`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, frame_b64, room_id: roomId }),
        });
        if (res.ok) {
          const data: DetectionResponse = await res.json();
          setDetections(data.detections || []);
          setHandRaised(data.hand_raised);
          setLivenessReal(data.liveness_real);
          setShouldRegister(data.should_register);
          onDetections?.(data.detections || [], {
            faces_detected: data.faces_detected,
            faces_recognized: data.faces_recognized,
            hand_raised: data.hand_raised,
            liveness_real: data.liveness_real,
            liveness_score: data.liveness_score,
            should_register: data.should_register,
            processing_time_ms: data.processing_time_ms,
          });
          drawAttendanceOverlay(data.detections || [], data.hand_raised, data.liveness_real);
        }
      } else if (mode === "counting") {
        const res = await fetch(`${API_BASE}/api/detection/count`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ frame_b64, room_id: roomId || "room-1", session_id: sessionId }),
        });
        if (res.ok) {
          const data = await res.json();
          setPeopleCount(data.count);
          onPeopleCount?.(data.count);
          drawCountingOverlay(data.bboxes || []);
        }
      }
    } catch {
      // Silencieux si backend indisponible
    }
  }, [status, mode, sessionId, roomId, onDetections, onPeopleCount]);

  const drawAttendanceOverlay = (dets: Detection[], handRaised: boolean, livenessReal: boolean) => {
    const overlay = overlayRef.current;
    const video = videoRef.current;
    if (!overlay || !video) return;
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    dets.forEach((det) => {
      if (!det.bbox) return;
      const [x, y, w, h] = det.bbox;

      // Couleur selon état
      const color = !livenessReal
        ? "#ef4444"  // rouge = spoof
        : det.recognized && handRaised
        ? "#22c55e"  // vert = reconnu + main levée
        : det.recognized
        ? "#f59e0b"  // orange = reconnu mais pas de main
        : "#64748b"; // gris = non reconnu

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      // Nom de l'étudiant
      if (det.studentName) {
        ctx.fillStyle = color;
        ctx.font = "bold 14px monospace";
        ctx.fillText(det.studentName, x, y - 6);
      }

      // Icône anti-spoofing
      if (!livenessReal) {
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 12px monospace";
        ctx.fillText("⚠ SPOOF DÉTECTÉ", x, y + h + 16);
      }
    });
  };

  const drawCountingOverlay = (bboxes: number[][]) => {
    const overlay = overlayRef.current;
    const video = videoRef.current;
    if (!overlay || !video) return;
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    bboxes.forEach(([x, y, w, h]) => {
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + 12); ctx.lineTo(x, y); ctx.lineTo(x + 12, y);
      ctx.moveTo(x + w - 12, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + 12);
      ctx.moveTo(x + w, y + h - 12); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 12, y + h);
      ctx.moveTo(x + 12, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - 12);
      ctx.stroke();
    });
  };

  useEffect(() => {
    if (status === "active") {
      intervalRef.current = setInterval(captureAndSend, sendInterval);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [status, captureAndSend, sendInterval]);

  useEffect(() => { return () => stopCamera(); }, [stopCamera]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-600/50 bg-slate-900 shadow-xl shadow-black/30"
      >
        <video ref={videoRef} className={cn("h-full w-full object-cover", status !== "active" && "opacity-0")} muted playsInline />
        <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={canvasRef} className="hidden" />

        <AnimatePresence>
          {status !== "active" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="pointer-events-none absolute inset-7 rounded-xl border border-dashed border-slate-600/35" />
              {status === "idle" && (
                <>
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
                    <Camera className="h-7 w-7 text-[#93c5fd]" />
                  </div>
                  <p className="text-sm font-medium text-slate-300">Caméra non démarrée</p>
                  <button onClick={startCamera} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95">
                    Démarrer la caméra
                  </button>
                </>
              )}
              {status === "loading" && <><Loader2 className="h-10 w-10 animate-spin text-[#93c5fd]" /><p className="text-sm text-slate-400">Accès à la caméra…</p></>}
              {status === "error" && (
                <>
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-red-700 bg-red-900/40"><AlertCircle className="h-7 w-7 text-red-400" /></div>
                  <p className="max-w-xs text-center text-sm text-red-300">{errorMsg}</p>
                  <button onClick={startCamera} className="rounded-xl border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-800">Réessayer</button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {status === "active" && (
          <>
            {/* Badge LIVE */}
            <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">Live</span>
            </div>

            {/* FPS */}
            <div className="absolute right-3 top-3 rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur-sm">
              <span className="font-mono text-xs text-slate-300">{fps} fps</span>
            </div>

            {/* Indicateurs mode attendance */}
            {mode === "attendance" && (
              <div className="absolute bottom-3 left-3 flex flex-col gap-1.5">
                {/* Main levée */}
                <div className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1 backdrop-blur-sm text-xs font-semibold",
                  handRaised ? "bg-green-900/70 text-green-300" : "bg-black/60 text-slate-400"
                )}>
                  <Hand className="h-3.5 w-3.5" />
                  {handRaised ? "Main levée détectée ✓" : "Levez la main pour pointer"}
                </div>

                {/* Liveness */}
                {livenessReal !== null && (
                  <div className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 backdrop-blur-sm text-xs font-semibold",
                    livenessReal ? "bg-green-900/70 text-green-300" : "bg-red-900/70 text-red-300"
                  )}>
                    {livenessReal
                      ? <><ShieldCheck className="h-3.5 w-3.5" /> Visage réel</>
                      : <><ShieldX className="h-3.5 w-3.5" /> Photo détectée !</>
                    }
                  </div>
                )}

                {/* Enregistrement */}
                {shouldRegister && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-1.5 rounded-lg bg-green-600/80 px-2.5 py-1 backdrop-blur-sm text-xs font-bold text-white"
                  >
                    ✅ Présence enregistrée !
                  </motion.div>
                )}

                {/* Compteur */}
                <div className="rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur-sm text-xs text-slate-300">
                  <span className="font-bold text-green-400">{detections.filter(d => d.recognized).length}</span> reconnus / <span className="font-bold text-white">{detections.length}</span> détectés
                </div>
              </div>
            )}

            {/* Compteur personnes */}
            {mode === "counting" && (
              <div className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-1.5 backdrop-blur-sm">
                <span className="text-xs text-slate-300">
                  <span className="font-bold text-blue-400">{peopleCount}</span> personne{peopleCount > 1 ? "s" : ""} détectée{peopleCount > 1 ? "s" : ""}
                </span>
              </div>
            )}

            {/* Bouton stop */}
            <button onClick={stopCamera} className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1.5 backdrop-blur-sm transition hover:bg-red-900/60">
              <CameraOff className="h-3.5 w-3.5 text-slate-300" />
              <span className="text-xs text-slate-300">Arrêter</span>
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
