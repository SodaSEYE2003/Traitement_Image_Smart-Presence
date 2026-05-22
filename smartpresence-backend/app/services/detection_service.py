"""
Service de détection 100% OpenCV - aucune dépendance lourde.

- Reconnaissance faciale : DeepFace avec fallback OpenCV LBPH
- Détection main levée : analyse de position des contours
- Anti-spoofing : analyse de texture (Laplacien)
"""

import base64
import time
import os
import json
import pickle
import numpy as np
import cv2
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.models.models import Student
from app.schemas.schemas import DetectionResult


class FaceDetectionService:
    def __init__(self):
        # Détecteurs OpenCV (Haar Cascades - intégrés dans OpenCV)
        cascade_path = cv2.data.haarcascades
        self._face_cascade = cv2.CascadeClassifier(
            cascade_path + "haarcascade_frontalface_default.xml"
        )
        self._eye_cascade = cv2.CascadeClassifier(
            cascade_path + "haarcascade_eye.xml"
        )
        self._upper_body_cascade = cv2.CascadeClassifier(
            cascade_path + "haarcascade_upperbody.xml"
        )

    def decode_frame(self, frame_b64: str) -> np.ndarray:
        """Décode une image base64 en array numpy (BGR)"""
        if "," in frame_b64:
            frame_b64 = frame_b64.split(",")[1]
        img_bytes = base64.b64decode(frame_b64)
        img_array = np.frombuffer(img_bytes, dtype=np.uint8)
        frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Impossible de décoder l'image")
        return frame

    def detect_hand_raised(self, frame: np.ndarray) -> bool:
        """
        Détecte si une main est levée.
        Méthode : analyse des contours dans la moitié supérieure de l'image.
        Si un contour significatif apparaît en haut ET un visage en bas → main levée.
        """
        h, w = frame.shape[:2]
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Détecter les visages
        faces = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(80, 80)
        )

        if len(faces) == 0:
            return False

        # Zone du visage (y moyen)
        face_y_centers = [fy + fh // 2 for (fx, fy, fw, fh) in faces]
        avg_face_y = np.mean(face_y_centers)

        # Chercher des contours significatifs AU-DESSUS du visage
        # Zone : de 0 jusqu'à la position du visage
        upper_zone = gray[0:int(avg_face_y), :]

        # Flou + détection de bords
        blurred = cv2.GaussianBlur(upper_zone, (5, 5), 0)
        edges = cv2.Canny(blurred, 30, 100)

        # Trouver les contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        # Filtrer les petits contours
        significant = [c for c in contours if cv2.contourArea(c) > 800]

        # Si des contours significatifs dans le tiers supérieur → main levée probable
        if significant:
            # Vérifier que ces contours sont vraiment au-dessus
            for contour in significant:
                M = cv2.moments(contour)
                if M["m00"] > 0:
                    cy = int(M["m01"] / M["m00"])
                    # Si le contour est dans la moitié supérieure de la zone
                    if cy < upper_zone.shape[0] * 0.7:
                        return True

        # Fallback : skin detection dans la partie haute
        return self._detect_skin_in_upper_region(frame, avg_face_y)

    def _detect_skin_in_upper_region(self, frame: np.ndarray, face_y: float) -> bool:
        """Détecte la présence de peau (main) au-dessus du visage."""
        h, w = frame.shape[:2]
        upper_limit = max(0, int(face_y - 20))
        upper_region = frame[0:upper_limit, :]

        if upper_region.size == 0:
            return False

        # Convertir en HSV pour détecter la peau
        hsv = cv2.cvtColor(upper_region, cv2.COLOR_BGR2HSV)
        lower_skin = np.array([0, 20, 70], dtype=np.uint8)
        upper_skin = np.array([20, 255, 255], dtype=np.uint8)
        mask = cv2.inRange(hsv, lower_skin, upper_skin)

        skin_ratio = np.sum(mask > 0) / mask.size
        return skin_ratio > 0.03  # Plus de 3% de pixels peau → main probable

    def check_liveness(self, frame: np.ndarray) -> dict:
        """
        Anti-spoofing amélioré avec plusieurs critères :
        1. Variance du Laplacien (texture/netteté)
        2. Détection des yeux (une photo peut ne pas avoir les yeux bien détectés)
        3. Analyse de la saturation des couleurs (photo = couleurs plates)
        4. Ratio taille visage/image (photo tenue à la main = visage petit)
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        h_frame, w_frame = frame.shape[:2]

        faces = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
        )

        if len(faces) == 0:
            return {"is_real": True, "score": 0.5, "label": "no_face"}

        # Prendre le plus grand visage
        faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
        fx, fy, fw, fh = faces[0]
        face_roi_gray = gray[fy:fy + fh, fx:fx + fw]
        face_roi_color = frame[fy:fy + fh, fx:fx + fw]

        scores = []

        # ── Critère 1 : Texture (Laplacien) ─────────────────────────────────
        laplacian_var = cv2.Laplacian(face_roi_gray, cv2.CV_64F).var()
        # Vrai visage : > 80, Photo nette : 40-200, Photo floue : < 40
        texture_score = min(laplacian_var / 300.0, 1.0)
        scores.append(("texture", texture_score, laplacian_var > 50))

        # ── Critère 2 : Détection des yeux ───────────────────────────────────
        eyes = self._eye_cascade.detectMultiScale(
            face_roi_gray, scaleFactor=1.1, minNeighbors=5, minSize=(15, 15)
        )
        # Un vrai visage a 2 yeux bien détectés
        # Une photo peut en avoir 0, 1 ou des faux positifs
        eyes_detected = len(eyes)
        eyes_ok = eyes_detected >= 2

        if eyes_ok:
            # Vérifier que les yeux sont dans la moitié supérieure du visage
            valid_eyes = [e for e in eyes if e[1] < fh // 2]
            eyes_ok = len(valid_eyes) >= 2

        eye_score = 1.0 if eyes_ok else 0.2
        scores.append(("eyes", eye_score, eyes_ok))

        # ── Critère 3 : Saturation des couleurs ──────────────────────────────
        hsv = cv2.cvtColor(face_roi_color, cv2.COLOR_BGR2HSV)
        saturation = hsv[:, :, 1].mean()
        # Vrai visage : saturation modérée (30-100)
        # Photo sur écran : très haute saturation (>120)
        # Photo imprimée : saturation basse ou normale
        # On pénalise les saturations extrêmes
        if saturation > 130:  # Probablement écran/photo numérique
            sat_score = 0.3
            sat_ok = False
        elif saturation < 10:  # Image trop terne
            sat_score = 0.4
            sat_ok = False
        else:
            sat_score = 0.8
            sat_ok = True
        scores.append(("saturation", sat_score, sat_ok))

        # ── Critère 4 : Taille relative du visage ────────────────────────────
        face_ratio = (fw * fh) / (w_frame * h_frame)
        # Si quelqu'un tient une photo devant la caméra, le visage dans la photo
        # sera proportionnellement plus petit
        # Vrai visage à distance normale : 5-40% de l'image
        size_ok = 0.04 < face_ratio < 0.70
        size_score = 0.9 if size_ok else 0.3
        scores.append(("size", size_score, size_ok))

        # ── Décision finale ───────────────────────────────────────────────────
        # Poids : yeux (40%) + texture (30%) + saturation (20%) + taille (10%)
        weights = {"eyes": 0.40, "texture": 0.30, "saturation": 0.20, "size": 0.10}
        final_score = sum(
            s * weights[name] for name, s, _ in scores
        )

        # Compter les critères qui échouent
        failed = sum(1 for _, _, ok in scores if not ok)

        # Strict : si 2+ critères échouent → photo
        is_real = failed <= 1 and final_score > 0.5

        print(f"[Liveness] texture={laplacian_var:.1f} eyes={eyes_detected} sat={saturation:.1f} face_ratio={face_ratio:.3f} → {'REAL' if is_real else 'SPOOF'} (score={final_score:.2f})")

        return {
            "is_real": is_real,
            "score": round(final_score, 3),
            "label": "real" if is_real else "spoof",
        }

    def extract_face_features(self, frame: np.ndarray) -> Optional[np.ndarray]:
        """
        Extrait les features du visage avec OpenCV.
        Retourne un vecteur de features normalisé.
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
        )

        if len(faces) == 0:
            return None

        # Prendre le plus grand visage
        faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
        fx, fy, fw, fh = faces[0]
        face_roi = gray[fy:fy + fh, fx:fx + fw]

        # Redimensionner à taille fixe
        face_resized = cv2.resize(face_roi, (100, 100))

        # Normaliser
        face_normalized = face_resized.astype(np.float32) / 255.0

        return face_normalized.flatten()

    def cosine_distance(self, a: np.ndarray, b: np.ndarray) -> float:
        """Distance cosinus entre deux vecteurs."""
        a = np.array(a, dtype=np.float32)
        b = np.array(b, dtype=np.float32)
        norm_a = np.linalg.norm(a)
        norm_b = np.linalg.norm(b)
        if norm_a == 0 or norm_b == 0:
            return 1.0
        return 1.0 - float(np.dot(a, b) / (norm_a * norm_b))

    def get_face_bboxes(self, frame: np.ndarray) -> List[List[int]]:
        """Retourne les boîtes englobantes des visages détectés."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
        )
        return [[int(x), int(y), int(w), int(h)] for (x, y, w, h) in faces]

    async def recognize_faces(
        self,
        frame: np.ndarray,
        db: AsyncSession,
        require_hand_raised: bool = True,
        check_liveness: bool = True,
    ) -> dict:
        """
        Reconnaissance faciale complète avec main levée + anti-spoofing.
        """
        # 1. Détection main levée
        hand_raised = self.detect_hand_raised(frame)

        # 2. Anti-spoofing
        liveness = {"is_real": True, "score": 1.0, "label": "unknown"}
        if check_liveness:
            liveness = self.check_liveness(frame)

        # 3. Récupérer les étudiants avec embedding
        result = await db.execute(
            select(Student).where(
                Student.face_embedding.isnot(None),
                Student.is_active == True,
            )
        )
        students = result.scalars().all()

        detections: List[DetectionResult] = []
        bboxes = self.get_face_bboxes(frame)

        if students:
            features = self.extract_face_features(frame)

            if features is not None:
                best_student = None
                best_distance = float("inf")

                for student in students:
                    embedding = student.face_embedding
                    if not embedding:
                        continue
                    dist = self.cosine_distance(features, embedding)
                    if dist < best_distance:
                        best_distance = dist
                        best_student = student

                threshold = settings.FACE_RECOGNITION_THRESHOLD
                recognized = best_distance <= threshold

                bbox = bboxes[0] if bboxes else None

                if recognized and best_student:
                    detections.append(DetectionResult(
                        student_id=best_student.id,
                        student_name=best_student.full_name,
                        confidence=round(1 - best_distance, 3),
                        recognized=True,
                        bbox=bbox,
                    ))
                else:
                    detections.append(DetectionResult(
                        confidence=round(1 - best_distance, 3) if best_distance != float("inf") else 0.0,
                        recognized=False,
                        bbox=bbox,
                    ))
            else:
                # Visage non détecté
                for bbox in bboxes:
                    detections.append(DetectionResult(
                        confidence=0.0,
                        recognized=False,
                        bbox=bbox,
                    ))

        # 4. Décider si on enregistre
        should_register = (
            (not require_hand_raised or hand_raised)
            and liveness["is_real"]
            and any(d.recognized for d in detections)
        )

        return {
            "detections": detections,
            "hand_raised": hand_raised,
            "liveness": liveness,
            "should_register": should_register,
        }

    async def register_face(
        self,
        student_id: str,
        frame: np.ndarray,
        db: AsyncSession,
    ) -> bool:
        """Enregistre le visage d'un étudiant via OpenCV."""
        features = self.extract_face_features(frame)
        if features is None:
            return False

        result = await db.execute(select(Student).where(Student.id == student_id))
        student = result.scalar_one_or_none()
        if not student:
            return False

        student.face_embedding = features.tolist()
        await db.commit()
        return True


