from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from datetime import date

from app.db.database import get_db
from app.models.models import Session, AcademicClass, Subject, Room, SessionStatus
from app.schemas.schemas import SessionCreate, SessionUpdate, SessionResponse

router = APIRouter()


@router.get("/", response_model=List[SessionResponse])
async def list_sessions(
    status: str | None = None,
    date_filter: date | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Session)
    if status:
        query = query.where(Session.status == status)
    if date_filter:
        query = query.where(Session.date == date_filter)

    result = await db.execute(query)
    sessions = result.scalars().all()

    responses = []
    for s in sessions:
        # Enrichir avec les noms
        class_r = await db.execute(select(AcademicClass).where(AcademicClass.id == s.class_id))
        subject_r = await db.execute(select(Subject).where(Subject.id == s.subject_id))
        room_r = await db.execute(select(Room).where(Room.id == s.room_id))

        ac = class_r.scalar_one_or_none()
        subj = subject_r.scalar_one_or_none()
        room = room_r.scalar_one_or_none()

        responses.append(SessionResponse(
            id=s.id,
            class_id=s.class_id,
            subject_id=s.subject_id,
            room_id=s.room_id,
            date=s.date,
            start_time=s.start_time,
            end_time=s.end_time,
            status=s.status,
            created_at=s.created_at,
            class_name=ac.name if ac else None,
            subject_name=subj.name if subj else None,
            room_name=room.room_name if room else None,
        ))

    return responses


@router.get("/ongoing", response_model=List[SessionResponse])
async def get_ongoing_sessions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Session).where(Session.status == SessionStatus.ongoing)
    )
    sessions = result.scalars().all()
    return sessions


@router.get("/{session_id}", response_model=SessionResponse)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")
    return session


@router.post("/", response_model=SessionResponse, status_code=201)
async def create_session(payload: SessionCreate, db: AsyncSession = Depends(get_db)):
    session = Session(**payload.model_dump())
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


@router.patch("/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: str,
    payload: SessionUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(session, key, value)

    await db.commit()
    await db.refresh(session)
    return session


@router.delete("/{session_id}", status_code=204)
async def delete_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")
    await db.delete(session)
    await db.commit()
