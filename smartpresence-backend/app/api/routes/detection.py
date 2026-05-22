"""
Routes de détection :
  POST /api/detection/recognize   → reconnaissance faciale + main levée + anti-spoofing
  POST /api/detection/count       → comptage de personnes
  POST /api/detection/register    → enregistrer le visage d'un étudiant
"""

import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone

from app.db.database import get_db
from app.models.models import Attendance, Session, Student, PeopleCount, AttendanceStatus
from app.schemas.schemas import (
    FrameDetectionRequest,
    FrameDetectionResponse,
    PeopleCountRequest,
    PeopleCountResponse,
)
from app.services.detection_service import face_service, counting_service

router = APIRouter()


@router.post("/recognize", response_model=FrameDetectionResponse)
async def recognize_faces(
    payload: FrameDetectionRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Reconnaissance faciale complète :
    1. Détecte si une main est levée (MediaPipe)
    2. Vérifie que c'est un vrai visage (anti-spoofing)
    3. Identifie l'étudiant (DeepFace)
    4. Marque présent uniquement si les 3 conditions sont remplies
    """
    t0 = time.time()

    try:
        frame = face_service.decode_frame(payload.frame_b64)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Vérifier que la session existe
    session_result = await db.execute(
        select(Session).where(Session.id == payload.session_id)
    )
    session = session_result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session introuvable")

    # Reconnaissance complète avec main levée + anti-spoofing
    result = await face_service.recognize_faces(
        frame=frame,
        db=db,
        require_hand_raised=True,
        check_liveness=True,
    )

    detections = result["detections"]
    hand_raised = result["hand_raised"]
    liveness = result["liveness"]
    should_register = result["should_register"]

    # Enregistrer les présences uniquement si conditions remplies
    if should_register:
        for det in detections:
            if det.recognized and det.student_id:
                att_result = await db.execute(
                    select(Attendance).where(
                        Attendance.session_id == payload.session_id,
                        Attendance.student_id == det.student_id,
                    )
                )
                attendance = att_result.scalar_one_or_none()

                if attendance:
                    if attendance.status == AttendanceStatus.absent:
                        attendance.status = AttendanceStatus.present
                        attendance.detected_at = datetime.now(timezone.utc)
                        attendance.confidence = det.confidence
                else:
                    db.add(Attendance(
                        session_id=payload.session_id,
                        student_id=det.student_id,
                        status=AttendanceStatus.present,
                        detected_at=datetime.now(timezone.utc),
                        confidence=det.confidence,
                    ))

        await db.commit()

    elapsed_ms = round((time.time() - t0) * 1000, 2)
    recognized_ids = {d.student_id for d in detections if d.recognized and d.student_id}

    return FrameDetectionResponse(
        session_id=payload.session_id,
        detections=detections,
        faces_detected=len(detections),
        faces_recognized=len(recognized_ids),
        processing_time_ms=elapsed_ms,
        # Infos supplémentaires dans le champ extra
        hand_raised=hand_raised,
        liveness_real=liveness["is_real"],
        liveness_score=liveness["score"],
        should_register=should_register,
    )


@router.post("/count", response_model=PeopleCountResponse)
async def count_people(
    payload: PeopleCountRequest,
    db: AsyncSession = Depends(get_db),
):
    t0 = time.time()

    try:
        frame = face_service.decode_frame(payload.frame_b64)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    result = counting_service.count_people(frame)

    people_count = PeopleCount(
        session_id=payload.session_id,
        room_id=payload.room_id,
        count=result["count"],
    )
    db.add(people_count)
    await db.commit()

    return PeopleCountResponse(
        count=result["count"],
        room_id=payload.room_id,
        session_id=payload.session_id,
        processing_time_ms=round((time.time() - t0) * 1000, 2),
        bboxes=result["bboxes"],
    )


@router.post("/register/{student_id}")
async def register_face(
    student_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Enregistre le visage d'un étudiant depuis une photo uploadée."""
    import numpy as np
    import cv2

    contents = await file.read()
    img_array = np.frombuffer(contents, dtype=np.uint8)
    frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

    if frame is None:
        raise HTTPException(status_code=400, detail="Image invalide")

    success = await face_service.register_face(student_id, frame, db)

    if not success:
        raise HTTPException(
            status_code=422,
            detail="Aucun visage détecté dans l'image ou étudiant introuvable",
        )

    return {"message": "Visage enregistré avec succès", "student_id": student_id}
