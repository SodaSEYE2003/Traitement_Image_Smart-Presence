import type { Metadata } from "next";
import { MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar } from "@/components/ui/avatar";

export const metadata: Metadata = {
  title: "Utilisateurs",
};

const rows = [
  {
    id: "1",
    name: "Amélia Dupont",
    email: "amelia.dupont@ecole.fr",
    status: "Actif" as const,
  },
  {
    id: "2",
    name: "Noah Benali",
    email: "noah.benali@ecole.fr",
    status: "Invité" as const,
  },
  {
    id: "3",
    name: "Sara El Mansouri",
    email: "sara.elmansouri@ecole.fr",
    status: "Actif" as const,
  },
  {
    id: "4",
    name: "Lucas Martin",
    email: "lucas.martin@ecole.fr",
    status: "Suspendu" as const,
  },
];

function StatusBadge({ status }: { status: (typeof rows)[number]["status"] }) {
  if (status === "Actif") return <Badge variant="success">{status}</Badge>;
  if (status === "Invité") return <Badge variant="secondary">{status}</Badge>;
  return <Badge variant="warning">{status}</Badge>;
}

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">
            Gestion des utilisateurs
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Aperçu de l&apos;annuaire — le CRUD sera relié à votre API plus tard.
          </p>
        </div>
        <Button type="button">Inviter un utilisateur</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[52px]" />
            <TableHead>Nom</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((u) => (
            <TableRow key={u.id}>
              <TableCell>
                <Avatar fallback={u.name} />
              </TableCell>
              <TableCell className="font-medium text-[#0f172a]">{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>
                <StatusBadge status={u.status} />
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" type="button" aria-label="Actions">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
