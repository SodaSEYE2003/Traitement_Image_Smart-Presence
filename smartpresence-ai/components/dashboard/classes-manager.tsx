"use client";

import { useMemo, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACADEMIC_CLASSES } from "@/lib/academic-data";

type ClassItem = { id: string; name: string };

const initialClasses: ClassItem[] = ACADEMIC_CLASSES.map((item, index) => ({
  id: `class-${index + 1}`,
  name: item,
}));

export function ClassesManager() {
  const [classes, setClasses] = useState<ClassItem[]>(initialClasses);
  const [value, setValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const ordered = useMemo(
    () => [...classes].sort((a, b) => a.name.localeCompare(b.name, "fr")),
    [classes]
  );

  const submit = () => {
    const name = value.trim().toUpperCase();
    if (!name) return;

    const duplicate = classes.some(
      (c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editingId
    );
    if (duplicate) return;

    if (editingId) {
      setClasses((prev) => prev.map((item) => (item.id === editingId ? { ...item, name } : item)));
      setEditingId(null);
    } else {
      setClasses((prev) => [{ id: crypto.randomUUID(), name }, ...prev]);
    }
    setValue("");
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader>
          <CardTitle>Créer ou modifier une classe</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Ex: L3, M1, M2"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="button" onClick={submit}>
              {editingId ? "Enregistrer" : "Créer la classe"}
            </Button>
            {editingId ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setValue("");
                }}
              >
                Annuler
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Classe</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ordered.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-semibold text-[#0f172a]">{item.name}</TableCell>
              <TableCell className="text-right">
                <div className="inline-flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(item.id);
                      setValue(item.name);
                    }}
                  >
                    <Pencil className="mr-1 h-4 w-4" />
                    Modifier
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setClasses((prev) => prev.filter((row) => row.id !== item.id));
                      if (editingId === item.id) {
                        setEditingId(null);
                        setValue("");
                      }
                    }}
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Supprimer
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

