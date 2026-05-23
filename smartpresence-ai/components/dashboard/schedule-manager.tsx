"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACADEMIC_CLASSES, ACADEMIC_SUBJECTS } from "@/lib/academic-data";

type Assignment = { id: string; className: string; subjectName: string };

const initialAssignments: Assignment[] = [
  { id: "a-1", className: "L3", subjectName: "Base de données" },
  { id: "a-2", className: "L3", subjectName: "Intelligence Artificielle" },
  { id: "a-3", className: "M1", subjectName: "Génie logiciel" },
];

export function ScheduleManager() {
  const [rows, setRows] = useState<Assignment[]>(initialAssignments);
  const [className, setClassName] = useState<string>(ACADEMIC_CLASSES[0]);
  const [subjectName, setSubjectName] = useState<string>(ACADEMIC_SUBJECTS[0]);

  const addAssignment = () => {
    const exists = rows.some((row) => row.className === className && row.subjectName === subjectName);
    if (exists) return;
    setRows((prev) => [{ id: crypto.randomUUID(), className, subjectName }, ...prev]);
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#2563EB]/12">
        <CardHeader>
          <CardTitle>Affecter une matière à une classe</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <select
            className="h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
          >
            {ACADEMIC_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="h-10 rounded-xl border border-[#2563EB]/15 bg-white px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
          >
            {ACADEMIC_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Button type="button" onClick={addAssignment}>
            <Plus className="mr-1 h-4 w-4" />
            Ajouter l&apos;affectation
          </Button>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Classe</TableHead>
            <TableHead>Matière</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-semibold text-[#0f172a]">{row.className}</TableCell>
              <TableCell>{row.subjectName}</TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setRows((prev) => prev.filter((item) => item.id !== row.id))}
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  Retirer
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

