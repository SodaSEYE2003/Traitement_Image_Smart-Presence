"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, CheckCircle2, AlertCircle, Loader2, RefreshCw } from "lucide-react";

interface FaceRegisterModalProps {
  studentId: string;
  studentName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function FaceRegisterModal({
  studentId,
  studentName,
  onClose,
  onSuccess,
}: FaceRegisterModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [camStatus, setCamStatus] = useState<"loading" | "active" | "error">("loading");
  const [captured, setCaptured] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);

  // Démarrer la webcam
  useEffect(() => {
    const startCam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCamStatus("active");
      } catch {
        setCamStatus("error");
        setErrorMsg("Impossible d'accéder à la caméra.");
      }
    };
    startCam();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Compte à rebours avant capture
  const startCountdown = useCallback(() => {
    setCountdown(3);
    let count = 3;
    const timer = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count === 0) {
        clearInterval(timer);
        setCountdown(null);
        capturePhoto();
      }
    }, 1000);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    setCaptured(canvas.toDataURL("image/jpeg", 0.9));
  }, []);

  const resetCapture = useCallback(() => {
    setCaptured(null);
    setUploadStatus("idle");
    setErrorMsg("");
  }, []);

  // Envoyer la photo au backend
  const registerFace = useCallback(async () => {
    if (!captured) return;
    setUploadStatus("uploading");
    try {
      const res = await fetch(captured);
      const blob = await res.blob();
      const formData = new FormData();
      formData.append("file", blob, "face.jpg");

      const response = await fetch(`${API_BASE}/api/detection/register/${studentId}`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setUploadStatus("success");
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      } else {
        const data = await response.json();
        setErrorMsg(data.detail || "Aucun visage détecté. Réessayez.");
        setUploadStatus("error");
      }
    } catch {
      setErrorMsg("Erreur de connexion au serveur.");
      setUploadStatus("error");
    }
  }, [captured, studentId, onSuccess, onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-700/60 px-6 py-4">
            <div>
              <h3 className="text-lg font-bold text-white">Enregistrer le visage</h3>
              <p className="text-sm text-slate-400">{studentName}</p>
            </div>
            <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Corps */}
          <div className="flex flex-col items-center gap-5 p-6">
            {/* Zone caméra */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <video
                ref={videoRef}
                className={`h-full w-full object-cover [transform:scaleX(-1)] ${captured ? "hidden" : ""}`}
                muted
                playsInline
              />
              {captured && <img src={captured} alt="Capture" className="h-full w-full object-cover" />}
              <canvas ref={canvasRef} className="hidden" />

              {camStatus === "loading" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
                </div>
              )}

              {camStatus === "error" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <AlertCircle className="h-8 w-8 text-red-400" />
                  <p className="text-sm text-red-300">{errorMsg}</p>
                </div>
              )}

              {countdown !== null && (
                <motion.div
                  key={countdown}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <span className="font-mono text-8xl font-bold text-white drop-shadow-lg">{countdown}</span>
                </motion.div>
              )}

              {/* Cadre de guidage */}
              {camStatus === "active" && !captured && countdown === null && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-48 w-36 rounded-full border-2 border-dashed border-blue-400/60" />
                </div>
              )}

              {uploadStatus === "success" && (
                <div className="absolute inset-0 flex items-center justify-center bg-green-950/60">
                  <CheckCircle2 className="h-16 w-16 text-green-400" />
                </div>
              )}
            </div>

            {!captured && camStatus === "active" && (
              <p className="text-center text-sm text-slate-400">
                Placez votre visage dans le cadre, regardez la caméra, puis cliquez sur <strong className="text-white">Capturer</strong>.
              </p>
            )}

            {uploadStatus === "error" && (
              <div className="flex w-full items-center gap-2 rounded-lg border border-red-700/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Boutons */}
            <div className="flex w-full gap-3">
              {!captured ? (
                <button
                  onClick={startCountdown}
                  disabled={camStatus !== "active" || countdown !== null}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  {countdown !== null ? `Capture dans ${countdown}…` : "Capturer"}
                </button>
              ) : (
                <>
                  <button
                    onClick={resetCapture}
                    disabled={uploadStatus === "uploading" || uploadStatus === "success"}
                    className="flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reprendre
                  </button>
                  <button
                    onClick={registerFace}
                    disabled={uploadStatus === "uploading" || uploadStatus === "success"}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
                  >
                    {uploadStatus === "uploading" ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Enregistrement…</>
                    ) : uploadStatus === "success" ? (
                      <><CheckCircle2 className="h-4 w-4" /> Enregistré !</>
                    ) : (
                      <><CheckCircle2 className="h-4 w-4" /> Valider</>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
