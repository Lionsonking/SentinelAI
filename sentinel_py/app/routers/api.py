"""REST API endpoints covering all SentinelAI platform modules."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import APIRouter, File, HTTPException, Query, UploadFile
from fastapi.responses import JSONResponse, PlainTextResponse, Response

from app import config
from app.database import get_conn
from app.models import (
    AnalyzeRequest,
    BatchSubmitRequest,
    DroneCreate,
    DroneStreamConnect,
    LLMPluginCreate,
    LLMPluginUpdate,
    MaintenanceRecordInput,
    MaintenanceTaskUpdate,
    SensorReadingInput,
    SingleEntrySubmission,
    ThreatReportInput,
    ThreatUpdate,
)
from app.services.analytics import (
    CSV_TEMPLATES,
    DATA_TYPE_SCHEMAS,
    build_maintenance_csv,
    compute_network_health,
    compute_quality_score,
    detect_numeric_anomalies,
    generate_analysis_report,
    parse_csv_bytes,
)
from app.services.drone_service import (
    evaluate_telemetry_alerts,
    inspect_drone_upload,
    simulate_telemetry_tick,
)
from app.services.llm_service import (
    ALL_CAPABILITIES,
    AVAILABLE_PROVIDERS,
    mask_api_key,
    test_plugin_connection,
)

router = APIRouter(prefix="/api", tags=["SentinelAI API"])


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _now_hhmm() -> str:
    return datetime.now(timezone.utc).strftime("%H:%M")


def _serialize_plugin(row: Any) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "provider": row["provider"],
        "model": row["model"],
        "api_key_masked": mask_api_key(row["api_key"]),
        "has_api_key": bool((row["api_key"] or "").strip()),
        "endpoint": row["endpoint"],
        "status": row["status"],
        "enabled": bool(row["enabled"]),
        "description": row["description"],
        "capabilities": json.loads(row["capabilities_json"] or "[]"),
        "last_used": row["last_used"] or "Never",
        "processing_count": row["processing_count"],
        "temperature": row["temperature"],
        "max_tokens": row["max_tokens"],
    }


def _build_intelligence_payload() -> dict[str, Any]:
    with get_conn() as conn:
        perf = [
            dict(r)
            for r in conn.execute(
                "SELECT month_label AS month, uptime, incidents, cost_millions AS cost "
                "FROM strategic_performance ORDER BY sort_order"
            ).fetchall()
        ]
        neutralized = conn.execute(
            "SELECT COALESCE(SUM(resolved), 0) FROM weekly_threat_stats"
        ).fetchone()[0]

    compliance = [
        {"area": "Environmental", "score": 96, "status": "compliant"},
        {"area": "Safety (OSHA)", "score": 98, "status": "compliant"},
        {"area": "Data Security", "score": 94, "status": "compliant"},
        {"area": "Operational", "score": 91, "status": "compliant"},
        {"area": "Reporting", "score": 97, "status": "compliant"},
    ]
    overall_compliance = round(sum(c["score"] for c in compliance) / len(compliance), 1)
    avg_uptime = round(sum(p["uptime"] for p in perf) / len(perf), 2) if perf else 99.82

    return {
        "executive_kpis": [
            {"label": "Total Assets Monitored", "value": "2,450 km", "change": "+120 km", "trend": "up"},
            {"label": "Operational Uptime", "value": f"{avg_uptime:.2f}%", "change": "+0.3%", "trend": "up"},
            {"label": "Cost Avoidance (YTD)", "value": "$12.4M", "change": "+$3.2M", "trend": "up"},
            {"label": "Security Incidents", "value": "7", "change": "-42%", "trend": "down"},
            {"label": "Threats Neutralized", "value": str(max(156, neutralized)), "change": "+23", "trend": "up"},
            {"label": "Predictive Accuracy", "value": "94.2%", "change": "+2.1%", "trend": "up"},
        ],
        "performance_data": perf,
        "cost_breakdown": [
            {"name": "Preventive Maint.", "value": 35, "color": "#10b981"},
            {"name": "Surveillance Ops", "value": 25, "color": "#3b82f6"},
            {"name": "Emergency Response", "value": 15, "color": "#ef4444"},
            {"name": "Sensor Network", "value": 15, "color": "#06b6d4"},
            {"name": "AI/ML Platform", "value": 10, "color": "#8b5cf6"},
        ],
        "sector_performance": [
            {"sector": "Sector 1-4", "integrity": 97, "security": 94, "efficiency": 91},
            {"sector": "Sector 5-8", "integrity": 95, "security": 96, "efficiency": 88},
            {"sector": "Sector 9-12", "integrity": 92, "security": 89, "efficiency": 93},
            {"sector": "Sector 13-16", "integrity": 96, "security": 92, "efficiency": 90},
        ],
        "radar_data": [
            {"metric": "Asset Health", "current": 92, "target": 95},
            {"metric": "Security Score", "current": 88, "target": 95},
            {"metric": "Operational Eff.", "current": 91, "target": 90},
            {"metric": "Response Time", "current": 85, "target": 90},
            {"metric": "Cost Efficiency", "current": 87, "target": 85},
            {"metric": "Compliance", "current": 96, "target": 98},
        ],
        "compliance": compliance,
        "overall_compliance": overall_compliance,
        "summary": {
            "positive_trends": [
                "Uptime improved to 99.82% (+0.3% MoM)",
                "Predictive maintenance prevented 5 failures",
                "Cost avoidance exceeded targets by 18%",
                "Zero environmental incidents this period",
            ],
            "areas_of_focus": [
                "Sector 9-12 security score below target",
                "Response time in remote areas needs improvement",
                "3 sensors require battery replacement",
                "Drone fleet expansion recommended",
            ],
            "strategic_recommendations": [
                "Deploy 4 additional ground sensors in Sector 9",
                "Upgrade ML model to v4.0 for better accuracy",
                "Establish 24/7 drone patrol in high-risk zones",
                "Integrate satellite SAR for all-weather coverage",
            ],
        },
    }


@router.get("/health")
def health_check() -> dict[str, Any]:
    return {"status": "ok", "version": config.APP_VERSION, "timestamp": _now_iso()}


@router.get("/dashboard")
def get_dashboard() -> dict[str, Any]:
    with get_conn() as conn:
        pipeline = [
            dict(r)
            for r in conn.execute(
                "SELECT time_label AS time, pressure, flow, temp FROM pipeline_health ORDER BY time_label"
            ).fetchall()
        ]
        weekly = [
            dict(r)
            for r in conn.execute(
                "SELECT day_label AS day, detected, resolved, escalated FROM weekly_threat_stats ORDER BY sort_order"
            ).fetchall()
        ]
        alerts = [
            dict(r)
            for r in conn.execute(
                "SELECT id, type, severity, message, time_label AS time, location FROM alerts ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
        sensors = [
            dict(r)
            for r in conn.execute(
                "SELECT sensor_type AS type, total_count, online_count FROM sensor_network ORDER BY id"
            ).fetchall()
        ]
        active_threats = conn.execute(
            "SELECT COUNT(*) FROM threats WHERE status != 'interdicted'"
        ).fetchone()[0]

    network_health = compute_network_health(sensors)
    return {
        "kpis": {
            "integrity_score": "98.7%",
            "active_threats": active_threats,
            "avg_lead_time": "14 days",
            "total_monitored": "2,450 km",
            "network_health": network_health,
        },
        "pipeline_health": pipeline,
        "weekly_threats": weekly,
        "recent_alerts": alerts,
        "sensor_status": [
            {
                "type": s["type"],
                "online": s["online_count"],
                "count": s["total_count"],
                "health_percent": round((s["online_count"] / s["total_count"]) * 100, 1)
                if s["total_count"]
                else 0.0,
            }
            for s in sensors
        ],
    }


@router.get("/predictive")
def get_predictive() -> dict[str, Any]:
    with get_conn() as conn:
        predictions = [
            dict(r)
            for r in conn.execute(
                "SELECT id, component, risk, probability, timeframe, failure_mode AS type, status "
                "FROM failure_predictions ORDER BY probability DESC"
            ).fetchall()
        ]
        readings = [
            dict(r)
            for r in conn.execute(
                "SELECT time_label AS time, vibration, corrosion, pressure, temp "
                "FROM sensor_degradation ORDER BY time_label"
            ).fetchall()
        ]
        schedule = [
            dict(r)
            for r in conn.execute(
                "SELECT id, task, priority, due, assigned, completed FROM maintenance_schedule ORDER BY id"
            ).fetchall()
        ]

    critical_count = sum(1 for p in predictions if p["status"] == "critical")
    warning_count = sum(1 for p in predictions if p["status"] == "warning")
    monitoring_count = sum(1 for p in predictions if p["status"] == "monitoring")

    return {
        "kpis": {
            "failures_prevented": 23,
            "avg_lead_time": "14 days",
            "cost_savings": "$4.2M",
            "active_predictions": len(predictions),
            "critical_count": critical_count,
            "warning_count": warning_count,
            "monitoring_count": monitoring_count,
        },
        "failure_predictions": predictions,
        "sensor_readings": readings,
        "ml_model_performance": [
            {"name": "Accuracy", "value": 94.2, "color": "#10b981"},
            {"name": "Precision", "value": 91.8, "color": "#3b82f6"},
            {"name": "Recall", "value": 89.5, "color": "#8b5cf6"},
            {"name": "F1 Score", "value": 90.6, "color": "#06b6d4"},
        ],
        "model_meta": {
            "version": "ML Model v3.2",
            "training_points": "2.4M",
            "last_retrained": "2 hrs ago",
            "false_positive_rate": "3.2%",
        },
        "maintenance_schedule": schedule,
    }


@router.patch("/predictive/maintenance/{task_id}")
def toggle_maintenance_task(task_id: int, body: MaintenanceTaskUpdate) -> dict[str, Any]:
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE maintenance_schedule SET completed = ? WHERE id = ?",
            (1 if body.completed else 0, task_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Maintenance task not found")
        row = conn.execute(
            "SELECT id, task, priority, due, assigned, completed FROM maintenance_schedule WHERE id = ?",
            (task_id,),
        ).fetchone()
    return dict(row)


@router.get("/predictive/maintenance/export")
def export_maintenance_schedule() -> Response:
    with get_conn() as conn:
        rows = [
            dict(r)
            for r in conn.execute(
                "SELECT id, task, priority, due, assigned, completed FROM maintenance_schedule ORDER BY id"
            ).fetchall()
        ]
    csv_text = build_maintenance_csv(rows)
    return PlainTextResponse(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="maintenance_schedule.csv"'},
    )


@router.get("/surveillance")
def get_surveillance() -> dict[str, Any]:
    with get_conn() as conn:
        threats = [
            dict(r)
            for r in conn.execute(
                "SELECT id, type, location, severity, confidence, detected_label AS detected, "
                "status, source, km_marker FROM threats ORDER BY id"
            ).fetchall()
        ]
        feeds = [
            dict(r)
            for r in conn.execute(
                "SELECT id, name, feed_type AS type, status, coverage, battery, has_threat AS threat "
                "FROM surveillance_feeds ORDER BY id"
            ).fetchall()
        ]
        timeline = [
            dict(r)
            for r in conn.execute(
                "SELECT time_label AS time, threat_count AS threats FROM threat_timeline ORDER BY time_label"
            ).fetchall()
        ]
        logs = [
            dict(r)
            for r in conn.execute(
                "SELECT id, time_label AS time, action, status FROM response_log ORDER BY id DESC LIMIT 12"
            ).fetchall()
        ]

    high_priority = sum(
        1 for t in threats if t["severity"] in {"high", "critical"} and t["status"] != "interdicted"
    )
    return {
        "kpis": {
            "active_threats": sum(1 for t in threats if t["status"] != "interdicted"),
            "total_threats": len(threats),
            "high_priority": high_priority,
            "response_teams": 6,
            "avg_response_time": "4.2 min",
            "detection_rate": "99.1%",
            "false_positives": "0.8%",
        },
        "active_threats": threats,
        "surveillance_feeds": feeds,
        "threat_timeline": timeline,
        "response_log": logs,
    }


@router.patch("/surveillance/threats/{threat_id}")
def update_threat_status(threat_id: str, body: ThreatUpdate) -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute("SELECT id, type FROM threats WHERE id = ?", (threat_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Threat not found")
        conn.execute("UPDATE threats SET status = ? WHERE id = ?", (body.status, threat_id))
        conn.execute(
            "INSERT INTO response_log (time_label, action, status, created_at) VALUES (?, ?, ?, ?)",
            (_now_hhmm(), f"Threat {threat_id} ({row['type']}) updated to {body.status.upper()}", "completed", _now_iso()),
        )
        updated = conn.execute(
            "SELECT id, type, location, severity, confidence, detected_label AS detected, "
            "status, source, km_marker FROM threats WHERE id = ?",
            (threat_id,),
        ).fetchone()
    return dict(updated)


@router.get("/intelligence")
def get_intelligence() -> dict[str, Any]:
    return _build_intelligence_payload()


@router.get("/intelligence/export")
def export_intelligence_report() -> JSONResponse:
    payload = _build_intelligence_payload()
    payload["exported_at"] = _now_iso()
    return JSONResponse(
        content=payload,
        headers={"Content-Disposition": 'attachment; filename="sentinel_strategic_report.json"'},
    )


@router.get("/ingestion/schema/{data_type}")
def get_ingestion_schema(data_type: str) -> dict[str, Any]:
    if data_type not in DATA_TYPE_SCHEMAS:
        raise HTTPException(status_code=404, detail="Unknown data type")
    return {"data_type": data_type, "fields": DATA_TYPE_SCHEMAS[data_type]}


@router.get("/ingestion/template/{data_type}")
def download_template(data_type: str) -> Response:
    if data_type not in CSV_TEMPLATES:
        raise HTTPException(status_code=404, detail="Template not found")
    filename, content = CSV_TEMPLATES[data_type]
    return PlainTextResponse(
        content=content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/ingestion/parse-csv")
async def parse_csv_upload(file: UploadFile = File(...)) -> dict[str, Any]:
    filename = file.filename or "upload.csv"
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    raw = await file.read()
    if len(raw) > config.MAX_CSV_SIZE_BYTES:
        limit_mb = config.MAX_CSV_SIZE_BYTES // (1024 * 1024)
        raise HTTPException(status_code=400, detail=f"File size exceeds {limit_mb}MB limit")

    try:
        headers, rows = parse_csv_bytes(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    anomalies = detect_numeric_anomalies(rows)
    quality_score = compute_quality_score(rows)
    return {
        "filename": filename,
        "size_kb": round(len(raw) / 1024, 1),
        "headers": headers,
        "rows": rows,
        "total_rows": len(rows),
        "quality_score": quality_score,
        "anomaly_count": len(anomalies),
        "anomalies": anomalies[:20],
    }


@router.post("/ingestion/submit-batch")
def submit_batch(body: BatchSubmitRequest) -> dict[str, Any]:
    now = _now_iso()
    with get_conn() as conn:
        conn.executemany(
            "INSERT INTO ingested_records (data_type, source_file, payload_json, created_at) VALUES (?, ?, ?, ?)",
            [(body.data_type, body.filename, json.dumps(row), now) for row in body.rows],
        )
    return {"inserted": len(body.rows), "data_type": body.data_type, "source_file": body.filename}


@router.post("/ingestion/submit-entry")
def submit_single_entry(body: SingleEntrySubmission) -> dict[str, Any]:
    if body.data_type == "sensor":
        validated = SensorReadingInput(**body.payload).model_dump()
    elif body.data_type == "threat":
        validated = ThreatReportInput(**body.payload).model_dump()
    else:
        validated = MaintenanceRecordInput(**body.payload).model_dump()

    now = _now_iso()
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO ingested_records (data_type, source_file, payload_json, created_at) VALUES (?, ?, ?, ?)",
            (body.data_type, "manual_entry", json.dumps(validated), now),
        )
        record_id = cur.lastrowid

        if body.data_type == "threat":
            conn.execute(
                """INSERT OR REPLACE INTO threats
                   (id, type, location, severity, confidence, detected_label, status, source, km_marker, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    validated["threat_id"],
                    validated["type"],
                    f"KM {validated['location_km']} - {validated['sector']}",
                    validated["severity"].lower(),
                    int(validated["confidence"]),
                    "just now",
                    "monitoring",
                    validated["source"],
                    float(validated["location_km"]),
                    now,
                ),
            )
        elif body.data_type == "maintenance":
            conn.execute(
                "INSERT OR IGNORE INTO maintenance_schedule (task, priority, due, assigned, completed) VALUES (?, ?, ?, ?, 0)",
                (
                    f"{validated['component']} ({validated['type']})",
                    validated["priority"].lower(),
                    "Scheduled",
                    validated["team"],
                ),
            )

    return {"id": record_id, "data_type": body.data_type, "payload": validated}


