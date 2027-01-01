"""SQLite database initialization, connection helper, and seed data matching the SentinelAI reference."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterator

from app import config


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_db_path() -> Path:
    return config.DB_PATH


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    path = get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS pipeline_health (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_label TEXT NOT NULL UNIQUE,
    pressure REAL NOT NULL,
    flow REAL NOT NULL,
    temp REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS weekly_threat_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_label TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL,
    detected INTEGER NOT NULL,
    resolved INTEGER NOT NULL,
    escalated INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    message TEXT NOT NULL,
    time_label TEXT NOT NULL,
    location TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sensor_network (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_type TEXT NOT NULL UNIQUE,
    total_count INTEGER NOT NULL,
    online_count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS failure_predictions (
    id TEXT PRIMARY KEY,
    component TEXT NOT NULL,
    risk TEXT NOT NULL,
    probability INTEGER NOT NULL,
    timeframe TEXT NOT NULL,
    failure_mode TEXT NOT NULL,
    status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sensor_degradation (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_label TEXT NOT NULL UNIQUE,
    vibration REAL NOT NULL,
    corrosion REAL NOT NULL,
    pressure REAL NOT NULL,
    temp REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS maintenance_schedule (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task TEXT NOT NULL UNIQUE,
    priority TEXT NOT NULL,
    due TEXT NOT NULL,
    assigned TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS threats (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    location TEXT NOT NULL,
    severity TEXT NOT NULL,
    confidence INTEGER NOT NULL,
    detected_label TEXT NOT NULL,
    status TEXT NOT NULL,
    source TEXT NOT NULL,
    km_marker REAL DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS surveillance_feeds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    feed_type TEXT NOT NULL,
    status TEXT NOT NULL,
    coverage TEXT NOT NULL,
    battery INTEGER,
    has_threat INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS threat_timeline (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_label TEXT NOT NULL UNIQUE,
    threat_count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS response_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_label TEXT NOT NULL,
    action TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS strategic_performance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    month_label TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL,
    uptime REAL NOT NULL,
    incidents INTEGER NOT NULL,
    cost_millions REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS ingested_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data_type TEXT NOT NULL,
    source_file TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analysis_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data_type TEXT NOT NULL,
    plugin_name TEXT NOT NULL,
    record_count INTEGER NOT NULL,
    quality_score REAL NOT NULL,
    report_markdown TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS llm_plugins (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    api_key TEXT NOT NULL DEFAULT '',
    endpoint TEXT,
    status TEXT NOT NULL DEFAULT 'disconnected',
    enabled INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    capabilities_json TEXT NOT NULL DEFAULT '[]',
    last_used TEXT,
    processing_count INTEGER NOT NULL DEFAULT 0,
    temperature REAL NOT NULL DEFAULT 0.3,
    max_tokens INTEGER NOT NULL DEFAULT 4096
);

CREATE TABLE IF NOT EXISTS drones (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    model TEXT NOT NULL,
    status TEXT NOT NULL,
    battery REAL NOT NULL,
    signal REAL NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    mission TEXT NOT NULL,
    stream_url TEXT,
    telemetry_endpoint TEXT,
    last_seen TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS drone_streams (
    id TEXT PRIMARY KEY,
    drone_id TEXT NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    video_url TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    altitude REAL NOT NULL,
    battery REAL NOT NULL,
    signal REAL NOT NULL,
    speed REAL NOT NULL,
    heading REAL NOT NULL,
    last_update TEXT NOT NULL,
    FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS drone_telemetry_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drone_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    altitude REAL NOT NULL,
    speed REAL NOT NULL,
    battery REAL NOT NULL,
    signal REAL NOT NULL,
    temperature REAL NOT NULL,
    vibration REAL NOT NULL,
    FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS drone_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    content_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    image_format TEXT,
    row_count INTEGER,
    uploaded_at TEXT NOT NULL
);
"""


