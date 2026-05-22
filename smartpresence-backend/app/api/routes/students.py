from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.database import get_db
from app.models.models import Student
from app.schemas.schemas import StudentCreate, StudentUpdate, StudentResponse

router = APIRouter()


@router.get("/", response_model=List[StudentResponse])
async def list_students(
    class_id: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Student).where(Student.is_active == True)
    if class_id:
        query = query.where(Student.class_id == class_id)
    result = await db.execute(query)
    students = result.scalars().all()
    return [StudentResponse.from_orm_with_embedding(s) for s in students]


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student).where(Student.id == student_id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=404, detail="Étudiant introuvable")
    return StudentResponse.from_orm_with_embedding(student)


@router.post("/", response_model=StudentResponse, status_code=201)
async def create_student(payload: StudentCreate, db: AsyncSession = Depends(get_db)):
    student = Student(**payload.model_dump())
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return StudentResponse.from_orm_with_embedding(student)


@router.patch("/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: str,
    payload: StudentUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Student).where(Student.id == student_id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=404, detail="Étudiant introuvable")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(student, key, value)

    await db.commit()
    await db.refresh(student)
    return StudentResponse.from_orm_with_embedding(student)


@router.delete("/{student_id}", status_code=204)
async def delete_student(student_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student).where(Student.id == student_id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=404, detail="Étudiant introuvable")
    student.is_active = False  # soft delete
    await db.commit()
