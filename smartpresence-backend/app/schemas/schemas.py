from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time, datetime
from enum import Enum


class SessionStatus(str, Enum):
    planned = "planned"
    ongoing = "ongoing"
    finished = "finished"


class AttendanceStatus(str, Enum):
    present = "present"
    absent = "absent"
    late = "late"


class RoomBase(BaseModel):
    room_name: str
    capacity: int
    building: Optional[str] = None

class RoomCreate(RoomBase):
    pass

class RoomResponse(RoomBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True


class SubjectBase(BaseModel):
    name: str
    code: Optional[str] = None

class SubjectCreate(SubjectBase):
    pass

class SubjectResponse(SubjectBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True


class AcademicClassBase(BaseModel):
    name: str
    description: Optional[str] = None

class AcademicClassCreate(AcademicClassBase):
    pass

class AcademicClassResponse(AcademicClassBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True


class StudentBase(BaseModel):
    student_number: str
    first_name: str
    last_name: str
    email: Optional[str] = None
    class_id: str

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    class_id: Optional[str] = None
    is_active: Optional[bool] = None

class StudentResponse(StudentBase):
    id: str
    photo_path: Optional[str] = None
    is_active: bool
    has_face_embedding: bool = False
    created_at: datetime
    class Config:
        from_attributes = True

    @classmethod
    def from_orm_with_embedding(cls, student):
        return cls(
            id=student.id,
            student_number=student.student_number,
            first_name=student.first_name,
            last_name=student.last_name,
            email=student.email,
            class_id=student.class_id,
            photo_path=student.photo_path,
            is_active=student.is_active,
            has_face_embedding=student.face_embedding is not None,
            created_at=student.created_at,
        )


class SessionBase(BaseModel):
    class_id: str
    subject_id: str
    room_id: str
    date: date
    start_time: time
    end_time: time

class SessionCreate(SessionBase):
    pass

class SessionUpdate(BaseModel):
    status: Optional[SessionStatus] = None
    date: Optional[date] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None

class SessionResponse(SessionBase):
    id: str
    status: SessionStatus
    created_at: datetime
    class_name: Optional[str] = None
    subject_name: Optional[str] = None
    room_name: Optional[str] = None
    class Config:
        from_attributes = True


class AttendanceResponse(BaseModel):
    id: str
    session_id: str
    student_id: str
    status: AttendanceStatus
    detected_at: Optional[datetime] = None
    confidence: Optional[float] = None
    student_name: Optional[str] = None
    class Config:
        from_attributes = True

class AttendanceUpdate(BaseModel):
    status: AttendanceStatus

class AttendanceSummary(BaseModel):
    session_id: str
    total_students: int
    present: int
    absent: int
    late: int
    rate: float


class DetectionResult(BaseModel):
    student_id: Optional[str] = None
    student_name: Optional[str] = None
    confidence: float
    recognized: bool
    bbox: Optional[List[int]] = None


class FrameDetectionRequest(BaseModel):
    session_id: str
    frame_b64: str
    room_id: Optional[str] = None


class FrameDetectionResponse(BaseModel):
    session_id: str
    detections: List[DetectionResult]
    faces_detected: int
    faces_recognized: int
    processing_time_ms: float
    # Nouveaux champs
    hand_raised: bool = False
    liveness_real: bool = True
    liveness_score: float = 1.0
    should_register: bool = False


class PeopleCountRequest(BaseModel):
    frame_b64: str
    room_id: str
    session_id: Optional[str] = None

class PeopleCountResponse(BaseModel):
    count: int
    room_id: str
    session_id: Optional[str] = None
    processing_time_ms: float
    bboxes: Optional[List[List[int]]] = None


class PeopleCountHistory(BaseModel):
    id: str
    room_id: str
    session_id: Optional[str] = None
    count: int
    recorded_at: datetime
    class Config:
        from_attributes = True
