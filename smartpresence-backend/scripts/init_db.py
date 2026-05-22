"""
Script pour initialiser la BDD avec les données de base.
Lance avec : python scripts/init_db.py
"""

import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings
from app.db.database import Base
from app.models.models import Room, Subject, AcademicClass, Student


async def init_db():
    engine = create_async_engine(settings.DATABASE_URL, echo=True)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with AsyncSessionLocal() as db:
        # ── Salles ──────────────────────────────────────────────────────────
        rooms = [
            Room(id="room-1", room_name="Salle A", capacity=30, building="Bâtiment A"),
            Room(id="room-2", room_name="Amphi 1", capacity=100, building="Bâtiment Principal"),
            Room(id="room-3", room_name="Lab Info", capacity=25, building="Bâtiment B"),
            Room(id="room-4", room_name="Salle B", capacity=35),
            Room(id="room-5", room_name="Amphi 2", capacity=80, building="Bâtiment Principal"),
        ]

        # ── Matières ────────────────────────────────────────────────────────
        subjects = [
            Subject(id="subj-1", name="Base de données", code="BDD"),
            Subject(id="subj-2", name="Intelligence Artificielle", code="IA"),
            Subject(id="subj-3", name="Réseaux", code="RES"),
            Subject(id="subj-4", name="Systèmes d'exploitation", code="SE"),
            Subject(id="subj-5", name="Génie logiciel", code="GL"),
        ]

        # ── Classes ─────────────────────────────────────────────────────────
        classes = [
            AcademicClass(id="class-L1", name="L1"),
            AcademicClass(id="class-L2", name="L2"),
            AcademicClass(id="class-L3", name="L3"),
            AcademicClass(id="class-M1", name="M1"),
            AcademicClass(id="class-M2", name="M2", description="Master 2 GLSI"),
        ]

        for obj in rooms + subjects + classes:
            db.add(obj)

        await db.commit()
        print("✅ Données de base insérées avec succès !")

        # ── Étudiants exemple ───────────────────────────────────────────────
        sample_students = [
            Student(
                student_number="ETU001",
                first_name="Amadou",
                last_name="Diallo",
                email="amadou.diallo@univ.sn",
                class_id="class-M2",
            ),
            Student(
                student_number="ETU002",
                first_name="Fatou",
                last_name="Sow",
                email="fatou.sow@univ.sn",
                class_id="class-M2",
            ),
            Student(
                student_number="ETU003",
                first_name="Moussa",
                last_name="Ba",
                email="moussa.ba@univ.sn",
                class_id="class-M2",
            ),
        ]

        for s in sample_students:
            db.add(s)

        await db.commit()
        print("✅ Étudiants exemples insérés !")

    await engine.dispose()
    print("\n🎉 Base de données initialisée avec succès !")


if __name__ == "__main__":
    asyncio.run(init_db())