@router.post("/ingestion/analyze")
def analyze_with_llm(body: AnalyzeRequest) -> dict[str, Any]:
    with get_conn() as conn:
        if body.plugin_id:
            plugin = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (body.plugin_id,)).fetchone()
        else:
            plugin = conn.execute(
                "SELECT * FROM llm_plugins WHERE enabled = 1 ORDER BY processing_count DESC LIMIT 1"
            ).fetchone()

        plugin_name = plugin["name"] if plugin else "SentinelAI Python Analyzer"
        quality_score, report_md = generate_analysis_report(body.data_type, body.rows, plugin_name)
        now = _now_iso()

        if plugin:
            conn.execute(
                "UPDATE llm_plugins SET processing_count = processing_count + 1, last_used = 'just now' WHERE id = ?",
                (plugin["id"],),
            )

        cur = conn.execute(
            """INSERT INTO analysis_reports
               (data_type, plugin_name, record_count, quality_score, report_markdown, created_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (body.data_type, plugin_name, len(body.rows), quality_score, report_md, now),
        )
        report_id = cur.lastrowid

    return {
        "id": report_id,
        "plugin_name": plugin_name,
        "record_count": len(body.rows),
        "quality_score": quality_score,
        "report_markdown": report_md,
        "created_at": now,
    }


@router.get("/ingestion/records")
def list_ingested_records(limit: int = Query(25, ge=1, le=200)) -> dict[str, Any]:
    with get_conn() as conn:
        records = [
            {
                "id": r["id"],
                "data_type": r["data_type"],
                "source_file": r["source_file"],
                "payload": json.loads(r["payload_json"]),
                "created_at": r["created_at"],
            }
            for r in conn.execute(
                "SELECT id, data_type, source_file, payload_json, created_at "
                "FROM ingested_records ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        ]
        reports = [
            dict(r)
            for r in conn.execute(
                "SELECT id, data_type, plugin_name, record_count, quality_score, report_markdown, created_at "
                "FROM analysis_reports ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
    return {"records": records, "reports": reports}


@router.get("/llm-plugins")
def list_llm_plugins() -> dict[str, Any]:
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM llm_plugins ORDER BY rowid").fetchall()
    plugins = [_serialize_plugin(r) for r in rows]
    return {
        "plugins": plugins,
        "stats": {
            "active": sum(1 for p in plugins if p["enabled"]),
            "total_processed": sum(p["processing_count"] for p in plugins),
            "connected": sum(1 for p in plugins if p["status"] == "connected"),
            "providers": len({p["provider"] for p in plugins}),
        },
        "available_providers": AVAILABLE_PROVIDERS,
        "all_capabilities": ALL_CAPABILITIES,
    }


@router.post("/llm-plugins", status_code=201)
def create_llm_plugin(body: LLMPluginCreate) -> dict[str, Any]:
    plugin_id = f"plugin-{uuid.uuid4().hex[:8]}"
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO llm_plugins
               (id, name, provider, model, api_key, endpoint, status, enabled, description,
                capabilities_json, last_used, processing_count, temperature, max_tokens)
               VALUES (?, ?, ?, ?, ?, ?, 'disconnected', 0, ?, ?, NULL, 0, ?, ?)""",
            (
                plugin_id,
                body.name,
                body.provider,
                body.model,
                body.api_key or "",
                body.endpoint,
                body.description,
                json.dumps(body.capabilities),
                body.temperature,
                body.max_tokens,
            ),
        )
        row = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
    return _serialize_plugin(row)


