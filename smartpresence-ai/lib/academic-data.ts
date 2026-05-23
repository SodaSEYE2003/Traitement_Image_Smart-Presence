export const ACADEMIC_CLASSES = ["L1", "L2", "L3", "M1", "M2"] as const;

export type AcademicClass = (typeof ACADEMIC_CLASSES)[number];

export const ACADEMIC_SUBJECTS = [
  "Base de données",
  "Intelligence Artificielle",
  "Réseaux",
  "Systèmes d'exploitation",
  "Génie logiciel",
] as const;

export type AcademicSubject = (typeof ACADEMIC_SUBJECTS)[number];

export interface Room {
  id: string;
  roomName: string;
  capacity: number;
  building?: string;
}

export const SAMPLE_ROOMS: Room[] = [
  { id: "room-1", roomName: "Salle A", capacity: 30, building: "Bâtiment A" },
  { id: "room-2", roomName: "Amphi 1", capacity: 100, building: "Bâtiment Principal" },
  { id: "room-3", roomName: "Lab Info", capacity: 25, building: "Bâtiment B" },
  { id: "room-4", roomName: "Salle B", capacity: 35 },
  { id: "room-5", roomName: "Amphi 2", capacity: 80, building: "Bâtiment Principal" },
];

export type SessionStatus = "planned" | "ongoing" | "finished";

export interface Session {
  id: string;
  classId: string;
  subjectId: string;
  roomId: string;
  date: string; // ISO date string
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  status: SessionStatus;
}

