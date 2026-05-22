from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Date, Time,
    ForeignKey, Text, Enum as SAEnum, JSON, UniqueConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
import uuid

from app.db.database import Base


def gen_uuid():
    return str(uuid.uuid4())


# ─── Enums ────────────────────────────────────────────────────────────────────

class SessionStatus(str, enum.Enum):
    planned = "planned"
    ongoing = "ongoing"
    finished = "finished"


class AttendanceStatus(str, enum.Enum):
    present = "present"
    absent = "absent"
    late = "late"


# ─── Models ───────────────────────────────────────────────────────────────────

class Room(Base):
    __tablename__ = "rooms"

    id = Column(String, primary_key=True, default=gen_uuid)
    room_name = Column(String(100), nullable=False, unique=True)
    capacity = Column(Integer, nullable=False)
    building = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    sessions = relationship("Session", back_populates="room")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String(150), nullable=False, unique=True)
    code = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    sessions = relationship("Session", back_populates="subject")


class AcademicClass(Base):
    __tablename__ = "academic_classes"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String(50), nullable=False, unique=True)  # L1, L2, M1...
    description = Column(String(200), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    students = relationship("Student", back_populates="academic_class")
    sessions = relationship("Session", back_populates="academic_class")


class Student(Base):
    __tablename__ = "students"

    id = Column(String, primary_key=True, default=gen_uuid)
    student_number = Column(String(50), unique=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=True)
    class_id = Column(String, ForeignKey("academic_classes.id"), nullable=False)
    photo_path = Column(String(500), nullable=True)       # chemin vers la photo
    face_embedding = Column(JSON, nullable=True)           # vecteur DeepFace stocké en JSON
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    academic_class = relationship("AcademicClass", back_populates="students")
    attendances = relationship("Attendance", back_populates="student")

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Session(Base):
    __tablename__ = "sessions"

    id = Column(String, primary_key=True, default=gen_uuid)
    class_id = Column(String, ForeignKey("academic_classes.id"), nullable=False)
    subject_id = Column(String, ForeignKey("subjects.id"), nullable=False)
    room_id = Column(String, ForeignKey("rooms.id"), nullable=False)
    date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    status = Column(SAEnum(SessionStatus), default=SessionStatus.planned, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    academic_class = relationship("AcademicClass", back_populates="sessions")
    subject = relationship("Subject", back_populates="sessions")
    room = relationship("Room", back_populates="sessions")
    attendances = relationship("Attendance", back_populates="session")
    people_counts = relationship("PeopleCount", back_populates="session")


class Attendance(Base):
    __tablename__ = "attendances"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    student_id = Column(String, ForeignKey("students.id"), nullable=False)
    status = Column(SAEnum(AttendanceStatus), default=AttendanceStatus.absent, nullable=False)
    detected_at = Column(DateTime(timezone=True), nullable=True)   # heure de détection
    confidence = Column(Float, nullable=True)                       # score de confiance DeepFace
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint("session_id", "student_id", name="uq_session_student"),
    )

    session = relationship("Session", back_populates="attendances")
    student = relationship("Student", back_populates="attendances")


class PeopleCount(Base):
    """Historique du comptage de personnes dans une salle"""
    __tablename__ = "people_counts"

    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=True)
    room_id = Column(String, ForeignKey("rooms.id"), nullable=False)
    count = Column(Integer, nullable=False)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    session = relationship("Session", back_populates="people_counts")
    room = relationship("Room")