@router.patch("/llm-plugins/{plugin_id}")
def update_llm_plugin(plugin_id: str, body: LLMPluginUpdate) -> dict[str, Any]:
    with get_conn() as conn:
        existing = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Plugin not found")

        updates: list[str] = []
        params: list[Any] = []
        if body.endpoint is not None:
            updates.append("endpoint = ?")
            params.append(body.endpoint)
        if body.api_key is not None and body.api_key != "":
            updates.append("api_key = ?")
            params.append(body.api_key)
        if body.temperature is not None:
            updates.append("temperature = ?")
            params.append(body.temperature)
        if body.max_tokens is not None:
            updates.append("max_tokens = ?")
            params.append(body.max_tokens)
        if body.description is not None:
            updates.append("description = ?")
            params.append(body.description)
        if body.enabled is not None:
            updates.append("enabled = ?")
            params.append(1 if body.enabled else 0)
        if body.capabilities is not None:
            updates.append("capabilities_json = ?")
            params.append(json.dumps(body.capabilities))

        if updates:
            params.append(plugin_id)
            conn.execute(f"UPDATE llm_plugins SET {', '.join(updates)} WHERE id = ?", params)

        row = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
    return _serialize_plugin(row)


@router.post("/llm-plugins/{plugin_id}/toggle")
def toggle_llm_plugin(plugin_id: str) -> dict[str, Any]:
    with get_conn() as conn:
        existing = conn.execute("SELECT enabled FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Plugin not found")
        new_val = 0 if existing["enabled"] else 1
        conn.execute("UPDATE llm_plugins SET enabled = ? WHERE id = ?", (new_val, plugin_id))
        row = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
    return _serialize_plugin(row)


