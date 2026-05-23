"use client";

import { useEffect, useState } from "react";
import type { Metadata } from "next";
import { CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const CLASSES = [
  { id: "class-L1", name: "L1" },
  { id: "class-L2", name: "L2" },
  { id: "class-L3", name: "L3" },
  { id: "class-M1", name: "M1" },
  { id: "class-M2", name: "M2" },
];

type Session = {
  id: string;
  class_id: string;
  subject_id: string;
  subject_name?: string;
  room_name?: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
};

type Attendance = {
  id: string;
  student_id: string;
  student_name?: string;
  status: "present" | "absent" | "late";
  detected_at?: string;
  confidence?: number;
};

type Summary = {
  total_students: number;
  present: number;
  absent: number;
  late: number;
  rate: number;
};

type SessionWithAttendance = Session & {
  attendances: Attendance[];
  summary: Summary | null;
  expanded: boolean;
};

type GroupedSessions = {
  [classId: string]: SessionWithAttendance[];
};

export default function AttendancePage() {
  const [grouped, setGrouped] = useState<GroupedSessions>({});
  const [loading, setLoading] = useState(true);
  const [filterClass, setFilterClass] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/sessions/`);
      if (!res.ok) return;
      const sessions: Session[] = await res.json();

      // Grouper par classe
      const groups: GroupedSessions = {};
      for (const s of sessions) {
        if (!groups[s.class_id]) groups[s.class_id] = [];
        groups[s.class_id].push({ ...s, attendances: [], summary: null, expanded: false });
      }
      setGrouped(groups);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleSession = async (classId: string, sessionId: string) => {
    setGrouped(prev => {
      const updated = { ...prev };
      updated[classId] = updated[classId].map(s =>
        s.id === sessionId ? { ...s, expanded: !s.expanded } : s
      );
      return updated;
    });

    // Charger les présences si pas encore chargées
    const session = grouped[classId]?.find(s => s.id === sessionId);
    if (session && session.attendances.length === 0) {
      try {
        const [attRes, summaryRes] = await Promise.all([
          fetch(`${API_BASE}/api/attendance/session/${sessionId}`),
          fetch(`${API_BASE}/api/attendance/session/${sessionId}/summary`),
        ]);

        const attendances = attRes.ok ? await attRes.json() : [];
        const summary = summaryRes.ok ? await summaryRes.json() : null;

        setGrouped(prev => {
          const updated = { ...prev };
          updated[classId] = updated[classId].map(s =>
            s.id === sessionId ? { ...s, attendances, summary } : s
          );
          return updated;
        });
      } catch (e) {
        console.error(e);
      }
    }
  };

  const updateAttendance = async (attendanceId: string, status: string, classId: string, sessionId: string) => {
    await fetch(`${API_BASE}/api/attendance/${attendanceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    // Recharger les présences
    const [attRes, summaryRes] = await Promise.all([
      fetch(`${API_BASE}/api/attendance/session/${sessionId}`),
      fetch(`${API_BASE}/api/attendance/session/${sessionId}/summary`),
    ]);
    const attendances = attRes.ok ? await attRes.json() : [];
    const summary = summaryRes.ok ? await summaryRes.json() : null;
    setGrouped(prev => {
      const updated = { ...prev };
      updated[classId] = updated[classId].map(s =>
        s.id === sessionId ? { ...s, attendances, summary } : s
      );
      return updated;
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present": return <Badge variant="success" className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Présent</Badge>;
      case "absent": return <Badge variant="secondary" className="flex items-center gap-1"><XCircle className="h-3 w-3" />Absent</Badge>;
      case "late": return <Badge variant="outline" className="flex items-center gap-1"><Clock className="h-3 w-3" />En retard</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getSessionStatusBadge = (status: string) => {
    switch (status) {
      case "ongoing": return <Badge variant="success">En cours</Badge>;
      case "planned": return <Badge variant="secondary">Planifiée</Badge>;
      case "finished": return <Badge variant="outline">Terminée</Badge>;
      default: return null;
    }
  };

  const filteredClasses = Object.keys(grouped).filter(classId =>
    filterClass ? classId === filterClass : true
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">
          Journal des présences
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Présences regroupées par classe et par session.
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3">
        <select
          className="h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a]"
          value={filterClass}
          onChange={e => setFilterClass(e.target.value)}
        >
          <option value="">Toutes les classes</option>
          {CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          className="h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a]"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="ongoing">En cours</option>
          <option value="planned">Planifiées</option>
          <option value="finished">Terminées</option>
        </select>
      </div>

      {loading ? (
        <p className="py-10 text-center text-slate-500">Chargement…</p>
      ) : filteredClasses.length === 0 ? (
        <p className="py-10 text-center text-slate-500">Aucune session trouvée.</p>
      ) : (
        filteredClasses.map(classId => {
          const className = CLASSES.find(c => c.id === classId)?.name || classId;
          const sessions = grouped[classId].filter(s =>
            filterStatus ? s.status === filterStatus : true
          );

          if (sessions.length === 0) return null;

          return (
            <div key={classId} className="rounded-2xl border border-[#2563EB]/15 overflow-hidden">
              {/* En-tête classe */}
              <div className="flex items-center gap-3 bg-gradient-to-r from-[#DBEAFE]/60 to-white px-5 py-3">
                <Users className="h-5 w-5 text-[#2563EB]" />
                <h3 className="text-base font-bold text-[#1E3A8A]">Classe {className}</h3>
                <span className="text-sm text-slate-500">{sessions.length} session{sessions.length > 1 ? "s" : ""}</span>
              </div>

              {/* Sessions de cette classe */}
              <div className="divide-y divide-[#2563EB]/10">
                {sessions.map(session => (
                  <div key={session.id}>
                    {/* En-tête session cliquable */}
                    <button
                      onClick={() => toggleSession(classId, session.id)}
                      className="w-full flex flex-wrap items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#0f172a]">
                          {session.subject_name || session.subject_id}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {new Date(session.date).toLocaleDateString("fr-SN")} · {session.start_time} – {session.end_time}
                          {session.room_name && ` · ${session.room_name}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {getSessionStatusBadge(session.status)}
                        {session.summary && (
                          <span className="text-xs font-semibold text-[#2563EB]">
                            {session.summary.present}/{session.summary.total_students} présents ({session.summary.rate}%)
                          </span>
                        )}
                        {session.expanded
                          ? <ChevronUp className="h-4 w-4 text-slate-400" />
                          : <ChevronDown className="h-4 w-4 text-slate-400" />
                        }
                      </div>
                    </button>

                    {/* Détail présences */}
                    {session.expanded && (
                      <div className="border-t border-[#2563EB]/10 bg-slate-50/50 px-5 py-4">
                        {session.attendances.length === 0 ? (
                          <p className="text-center text-sm text-slate-500 py-4">
                            Aucune présence enregistrée pour cette session.
                          </p>
                        ) : (
                          <>
                            {/* Résumé */}
                            {session.summary && (
                              <div className="mb-4 flex flex-wrap gap-4 text-sm">
                                <span className="text-green-600 font-semibold">✅ {session.summary.present} présents</span>
                                <span className="text-slate-500 font-semibold">❌ {session.summary.absent} absents</span>
                                <span className="text-amber-500 font-semibold">⏰ {session.summary.late} en retard</span>
                                <span className="text-blue-600 font-semibold">Taux : {session.summary.rate}%</span>
                              </div>
                            )}
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Étudiant</TableHead>
                                  <TableHead>Statut</TableHead>
                                  <TableHead>Détecté à</TableHead>
                                  <TableHead>Confiance</TableHead>
                                  <TableHead>Action manuelle</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {session.attendances.map(att => (
                                  <TableRow key={att.id}>
                                    <TableCell className="font-medium">{att.student_name || att.student_id}</TableCell>
                                    <TableCell>{getStatusBadge(att.status)}</TableCell>
                                    <TableCell className="text-xs text-slate-500">
                                      {att.detected_at
                                        ? new Date(att.detected_at).toLocaleTimeString("fr-FR")
                                        : "—"}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-500">
                                      {att.confidence ? `${Math.round(att.confidence * 100)}%` : "—"}
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex gap-2">
                                        {att.status !== "present" && (
                                          <button
                                            onClick={() => updateAttendance(att.id, "present", classId, session.id)}
                                            className="rounded-lg bg-green-100 px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-200"
                                          >
                                            Marquer présent
                                          </button>
                                        )}
                                        {att.status !== "absent" && (
                                          <button
                                            onClick={() => updateAttendance(att.id, "absent", classId, session.id)}
                                            className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                                          >
                                            Marquer absent
                                          </button>
                                        )}
                                        {att.status !== "late" && (
                                          <button
                                            onClick={() => updateAttendance(att.id, "late", classId, session.id)}
                                            className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-200"
                                          >
                                            En retard
                                          </button>
                                        )}
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
