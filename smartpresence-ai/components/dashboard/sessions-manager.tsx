"use client";

import { useEffect, useState } from "react";
import { PlayCircle, StopCircle, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type SessionStatus = "planned" | "ongoing" | "finished";

type Session = {
  id: string;
  class_id: string;
  subject_id: string;
  room_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: SessionStatus;
  class_name?: string;
  subject_name?: string;
  room_name?: string;
};

type Room = { id: string; room_name: string; building?: string };
type Subject = { id: string; name: string };

const CLASSES = [
  { id: "class-L1", name: "L1" },
  { id: "class-L2", name: "L2" },
  { id: "class-L3", name: "L3" },
  { id: "class-M1", name: "M1" },
  { id: "class-M2", name: "M2" },
];

function getStatusBadge(status: SessionStatus) {
  switch (status) {
    case "planned": return <Badge variant="secondary">Planifiée</Badge>;
    case "ongoing": return <Badge variant="success">En cours</Badge>;
    case "finished": return <Badge variant="outline">Terminée</Badge>;
  }
}

export function SessionsManager() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({
    class_id: "class-M2",
    subject_id: "",
    room_id: "",
    date: new Date().toISOString().split("T")[0],
    start_time: "08:00",
    end_time: "10:00",
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sessRes, roomsRes, subjRes] = await Promise.all([
        fetch(`${API_BASE}/api/sessions/`),
        fetch(`${API_BASE}/api/rooms/`),
        fetch(`${API_BASE}/api/subjects/`),
      ]);
      if (sessRes.ok) setSessions(await sessRes.json());
      if (roomsRes.ok) setRooms(await roomsRes.json());
      if (subjRes.ok) {
        const subjs = await subjRes.json();
        setSubjects(subjs);
        if (subjs.length > 0) setForm(f => ({ ...f, subject_id: subjs[0].id }));
      }
    } catch { console.error("Erreur chargement"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  // Sync avec localStorage pour la page caméra
  useEffect(() => {
    if (sessions.length === 0) return;
    const mapped = sessions.map(s => ({
      id: s.id,
      classId: s.class_id,
      subjectId: s.subject_name || s.subject_id,
      roomId: s.room_id,
      date: s.date,
      startTime: s.start_time,
      endTime: s.end_time,
      status: s.status,
    }));
    window.localStorage.setItem("smartpresence_sessions", JSON.stringify(mapped));
    window.dispatchEvent(new Event("smartpresence-sessions-updated"));
  }, [sessions]);

  const handleCreate = async () => {
    if (!form.room_id || !form.subject_id) return;
    try {
      const res = await fetch(`${API_BASE}/api/sessions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { setIsCreating(false); fetchAll(); }
    } catch { console.error("Erreur création session"); }
  };

  const handleStatus = async (id: string, status: SessionStatus) => {
    try {
      await fetch(`${API_BASE}/api/sessions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      // Si on démarre une session, initialiser les présences
      if (status === "ongoing") {
        await fetch(`${API_BASE}/api/attendance/session/${id}/init`, { method: "POST" });
      }
      fetchAll();
    } catch { console.error("Erreur mise à jour statut"); }
  };

  const selectCls = "h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35";

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader><CardTitle>Créer une session</CardTitle></CardHeader>
        <CardContent>
          {!isCreating ? (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />Nouvelle session
            </Button>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <select className={selectCls} value={form.class_id} onChange={(e) => setForm(f => ({ ...f, class_id: e.target.value }))}>
                {CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className={selectCls} value={form.subject_id} onChange={(e) => setForm(f => ({ ...f, subject_id: e.target.value }))}>
                <option value="">Sélectionner une matière</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select className={selectCls} value={form.room_id} onChange={(e) => setForm(f => ({ ...f, room_id: e.target.value }))}>
                <option value="">Sélectionner une salle</option>
                {rooms.map(r => <option key={r.id} value={r.id}>{r.room_name}{r.building ? ` (${r.building})` : ""}</option>)}
              </select>
              <Input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} />
              <Input type="time" value={form.start_time} onChange={(e) => setForm(f => ({ ...f, start_time: e.target.value }))} />
              <Input type="time" value={form.end_time} onChange={(e) => setForm(f => ({ ...f, end_time: e.target.value }))} />
              <div className="flex gap-2 md:col-span-2 lg:col-span-3">
                <Button onClick={handleCreate}>Créer la session</Button>
                <Button variant="secondary" onClick={() => setIsCreating(false)}>Annuler</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-[#2563EB]/12">
        <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-slate-500">Chargement…</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Classe</TableHead>
                  <TableHead>Matière</TableHead>
                  <TableHead>Salle</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Horaire</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="w-[160px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">Aucune session créée.</TableCell></TableRow>
                ) : sessions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{CLASSES.find(c => c.id === s.class_id)?.name || s.class_id}</TableCell>
                    <TableCell>{s.subject_name || s.subject_id}</TableCell>
                    <TableCell>{s.room_name || s.room_id}</TableCell>
                    <TableCell>{new Date(s.date).toLocaleDateString("fr-SN")}</TableCell>
                    <TableCell>{s.start_time} - {s.end_time}</TableCell>
                    <TableCell>{getStatusBadge(s.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {s.status === "planned" && (
                          <Button size="sm" onClick={() => handleStatus(s.id, "ongoing")}>
                            <PlayCircle className="mr-1 h-3 w-3" />Démarrer
                          </Button>
                        )}
                        {s.status === "ongoing" && (
                          <Button size="sm" variant="secondary" onClick={() => handleStatus(s.id, "finished")}>
                            <StopCircle className="mr-1 h-3 w-3" />Terminer
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
