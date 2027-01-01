"""Drone telemetry simulation, alert threshold evaluation, and image metadata inspection."""

from __future__ import annotations

import io
import random
from datetime import datetime, timezone
from typing import Any

from PIL import Image

from app.services.analytics import parse_csv_bytes


LOW_BATTERY_THRESHOLD = 20.0
HIGH_VIBRATION_THRESHOLD = 3.5


def simulate_telemetry_tick(previous: dict[str, Any]) -> dict[str, Any]:
    """Advance drone telemetry by one step matching the SentinelAI reference model."""
    altitude = max(0.0, float(previous["altitude"]) + random.uniform(-2.5, 2.5))
    speed = max(0.0, float(previous["speed"]) + random.uniform(-1.0, 1.0))
    battery = max(0.0, float(previous["battery"]) - 0.1)
    signal = min(100.0, max(0.0, float(previous["signal"]) + random.uniform(-2.5, 2.5)))
    temperature = float(previous["temperature"]) + random.uniform(-1.0, 1.0)
    vibration = max(0.0, float(previous["vibration"]) + random.uniform(-0.25, 0.25))

    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "altitude": round(altitude, 1),
        "speed": round(speed, 1),
        "battery": round(battery, 1),
        "signal": round(signal, 1),
        "temperature": round(temperature, 1),
        "vibration": round(vibration, 2),
    }


def evaluate_telemetry_alerts(telemetry: dict[str, Any]) -> list[dict[str, str]]:
    alerts: list[dict[str, str]] = []
    if float(telemetry.get("battery", 100)) < LOW_BATTERY_THRESHOLD:
        alerts.append(
            {
                "severity": "critical",
                "message": "Low battery warning - Return to base recommended",
            }
        )
    if float(telemetry.get("vibration", 0)) > HIGH_VIBRATION_THRESHOLD:
        alerts.append(
            {
                "severity": "warning",
                "message": "High vibration detected - Check motor condition",
            }
        )
    return alerts


def inspect_drone_upload(filename: str, raw: bytes) -> dict[str, Any]:
    """Extract image dimensions/format via Pillow, or CSV row count for telemetry manifests."""
    lower = filename.lower()
    if lower.endswith(".csv"):
        _, rows = parse_csv_bytes(raw)
        return {
            "width": None,
            "height": None,
            "image_format": "CSV",
            "row_count": len(rows),
        }

    with Image.open(io.BytesIO(raw)) as img:
        return {
            "width": img.width,
            "height": img.height,
            "image_format": (img.format or "IMAGE").upper(),
            "row_count": None,
        }