# ─── Comptage de personnes avec OpenCV HOG ────────────────────────────────────

class PeopleCountingService:
    def __init__(self):
        cascade_path = cv2.data.haarcascades
        self._face_cascade = cv2.CascadeClassifier(
            cascade_path + "haarcascade_frontalface_default.xml"
        )
        self._profile_cascade = cv2.CascadeClassifier(
            cascade_path + "haarcascade_profileface.xml"
        )

    def count_people(self, frame: np.ndarray) -> dict:
        """
        Compte les personnes via détection de visages (frontal + profil).
        Plus fiable que HOG pour une webcam en classe.
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        # Améliorer le contraste
        gray = cv2.equalizeHist(gray)

        # Détection frontale (minNeighbors élevé = moins de faux positifs)
        faces_front = self._face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=8, minSize=(60, 60)
        )

        # Détection profil
        faces_profile = self._profile_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=8, minSize=(60, 60)
        )

        # Fusionner et dédupliquer
        all_faces = []
        for (x, y, w, h) in faces_front:
            all_faces.append([int(x), int(y), int(w), int(h)])

        for (x, y, w, h) in faces_profile:
            # Vérifier si ce visage n'est pas déjà détecté (chevauchement > 50%)
            duplicate = False
            for existing in all_faces:
                ex, ey, ew, eh = existing
                overlap_x = max(0, min(x + w, ex + ew) - max(x, ex))
                overlap_y = max(0, min(y + h, ey + eh) - max(y, ey))
                overlap = overlap_x * overlap_y
                if overlap > 0.5 * w * h:
                    duplicate = True
                    break
            if not duplicate:
                all_faces.append([int(x), int(y), int(w), int(h)])

        return {"count": len(all_faces), "bboxes": all_faces}


# Singletons
face_service = FaceDetectionService()
counting_service = PeopleCountingService()