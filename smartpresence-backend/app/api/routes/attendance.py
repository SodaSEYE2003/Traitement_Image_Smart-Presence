from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from app.db.database import get_db
from app.models.models import Attendance, Student, Session, AcademicClass
from app.schemas.schemas import AttendanceResponse, AttendanceUpdate, AttendanceSummary, AttendanceStatus

router = APIRouter()


@router.get("/session/{session_id}", response_model=List[AttendanceResponse])
async def get_session_attendance(session_id: str, db: AsyncSession = Depends(get_db)):
    """Récupère toutes les présences d'une session"""
    result = await db.execute(
        select(Attendance).where(Attendance.session_id == session_id)
    )
    attendances = result.scalars().all()

    responses = []
    for att in attendances:
        student_r = await db.execute(select(Student).where(Student.id == att.student_id))
        student = student_r.scalar_one_or_none()
        responses.append(AttendanceResponse(
            id=att.id,
            session_id=att.session_id,
            student_id=att.student_id,
            status=att.status,
            detected_at=att.detected_at,
            confidence=att.confidence,
            student_name=student.full_name if student else None,
        ))

    return responses


@router.get("/session/{session_id}/summary", response_model=AttendanceSummary)
async def get_attendance_summary(session_id: str, db: AsyncSession = Depends(get_db)):
    """Résumé statistique des présences pour une session"""
    # Récupérer la session pour connaître la classe
    session_r = await db.execute(select(Session).where(Session.id == session_id))
    session = session_r.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")

    # Total d'étudiants dans la classe
    total_r = await db.execute(
        select(func.count(Student.id)).where(
            Student.class_id == session.class_id,
            Student.is_active == True,
        )
    )
    total = total_r.scalar() or 0

    # Compter par statut
    att_result = await db.execute(
        select(Attendance).where(Attendance.session_id == session_id)
    )
    attendances = att_result.scalars().all()

    present = sum(1 for a in attendances if a.status == AttendanceStatus.present)
    late = sum(1 for a in attendances if a.status == AttendanceStatus.late)
    absent = total - present - late

    rate = round((present + late) / total * 100, 1) if total > 0 else 0.0

    return AttendanceSummary(
        session_id=session_id,
        total_students=total,
        present=present,
        absent=max(absent, 0),
        late=late,
        rate=rate,
    )


@router.patch("/{attendance_id}", response_model=AttendanceResponse)
async def update_attendance(
    attendance_id: str,
    payload: AttendanceUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Met à jour manuellement le statut d'une présence"""
    result = await db.execute(select(Attendance).where(Attendance.id == attendance_id))
    attendance = result.scalar_one_or_none()
    if not attendance:
        raise HTTPException(status_code=404, detail="Présence introuvable")

    attendance.status = payload.status
    await db.commit()
    await db.refresh(attendance)
    return attendance


@router.post("/session/{session_id}/init")
async def init_session_attendance(session_id: str, db: AsyncSession = Depends(get_db)):
    """
    Initialise les entrées de présence (absent par défaut) pour tous
    les étudiants de la classe liée à cette session.
    À appeler quand on démarre une session.
    """
    session_r = await db.execute(select(Session).where(Session.id == session_id))
    session = session_r.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")

    # Récupérer les étudiants de la classe
    students_r = await db.execute(
        select(Student).where(
            Student.class_id == session.class_id,
            Student.is_active == True,
        )
    )
    students = students_r.scalars().all()

    created = 0
    for student in students:
        # Vérifier si déjà initialisé
        existing = await db.execute(
            select(Attendance).where(
                Attendance.session_id == session_id,
                Attendance.student_id == student.id,
            )
        )
        if not existing.scalar_one_or_none():
            db.add(Attendance(
                session_id=session_id,
                student_id=student.id,
                status=AttendanceStatus.absent,
            ))
            created += 1

    await db.commit()
    return {"message": f"{created} entrées de présence initialisées"}