@router.delete("/llm-plugins/{plugin_id}")
def delete_llm_plugin(plugin_id: str) -> dict[str, str]:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM llm_plugins WHERE id = ?", (plugin_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Plugin not found")
    return {"deleted": plugin_id}


@router.post("/llm-plugins/{plugin_id}/test")
def test_llm_plugin(plugin_id: str) -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM llm_plugins WHERE id = ?", (plugin_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Plugin not found")
        ok, message = test_plugin_connection(row["endpoint"], row["api_key"])
        new_status = "connected" if ok else "error"
        conn.execute("UPDATE llm_plugins SET status = ? WHERE id = ?", (new_status, plugin_id))
    return {"id": plugin_id, "success": ok, "status": new_status, "message": message}


@router.get("/drones")
def list_drones() -> dict[str, Any]:
    with get_conn() as conn:
        drones = [
            {
                "id": r["id"],
                "name": r["name"],
                "model": r["model"],
                "status": r["status"],
                "battery": r["battery"],
                "signal": r["signal"],
                "location": {"lat": r["lat"], "lng": r["lng"]},
                "mission": r["mission"],
                "stream_url": r["stream_url"],
                "last_seen": r["last_seen"],
            }
            for r in conn.execute("SELECT * FROM drones ORDER BY id").fetchall()
        ]
        streams = [
            {
                "id": r["id"],
                "drone_id": r["drone_id"],
                "name": r["name"],
                "status": r["status"],
                "video_url": r["video_url"],
                "telemetry": {
                    "latitude": r["latitude"],
                    "longitude": r["longitude"],
                    "altitude": r["altitude"],
                    "battery": r["battery"],
                    "signal": r["signal"],
                    "speed": r["speed"],
                    "heading": r["heading"],
                },
                "last_update": r["last_update"],
            }
            for r in conn.execute("SELECT * FROM drone_streams ORDER BY id").fetchall()
        ]
        images = [
            dict(r)
            for r in conn.execute(
                "SELECT id, filename, content_type, size_bytes, width, height, image_format, row_count, uploaded_at "
                "FROM drone_images ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
    return {
        "stats": {
            "active_drones": sum(1 for d in drones if d["status"] == "active"),
            "live_streams": sum(1 for s in streams if s["status"] == "connected"),
            "images_processed": 1247 + len(images),
            "data_ingested": "4.2 GB",
            "avg_latency": "45ms",
        },
        "drones": drones,
        "streams": streams,
        "images": images,
    }


@router.post("/drones", status_code=201)
def create_drone(body: DroneCreate) -> dict[str, Any]:
    drone_id = f"drone-{uuid.uuid4().hex[:8]}"
    now = _now_iso()
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO drones
               (id, name, model, status, battery, signal, lat, lng, mission, stream_url, telemetry_endpoint, last_seen)
               VALUES (?, ?, ?, 'idle', 100, 0, 0.0, 0.0, ?, ?, ?, ?)""",
            (drone_id, body.name, body.model, body.mission, body.stream_url, body.telemetry_endpoint, now),
        )
        conn.execute(
            """INSERT INTO drone_telemetry_history
               (drone_id, timestamp, altitude, speed, battery, signal, temperature, vibration)
               VALUES (?, ?, 0.0, 0.0, 100.0, 0.0, 26.0, 0.1)""",
            (drone_id, now),
        )
    return {"id": drone_id, "name": body.name, "model": body.model, "status": "idle", "battery": 100, "signal": 0}


@router.post("/drones/streams", status_code=201)
def connect_drone_stream(body: DroneStreamConnect) -> dict[str, Any]:
    stream_id = f"stream-{uuid.uuid4().hex[:8]}"
    now = _now_iso()
    with get_conn() as conn:
        drone = conn.execute("SELECT * FROM drones WHERE id = ?", (body.drone_id,)).fetchone()
        if not drone:
            raise HTTPException(status_code=404, detail="Drone not found")
        conn.execute(
            """INSERT INTO drone_streams
               (id, drone_id, name, status, video_url, latitude, longitude, altitude, battery, signal, speed, heading, last_update)
               VALUES (?, ?, ?, 'connected', ?, ?, ?, 100.0, ?, 88.0, 12.0, 180.0, ?)""",
            (
                stream_id,
                drone["id"],
                f"{drone['name']} Live Feed",
                body.video_url,
                drone["lat"],
                drone["lng"],
                drone["battery"],
                now,
            ),
        )
        conn.execute("UPDATE drones SET status = 'active', stream_url = ?, last_seen = ? WHERE id = ?", (body.video_url, now, drone["id"]))
    return {"id": stream_id, "drone_id": body.drone_id, "status": "connected", "video_url": body.video_url}


@router.post("/drones/streams/{stream_id}/disconnect")
def disconnect_drone_stream(stream_id: str) -> dict[str, str]:
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE drone_streams SET status = 'disconnected', last_update = ? WHERE id = ?",
            (_now_iso(), stream_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Stream not found")
    return {"id": stream_id, "status": "disconnected"}


@router.post("/drones/streams/{stream_id}/reconnect")
def reconnect_drone_stream(stream_id: str) -> dict[str, str]:
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE drone_streams SET status = 'connected', last_update = ? WHERE id = ?",
            (_now_iso(), stream_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Stream not found")
    return {"id": stream_id, "status": "connected"}


@router.get("/drones/{drone_id}/telemetry")
def get_drone_telemetry(drone_id: str) -> dict[str, Any]:
    with get_conn() as conn:
        drone = conn.execute("SELECT id, name, status FROM drones WHERE id = ?", (drone_id,)).fetchone()
        if not drone:
            raise HTTPException(status_code=404, detail="Drone not found")
        rows = [
            dict(r)
            for r in conn.execute(
                "SELECT timestamp, altitude, speed, battery, signal, temperature, vibration "
                "FROM drone_telemetry_history WHERE drone_id = ? ORDER BY id DESC LIMIT 20",
                (drone_id,),
            ).fetchall()
        ]
    rows.reverse()
    current = rows[-1] if rows else None
    return {
        "drone_id": drone["id"],
        "drone_name": drone["name"],
        "current": current,
        "history": rows,
        "alerts": evaluate_telemetry_alerts(current) if current else [],
    }


@router.post("/drones/{drone_id}/telemetry/tick")
def tick_drone_telemetry(drone_id: str) -> dict[str, Any]:
    with get_conn() as conn:
        drone = conn.execute("SELECT * FROM drones WHERE id = ?", (drone_id,)).fetchone()
        if not drone:
            raise HTTPException(status_code=404, detail="Drone not found")
        latest = conn.execute(
            "SELECT timestamp, altitude, speed, battery, signal, temperature, vibration "
            "FROM drone_telemetry_history WHERE drone_id = ? ORDER BY id DESC LIMIT 1",
            (drone_id,),
        ).fetchone()
        base = dict(latest) if latest else {
            "altitude": 120.0, "speed": 15.0, "battery": drone["battery"],
            "signal": drone["signal"], "temperature": 42.0, "vibration": 2.4,
        }
        nxt = simulate_telemetry_tick(base)
        conn.execute(
            """INSERT INTO drone_telemetry_history
               (drone_id, timestamp, altitude, speed, battery, signal, temperature, vibration)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                drone_id, nxt["timestamp"], nxt["altitude"], nxt["speed"],
                nxt["battery"], nxt["signal"], nxt["temperature"], nxt["vibration"],
            ),
        )
        conn.execute(
            "UPDATE drones SET battery = ?, signal = ?, last_seen = ? WHERE id = ?",
            (nxt["battery"], nxt["signal"], nxt["timestamp"], drone_id),
        )
        conn.execute(
            "UPDATE drone_streams SET altitude = ?, speed = ?, battery = ?, signal = ?, last_update = ? WHERE drone_id = ?",
            (nxt["altitude"], nxt["speed"], nxt["battery"], nxt["signal"], nxt["timestamp"], drone_id),
        )
        history = [
            dict(r)
            for r in conn.execute(
                "SELECT timestamp, altitude, speed, battery, signal, temperature, vibration "
                "FROM drone_telemetry_history WHERE drone_id = ? ORDER BY id DESC LIMIT 20",
                (drone_id,),
            ).fetchall()
        ]
    history.reverse()
    return {
        "drone_id": drone_id,
        "current": nxt,
        "history": history,
        "alerts": evaluate_telemetry_alerts(nxt),
    }