def init_db() -> None:
    """Create schema tables and seed initial reference data idempotently."""
    config.DATA_DIR.mkdir(parents=True, exist_ok=True)
    config.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    now = _now_iso()
    one_hour_ago = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    two_hours_ago = (datetime.now(timezone.utc) - timedelta(hours=2)).isoformat()

    with get_conn() as conn:
        conn.executescript(SCHEMA_SQL)

        # Dashboard: pipeline health
        conn.executemany(
            "INSERT OR IGNORE INTO pipeline_health (time_label, pressure, flow, temp) VALUES (?, ?, ?, ?)",
            [
                ("00:00", 1420, 850, 62),
                ("04:00", 1415, 845, 61),
                ("08:00", 1430, 860, 64),
                ("12:00", 1425, 855, 66),
                ("16:00", 1418, 848, 65),
                ("20:00", 1422, 852, 63),
                ("24:00", 1428, 858, 62),
            ],
        )

        # Dashboard: weekly threats
        conn.executemany(
            "INSERT OR IGNORE INTO weekly_threat_stats (day_label, sort_order, detected, resolved, escalated) VALUES (?, ?, ?, ?, ?)",
            [
                ("Mon", 1, 12, 11, 1),
                ("Tue", 2, 8, 8, 0),
                ("Wed", 3, 15, 14, 1),
                ("Thu", 4, 6, 6, 0),
                ("Fri", 5, 10, 9, 1),
                ("Sat", 6, 4, 4, 0),
                ("Sun", 7, 7, 7, 0),
            ],
        )

        # Alerts (only seed if empty)
        if conn.execute("SELECT COUNT(*) FROM alerts").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO alerts (type, severity, message, time_label, location, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                [
                    ("threat", "high", "Unauthorized vehicle detected near KM 247", "2 min ago", "Sector 7", now),
                    ("maintenance", "medium", "Pressure anomaly predicted at valve station 12", "15 min ago", "Sector 3", now),
                    ("sensor", "low", "Ground sensor GS-089 battery below 20%", "32 min ago", "Sector 5", now),
                    ("threat", "medium", "Perimeter breach alert - drone activity detected", "1 hr ago", "Sector 12", one_hour_ago),
                    ("maintenance", "high", "Corrosion risk elevated on pipe segment PS-445", "2 hr ago", "Sector 9", two_hours_ago),
                ],
            )

        # Sensor network status
        conn.executemany(
            "INSERT OR IGNORE INTO sensor_network (sensor_type, total_count, online_count) VALUES (?, ?, ?)",
            [
                ("Ground Sensors", 156, 152),
                ("Aerial Drones", 8, 6),
                ("Satellite Feeds", 3, 3),
                ("IoT Nodes", 284, 279),
            ],
        )

        # Predictive integrity: failure predictions
        conn.executemany(
            """INSERT OR IGNORE INTO failure_predictions
               (id, component, risk, probability, timeframe, failure_mode, status)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            [
                ("FP-001", "Valve Station 12", "High", 87, "3-5 days", "Pressure valve degradation", "critical"),
                ("FP-002", "Pipe Segment PS-445", "High", 78, "7-10 days", "Corrosion acceleration", "critical"),
                ("FP-003", "Pump Station 7", "Medium", 62, "14-21 days", "Bearing wear detected", "warning"),
                ("FP-004", "Flow Meter FM-203", "Medium", 55, "21-30 days", "Calibration drift", "warning"),
                ("FP-005", "Compressor Unit 3", "Low", 34, "30-45 days", "Vibration anomaly", "monitoring"),
            ],
        )

        # Predictive integrity: degradation readings
        conn.executemany(
            "INSERT OR IGNORE INTO sensor_degradation (time_label, vibration, corrosion, pressure, temp) VALUES (?, ?, ?, ?, ?)",
            [
                ("00:00", 2.3, 0.12, 1420, 62),
                ("02:00", 2.4, 0.12, 1418, 61),
                ("04:00", 2.5, 0.13, 1415, 60),
                ("06:00", 2.8, 0.13, 1422, 61),
                ("08:00", 3.1, 0.14, 1430, 64),
                ("10:00", 3.4, 0.14, 1428, 65),
                ("12:00", 3.6, 0.15, 1425, 66),
                ("14:00", 3.9, 0.15, 1420, 67),
                ("16:00", 4.2, 0.16, 1418, 65),
                ("18:00", 4.5, 0.16, 1422, 64),
                ("20:00", 4.3, 0.17, 1425, 63),
                ("22:00", 4.1, 0.17, 1423, 62),
            ],
        )

        # Predictive integrity: maintenance schedule
        conn.executemany(
            "INSERT OR IGNORE INTO maintenance_schedule (task, priority, due, assigned, completed) VALUES (?, ?, ?, ?, 0)",
            [
                ("Replace pressure valve VS-12", "critical", "2 days", "Team Alpha"),
                ("Corrosion treatment PS-445", "critical", "5 days", "Team Bravo"),
                ("Bearing inspection Pump 7", "high", "12 days", "Team Charlie"),
                ("Recalibrate flow meter FM-203", "medium", "18 days", "Team Delta"),
                ("Vibration analysis Compressor 3", "low", "28 days", "Team Echo"),
            ],
        )

        # Surveillance: threats
        conn.executemany(
            """INSERT OR IGNORE INTO threats
               (id, type, location, severity, confidence, detected_label, status, source, km_marker, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                ("TH-001", "Unauthorized Vehicle", "KM 247.3 - Sector 7", "high", 94, "2 min ago", "tracking", "Drone Alpha-3", 247.3, now),
                ("TH-002", "Perimeter Breach", "KM 189.7 - Sector 12", "medium", 87, "18 min ago", "responding", "Ground Sensor GS-142", 189.7, now),
                ("TH-003", "Suspicious Activity", "KM 89.2 - Sector 3", "low", 72, "45 min ago", "monitoring", "Satellite Feed SAT-2", 89.2, now),
                ("TH-004", "Drone Incursion", "KM 312.1 - Sector 15", "high", 91, "1 hr ago", "interdicted", "Radar System R-07", 312.1, one_hour_ago),
            ],
        )

        # Surveillance feeds
        conn.executemany(
            """INSERT OR IGNORE INTO surveillance_feeds
               (name, feed_type, status, coverage, battery, has_threat)
               VALUES (?, ?, ?, ?, ?, ?)""",
            [
                ("Drone Alpha-3", "aerial", "active", "Sector 7", 72, 1),
                ("Drone Bravo-1", "aerial", "active", "Sector 12", 85, 0),
                ("Satellite SAT-1", "satellite", "active", "Sectors 1-8", None, 0),
                ("Satellite SAT-2", "satellite", "active", "Sectors 9-16", None, 1),
                ("Ground Array North", "ground", "active", "Sectors 1-4", None, 0),
                ("Ground Array South", "ground", "active", "Sectors 13-16", None, 0),
            ],
        )

        # Threat timeline
        conn.executemany(
            "INSERT OR IGNORE INTO threat_timeline (time_label, threat_count) VALUES (?, ?)",
            [
                ("00:00", 1), ("02:00", 0), ("04:00", 2), ("06:00", 1),
                ("08:00", 3), ("10:00", 2), ("12:00", 4), ("14:00", 2),
                ("16:00", 1), ("18:00", 3), ("20:00", 2), ("22:00", 1),
            ],
        )

        # Response log
        if conn.execute("SELECT COUNT(*) FROM response_log").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO response_log (time_label, action, status, created_at) VALUES (?, ?, ?, ?)",
                [
                    ("14:32", "Drone Alpha-3 deployed to Sector 7", "completed", now),
                    ("14:30", "Alert dispatched to response team Charlie", "completed", now),
                    ("14:28", "AI confirmed unauthorized vehicle - 94% confidence", "completed", now),
                    ("14:27", "Ground sensor GS-089 triggered anomaly detection", "completed", now),
                    ("14:25", "Satellite SAT-2 flagged movement pattern", "completed", now),
                    ("14:20", "Routine patrol completed Sector 12", "completed", now),
                ],
            )

        # Strategic performance
        conn.executemany(
            """INSERT OR IGNORE INTO strategic_performance
               (month_label, sort_order, uptime, incidents, cost_millions)
               VALUES (?, ?, ?, ?, ?)""",
            [
                ("Jan", 1, 99.2, 4, 2.1),
                ("Feb", 2, 99.5, 3, 1.8),
                ("Mar", 3, 99.1, 5, 2.4),
                ("Apr", 4, 99.6, 2, 1.5),
                ("May", 5, 99.8, 2, 1.3),
                ("Jun", 6, 99.7, 1, 1.1),
                ("Jul", 7, 99.9, 1, 0.9),
                ("Aug", 8, 99.8, 2, 1.2),
            ],
        )

        # LLM plugins (no realistic hardcoded secrets — users configure keys via UI/env)
        if conn.execute("SELECT COUNT(*) FROM llm_plugins").fetchone()[0] == 0:
            conn.executemany(
                """INSERT INTO llm_plugins
                   (id, name, provider, model, api_key, endpoint, status, enabled, description,
                    capabilities_json, last_used, processing_count, temperature, max_tokens)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                [
                    (
                        "1",
                        "GPT-4 Pipeline Analyst",
                        "OpenAI",
                        "gpt-4-turbo",
                        "",
                        "https://api.openai.com/v1",
                        "connected",
                        1,
                        "Advanced analysis of pipeline sensor data with anomaly detection and predictive insights.",
                        json.dumps(["Anomaly Detection", "Predictive Analysis", "Report Generation", "Natural Language Q&A"]),
                        "2 min ago",
                        1247,
                        0.3,
                        4096,
                    ),
                    (
                        "2",
                        "Claude Security Assessor",
                        "Anthropic",
                        "claude-3-opus",
                        "",
                        "https://api.anthropic.com/v1",
                        "connected",
                        1,
                        "Specialized threat assessment and security intelligence analysis from surveillance data.",
                        json.dumps(["Threat Assessment", "Pattern Recognition", "Intelligence Reports", "Risk Scoring"]),
                        "15 min ago",
                        834,
                        0.3,
                        4096,
                    ),
                    (
                        "3",
                        "Local LLaMA Inspector",
                        "Meta (Self-Hosted)",
                        "llama-3-70b",
                        "",
                        "http://localhost:8080/v1",
                        "connected",
                        1,
                        "On-premises model for sensitive data processing with zero external API calls.",
                        json.dumps(["Data Classification", "Compliance Check", "Maintenance Scheduling", "Local Processing"]),
                        "1 hr ago",
                        562,
                        0.2,
                        4096,
                    ),
                    (
                        "4",
                        "Gemini Satellite Analyst",
                        "Google",
                        "gemini-1.5-pro",
                        "",
                        "https://generativelanguage.googleapis.com/v1",
                        "disconnected",
                        0,
                        "Multi-modal analysis of satellite imagery combined with sensor data for comprehensive monitoring.",
                        json.dumps(["Image Analysis", "Multi-Modal Fusion", "Geospatial Intelligence", "Change Detection"]),
                        "3 days ago",
                        189,
                        0.3,
                        4096,
                    ),
                ],
            )

        # Drones
        if conn.execute("SELECT COUNT(*) FROM drones").fetchone()[0] == 0:
            conn.executemany(
                """INSERT INTO drones
                   (id, name, model, status, battery, signal, lat, lng, mission, stream_url, telemetry_endpoint, last_seen)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                [
                    ("drone-001", "Alpha-3", "DJI Matrice 300 RTK", "active", 78, 92, 40.7128, -74.0060, "Pipeline Inspection Sector 7", "rtmp://drone-alpha-3/live", None, now),
                    ("drone-002", "Bravo-1", "Skydio X2D", "active", 85, 88, 40.7580, -73.9855, "Surveillance Patrol Sector 12", "rtmp://drone-bravo-1/live", None, now),
                    ("drone-003", "Charlie-2", "Autel EVO II Pro", "idle", 100, 0, 40.7489, -73.9680, "Standby", None, None, one_hour_ago),
                    ("drone-004", "Delta-4", "DJI Mavic 3 Enterprise", "maintenance", 45, 0, 40.7282, -73.7949, "Maintenance - Motor Replacement", None, None, two_hours_ago),
                ],
            )

        # Drone streams
        if conn.execute("SELECT COUNT(*) FROM drone_streams").fetchone()[0] == 0:
            conn.executemany(
                """INSERT INTO drone_streams
                   (id, drone_id, name, status, video_url, latitude, longitude, altitude, battery, signal, speed, heading, last_update)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                [
                    ("stream-001", "drone-001", "Alpha-3 Live Feed", "connected", "rtmp://drone-alpha-3/live", 40.7128, -74.0060, 120.0, 78.0, 92.0, 15.3, 245.0, now),
                    ("stream-002", "drone-002", "Bravo-1 Live Feed", "connected", "rtmp://drone-bravo-1/live", 40.7580, -73.9855, 85.0, 85.0, 88.0, 12.7, 180.0, now),
                ],
            )

        # Seed initial telemetry baseline for active drones
        if conn.execute("SELECT COUNT(*) FROM drone_telemetry_history").fetchone()[0] == 0:
            seed_points = [
                ("drone-001", now, 120.0, 15.3, 78.0, 92.0, 42.0, 2.4),
                ("drone-002", now, 85.0, 12.7, 85.0, 88.0, 39.5, 1.9),
                ("drone-003", now, 0.0, 0.0, 100.0, 0.0, 28.0, 0.1),
                ("drone-004", now, 0.0, 0.0, 45.0, 0.0, 25.0, 0.0),
            ]
            conn.executemany(
                """INSERT INTO drone_telemetry_history
                   (drone_id, timestamp, altitude, speed, battery, signal, temperature, vibration)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                seed_points,
            )
