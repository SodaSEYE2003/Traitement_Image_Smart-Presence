"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Subject = { id: string; name: string; code?: string };

export function SubjectsManager() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/subjects/`);
      if (res.ok) setSubjects(await res.json());
    } catch { console.error("Erreur chargement matières"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSubjects(); }, []);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    try {
      if (editingId) {
        // Supprimer et recréer (pas de PATCH sur subjects)
        await fetch(`${API_BASE}/api/subjects/${editingId}`, { method: "DELETE" });
        await fetch(`${API_BASE}/api/subjects/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), code: code.trim() || undefined }),
        });
      } else {
        await fetch(`${API_BASE}/api/subjects/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), code: code.trim() || undefined }),
        });
      }
      setName(""); setCode(""); setEditingId(null);
      fetchSubjects();
    } catch { console.error("Erreur sauvegarde matière"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette matière ?")) return;
    await fetch(`${API_BASE}/api/subjects/${id}`, { method: "DELETE" });
    fetchSubjects();
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader><CardTitle>{editingId ? "Modifier la matière" : "Créer une matière"}</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Input placeholder="Nom de la matière *" value={name} onChange={(e) => setName(e.target.value)} className="md:col-span-2" />
          <Input placeholder="Code (ex: BDD)" value={code} onChange={(e) => setCode(e.target.value)} />
          <div className="flex gap-2 md:col-span-3">
            <Button onClick={handleSubmit}>{editingId ? "Enregistrer" : "Créer la matière"}</Button>
            {editingId && <Button variant="secondary" onClick={() => { setEditingId(null); setName(""); setCode(""); }}>Annuler</Button>}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <p className="py-8 text-center text-slate-500">Chargement…</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matière</TableHead>
              <TableHead>Code</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.length === 0 ? (
              <TableRow><TableCell colSpan={3} className="py-8 text-center text-slate-500">Aucune matière.</TableCell></TableRow>
            ) : subjects.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-semibold text-[#0f172a]">{s.name}</TableCell>
                <TableCell className="font-mono text-sm">{s.code || "—"}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => { setEditingId(s.id); setName(s.name); setCode(s.code || ""); }}>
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
      )}
    </div>
  );
}