@router.post("/drones/images/upload")
async def upload_drone_image(file: UploadFile = File(...)) -> dict[str, Any]:
    filename = Path(file.filename or "image.png").name
    ext = Path(filename).suffix.lower()
    if ext not in config.ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: JPG, PNG, TIFF, CSV",
        )

    raw = await file.read()
    if len(raw) > config.MAX_IMAGE_SIZE_BYTES:
        limit_mb = config.MAX_IMAGE_SIZE_BYTES // (1024 * 1024)
        raise HTTPException(status_code=400, detail=f"File size exceeds {limit_mb}MB limit")

    try:
        meta = inspect_drone_upload(filename, raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image/CSV file: {exc}") from exc

    now = _now_iso()
    with get_conn() as conn:
        cur = conn.execute(
            """INSERT INTO drone_images
               (filename, content_type, size_bytes, width, height, image_format, row_count, uploaded_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                filename,
                file.content_type or "application/octet-stream",
                len(raw),
                meta["width"],
                meta["height"],
                meta["image_format"],
                meta["row_count"],
                now,
            ),
        )
        img_id = cur.lastrowid

    return {
        "id": img_id,
        "filename": filename,
        "size_kb": round(len(raw) / 1024, 1),
        **meta,
        "uploaded_at": now,
    }
