from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Base
    APP_NAME: str = "SmartPresence AI"
    DEBUG: bool = True

    # PostgreSQL
    DATABASE_URL: str = "postgresql+asyncpg://smartpresence:password@localhost:5432/smartpresence_db"

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Détection faciale
    FACE_DETECTION_CONFIDENCE: float = 0.6
    FACE_RECOGNITION_THRESHOLD: float = 0.4  # Distance cosinus (plus bas = plus strict)
    FACE_IMAGES_DIR: str = "data/face_images"
    FACE_EMBEDDINGS_DIR: str = "data/embeddings"

    # DeepFace
    DEEPFACE_MODEL: str = "ArcFace"         # ArcFace = meilleure précision
    DEEPFACE_DETECTOR: str = "retinaface"   # retinaface = meilleure détection
    DEEPFACE_DISTANCE_METRIC: str = "cosine"

    # Comptage de personnes
    PERSON_DETECTION_CONFIDENCE: float = 0.5
    YOLO_MODEL: str = "yolov8n.pt"          # nano = rapide, yolov8s.pt = meilleur

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
