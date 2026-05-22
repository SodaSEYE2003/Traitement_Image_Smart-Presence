from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.database import engine, Base
from app.api.routes import students, sessions, attendance, detection, rooms, subjects


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Créer les tables au démarrage
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="SmartPresence AI API",
    description="API de gestion de présence par reconnaissance faciale",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS pour Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(students.router, prefix="/api/students", tags=["Étudiants"])
app.include_router(sessions.router, prefix="/api/sessions", tags=["Sessions"])
app.include_router(attendance.router, prefix="/api/attendance", tags=["Présences"])
app.include_router(detection.router, prefix="/api/detection", tags=["Détection"])
app.include_router(rooms.router, prefix="/api/rooms", tags=["Salles"])
app.include_router(subjects.router, prefix="/api/subjects", tags=["Matières"])


@app.get("/")
async def root():
    return {"message": "SmartPresence AI API", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "ok"}
