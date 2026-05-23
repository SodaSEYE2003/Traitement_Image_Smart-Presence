"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Room = { id: string; room_name: string; capacity: number; building?: string };

export function RoomsManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form, setForm] = useState({ room_name: "", capacity: "", building: "" });

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/rooms/`);
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
        // Sync localStorage pour la page caméra
        const mapped = data.map((r: Room) => ({ id: r.id, roomName: r.room_name, capacity: r.capacity, building: r.building }));
        window.localStorage.setItem("smartpresence_rooms", JSON.stringify(mapped));
      }
    } catch { console.error("Erreur chargement salles"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRooms(); }, []);

  const handleSubmit = async () => {
    const capacity = parseInt(form.capacity);
    if (!form.room_name.trim() || isNaN(capacity) || capacity <= 0) return;

    const payload = { room_name: form.room_name.trim(), capacity, building: form.building.trim() || undefined };

    try {
      if (editingRoom) {
        // Pas d'endpoint PATCH pour rooms, on supprime et recrée
        await fetch(`${API_BASE}/api/rooms/${editingRoom.id}`, { method: "DELETE" });
        await fetch(`${API_BASE}/api/rooms/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch(`${API_BASE}/api/rooms/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      fetchRooms();
    } catch { console.error("Erreur sauvegarde salle"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette salle ?")) return;
    await fetch(`${API_BASE}/api/rooms/${id}`, { method: "DELETE" });
    fetchRooms();
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setForm({ room_name: room.room_name, capacity: room.capacity.toString(), building: room.building || "" });
    setIsAdding(true);
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingRoom(null);
    setForm({ room_name: "", capacity: "", building: "" });
  };

  const filtered = rooms.filter(r =>
    r.room_name.toLowerCase().includes(search.toLowerCase()) ||
    (r.building || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader><CardTitle>Liste des salles</CardTitle></CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Rechercher une salle…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Button onClick={() => setIsAdding(!isAdding)}>
              <Plus className="mr-2 h-4 w-4" />Ajouter une salle
            </Button>
          </div>

          {isAdding && (
            <Card className="mb-4 border-[#2563EB]/12">
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Input placeholder="Nom de la salle *" value={form.room_name} onChange={(e) => setForm(f => ({ ...f, room_name: e.target.value }))} />
                  <Input type="number" placeholder="Capacité *" value={form.capacity} onChange={(e) => setForm(f => ({ ...f, capacity: e.target.value }))} min="1" />
                  <Input placeholder="Bâtiment (optionnel)" value={form.building} onChange={(e) => setForm(f => ({ ...f, building: e.target.value }))} />
                  <div className="flex gap-2 md:col-span-3">
                    <Button onClick={handleSubmit}>{editingRoom ? "Modifier" : "Ajouter"}</Button>
                    <Button variant="secondary" onClick={resetForm}>Annuler</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <p className="py-8 text-center text-slate-500">Chargement…</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom de la salle</TableHead>
                  <TableHead>Capacité</TableHead>
                  <TableHead>Bâtiment</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-slate-500">Aucune salle trouvée.</TableCell></TableRow>
                ) : filtered.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.room_name}</TableCell>
                    <TableCell>{room.capacity} places</TableCell>
                    <TableCell>{room.building || "—"}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(room)}><Edit className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(room.id)}><Trash2 className="h-4 w-4" /></Button>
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
