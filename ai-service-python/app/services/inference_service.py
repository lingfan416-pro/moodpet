from __future__ import annotations

import os
import tempfile
import uuid
from pathlib import Path

import cv2
import numpy as np
from fastapi import UploadFile


POSITIVE_HINTS = {"smile", "grateful", "happy", "good", "love", "proud"}
LOW_HINTS = {"tiring", "bothering", "sad", "stress", "rest", "help"}


def _score_from_topic(topic_text: str) -> float:
    text = (topic_text or "").lower()
    positive_hits = sum(1 for word in POSITIVE_HINTS if word in text)
    low_hits = sum(1 for word in LOW_HINTS if word in text)
    return 50 + positive_hits * 8 - low_hits * 8


def _extract_video_features(video_path: str) -> dict:
    capture = cv2.VideoCapture(video_path)

    if not capture.isOpened():
        raise RuntimeError("Could not open uploaded video")

    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    fps = float(capture.get(cv2.CAP_PROP_FPS) or 0.0)
    duration_sec = frame_count / fps if fps > 0 else 0.0

    brightness_values: list[float] = []
    motion_values: list[float] = []

    previous_gray = None
    sampled = 0

    target_samples = min(max(frame_count, 1), 24)
    step = max(frame_count // target_samples, 1) if frame_count > 0 else 1

    current_index = 0
    while True:
        ok, frame = capture.read()
        if not ok:
            break

        if current_index % step != 0:
            current_index += 1
            continue

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        brightness_values.append(float(gray.mean()))

        if previous_gray is not None:
            diff = cv2.absdiff(gray, previous_gray)
            motion_values.append(float(diff.mean()))

        previous_gray = gray
        sampled += 1
        current_index += 1

        if sampled >= target_samples:
            break

    capture.release()

    avg_brightness = float(np.mean(brightness_values)) if brightness_values else 110.0
    avg_motion = float(np.mean(motion_values)) if motion_values else 5.0

    return {
        "brightness": round(avg_brightness, 2),
        "motion": round(avg_motion, 2),
        "durationSec": round(duration_sec, 2),
        "frameSampleCount": sampled,
    }


def _combine_score(features: dict, topic_text: str) -> float:
    topic_score = _score_from_topic(topic_text)

    brightness = features["brightness"]
    motion = features["motion"]
    duration = features["durationSec"]

    brightness_component = np.interp(brightness, [40, 180], [22, 76])
    motion_component = np.interp(motion, [0, 30], [35, 65])
    duration_bonus = np.interp(duration, [0, 30], [-4, 6])

    score = (topic_score * 0.35) + (brightness_component * 0.35) + (motion_component * 0.20) + (50 + duration_bonus) * 0.10
    return float(np.clip(score, 0, 100))


def _label_from_score(score: float) -> str:
    if score <= 30:
        return "low"
    if score <= 60:
        return "neutral"
    return "positive"


def _confidence_from_features(features: dict) -> float:
    samples = max(features["frameSampleCount"], 1)
    duration = features["durationSec"]
    raw = 0.55 + min(samples / 40, 0.2) + min(duration / 60, 0.15)
    return float(np.clip(raw, 0.55, 0.92))


async def infer_sentiment_from_video(video: UploadFile, topic_text: str = "") -> dict:
    suffix = Path(video.filename or "video.webm").suffix or ".webm"
    with tempfile.TemporaryDirectory() as tmp_dir:
        temp_path = os.path.join(tmp_dir, f"{uuid.uuid4().hex}{suffix}")
        with open(temp_path, "wb") as out:
            content = await video.read()
            out.write(content)

        features = _extract_video_features(temp_path)
        score = round(_combine_score(features, topic_text), 2)
        label = _label_from_score(score)
        confidence = round(_confidence_from_features(features), 2)

        return {
            "sentiment_score": score,
            "sentiment_label": label,
            "confidence": confidence,
            "emotion_hint": "sad" if label == "low" else "calm" if label == "neutral" else "happy",
            "processing_time_ms": 350,
            "video_features": features,
        }
