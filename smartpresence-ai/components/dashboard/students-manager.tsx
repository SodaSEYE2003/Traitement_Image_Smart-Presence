"use client";

import { useState, useEffect } from "react";
import { Pencil, Trash2, ScanFace, CheckCircle2, XCircle, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaceRegisterModal } from "@/components/dashboard/face-register-modal";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Student = {
  id: string;
  student_number: string;
  first_name: string;
  last_name: string;
  email?: string;
  class_id: string;
  has_face_embedding: boolean;
  is_active: boolean;
};

type AcademicClass = { id: string; name: string };

const CLASSES: AcademicClass[] = [
  { id: "class-L1", name: "L1" },
  { id: "class-L2", name: "L2" },
  { id: "class-L3", name: "L3" },
  { id: "class-M1", name: "M1" },
  { id: "class-M2", name: "M2" },
];

export function StudentsManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [faceModal, setFaceModal] = useState<{ studentId: string; studentName: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ student_number: "", first_name: "", last_name: "", email: "", class_id: "class-M2" });

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const url = filterClass ? `${API_BASE}/api/students/?class_id=${filterClass}` : `${API_BASE}/api/students/`;
      const res = await fetch(url);
      if (res.ok) setStudents(await res.json());
    } catch { console.error("Erreur chargement étudiants"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStudents(); }, [filterClass]);

  const handleSubmit = async () => {
    if (!form.first_name || !form.last_name || !form.student_number || !form.class_id) return;
    try {
      if (editingId) {
        await fetch(`${API_BASE}/api/students/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ first_name: form.first_name, last_name: form.last_name, email: form.email, class_id: form.class_id }),
        });
      } else {
        await fetch(`${API_BASE}/api/students/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      }
      resetForm();
      fetchStudents();
    } catch { console.error("Erreur sauvegarde"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Désactiver cet étudiant ?")) return;
    await fetch(`${API_BASE}/api/students/${id}`, { method: "DELETE" });
    fetchStudents();
  };

  const handleEdit = (s: Student) => {
    setEditingId(s.id);
    setForm({ student_number: s.student_number, first_name: s.first_name, last_name: s.last_name, email: s.email || "", class_id: s.class_id });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ student_number: "", first_name: "", last_name: "", email: "", class_id: "class-M2" });
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return `${s.first_name} ${s.last_name} ${s.student_number} ${s.email || ""}`.toLowerCase().includes(q);
  });

  const inputCls = "h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35 w-full";

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader>
          <CardTitle>{editingId ? "Modifier l'étudiant" : "Créer un étudiant"}</CardTitle>
        </CardHeader>
        <CardContent>
          {!showForm ? (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="mr-2 h-4 w-4" /> Nouvel étudiant
            </Button>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              <input className={inputCls} placeholder="Numéro étudiant *" value={form.student_number} onChange={(e) => setForm({ ...form, student_number: e.target.value })} disabled={!!editingId} />
              <select className={inputCls} value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })}>
                {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input className={inputCls} placeholder="Prénom *" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              <input className={inputCls} placeholder="Nom *" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
              <input className={`${inputCls} md:col-span-2`} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <div className="md:col-span-2 flex gap-2">
                <Button onClick={handleSubmit}>{editingId ? "Enregistrer" : "Créer l'étudiant"}</Button>
                <Button variant="secondary" onClick={resetForm}>Annuler</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select className="h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a]" value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
          <option value="">Toutes les classes</option>
          {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Tableau */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Photo</TableHead>
            <TableHead>Prénom</TableHead>
            <TableHead>Nom</TableHead>
            <TableHead>N° Étudiant</TableHead>
            <TableHead>Classe</TableHead>
            <TableHead>Visage</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">Chargement…</TableCell></TableRow>
          ) : filtered.length === 0 ? (
            <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">Aucun étudiant trouvé</TableCell></TableRow>
          ) : filtered.map((s) => (
            <TableRow key={s.id}>
              <TableCell><Avatar fallback={`${s.first_name} ${s.last_name}`} /></TableCell>
              <TableCell className="font-medium text-[#0f172a]">{s.first_name}</TableCell>
              <TableCell>{s.last_name}</TableCell>
              <TableCell className="font-mono text-sm">{s.student_number}</TableCell>
              <TableCell>{CLASSES.find(c => c.id === s.class_id)?.name || s.class_id}</TableCell>
              <TableCell>
                {s.has_face_embedding
                  ? <span className="inline-flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle2 className="h-4 w-4" />Enregistré</span>
                  : <span className="inline-flex items-center gap-1 text-amber-500 text-xs font-medium"><XCircle className="h-4 w-4" />Non enregistré</span>}
              </TableCell>
              <TableCell className="text-right">
                <div className="inline-flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setFaceModal({ studentId: s.id, studentName: `${s.first_name} ${s.last_name}` })}>
                    <ScanFace className="mr-1 h-3.5 w-3.5" />
                    {s.has_face_embedding ? "Mettre à jour" : "Enregistrer visage"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleEdit(s)}>
                    <Pencil className="mr-1 h-4 w-4" />Modifier
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => handleDelete(s.id)}>
                    <Trash2 className="mr-1 h-4 w-4" />Supprimer
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-xs text-slate-500">
        {filtered.length} étudiant{filtered.length > 1 ? "s" : ""} · <span className="text-green-600">{students.filter(s => s.has_face_embedding).length} visages enregistrés</span> · <span className="text-amber-500">{students.filter(s => !s.has_face_embedding).length} en attente</span>
      </p>

      {faceModal && (
        <FaceRegisterModal
          studentId={faceModal.studentId}
          studentName={faceModal.studentName}
          onClose={() => setFaceModal(null)}
          onSuccess={() => { setFaceModal(null); fetchStudents(); }}
        />
      )}
    </div>
  );
}
