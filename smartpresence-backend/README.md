# SmartPresence AI — Backend

API FastAPI pour la gestion de présence par reconnaissance faciale.

## Stack

| Composant | Technologie |
|-----------|-------------|
| Framework | FastAPI + Uvicorn |
| BDD | PostgreSQL (async via asyncpg) |
| ORM | SQLAlchemy 2.0 (async) |
| Reconnaissance faciale | DeepFace + ArcFace |
| Comptage personnes | YOLOv8 (ultralytics) |
| Traitement image | OpenCV |

## Installation

### 1. Prérequis

- Python 3.11+
- PostgreSQL installé et lancé

### 2. Créer la base de données PostgreSQL

```sql
CREATE USER smartpresence WITH PASSWORD 'password';
CREATE DATABASE smartpresence_db OWNER smartpresence;
GRANT ALL PRIVILEGES ON DATABASE smartpresence_db TO smartpresence;
```

### 3. Environnement Python

```bash
# Créer et activer l'environnement virtuel
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt
```

### 4. Configuration

```bash
# Copier le fichier d'environnement
copy .env.example .env   # Windows
cp .env.example .env     # Linux/Mac

# Éditer .env si nécessaire (mot de passe BDD, etc.)
```

### 5. Initialiser la base de données

```bash
python scripts/init_db.py
```

### 6. Lancer le serveur

```bash
uvicorn app.main:app --reload --port 8000
```

L'API est disponible sur : http://localhost:8000  
Documentation Swagger : http://localhost:8000/docs

---

## Endpoints principaux

### Détection
| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/detection/recognize` | Reconnaissance faciale sur une frame |
| POST | `/api/detection/count` | Comptage de personnes |
| POST | `/api/detection/register/{student_id}` | Enregistrer le visage d'un étudiant |

### Présences
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/attendance/session/{id}` | Liste des présences d'une session |
| GET | `/api/attendance/session/{id}/summary` | Résumé statistique |
| POST | `/api/attendance/session/{id}/init` | Initialiser les présences |
| PATCH | `/api/attendance/{id}` | Modifier manuellement une présence |

### Étudiants
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/students/` | Liste des étudiants |
| POST | `/api/students/` | Créer un étudiant |
| PATCH | `/api/students/{id}` | Modifier un étudiant |
| DELETE | `/api/students/{id}` | Désactiver un étudiant |

### Sessions
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/sessions/` | Liste des sessions |
| GET | `/api/sessions/ongoing` | Sessions en cours |
| POST | `/api/sessions/` | Créer une session |
| PATCH | `/api/sessions/{id}` | Modifier le statut |

---

## Architecture de la détection

```
Frontend (Next.js)
    │
    │  POST /api/detection/recognize
    │  { session_id, frame_b64 }
    ▼
FastAPI
    │
    ├── Décoder la frame (base64 → numpy)
    ├── DeepFace.represent() → embeddings
    ├── Comparer avec les embeddings en BDD (distance cosinus)
    ├── Si distance ≤ 0.4 → étudiant reconnu
    └── Mettre à jour attendance en BDD
```

## Flux d'usage recommandé

1. Créer les salles, matières, classes via l'admin
2. Créer les étudiants + enregistrer leur visage (`POST /api/detection/register/{id}`)
3. Créer une session et la passer en `ongoing`
4. Initialiser les présences (`POST /api/attendance/session/{id}/init`)
5. Le frontend envoie des frames toutes les 2-3 secondes
6. L'API reconnaît les visages et met à jour les présences
7. L'admin voit les présences en temps réel
