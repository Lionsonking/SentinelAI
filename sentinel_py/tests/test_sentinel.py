"""End-to-end pytest suite covering SentinelAI Python pages, APIs, services, and persistence."""

from __future__ import annotations

import io
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import config
from app.main import create_app
from app.services.analytics import (
    compute_quality_score,
    detect_numeric_anomalies,
    sanitize_csv_cell,
)
from app.services.drone_service import evaluate_telemetry_alerts
from app.services.llm_service import mask_api_key


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    db_file = tmp_path / "test_sentinel.db"
    upload_dir = tmp_path / "uploads"
    monkeypatch.setattr(config, "DATA_DIR", tmp_path)
    monkeypatch.setattr(config, "DB_PATH", db_file)
    monkeypatch.setattr(config, "UPLOAD_DIR", upload_dir)
    app = create_app()
    with TestClient(app) as c:
        yield c


def test_all_html_pages_render(client: TestClient) -> None:
    paths = [
        "/",
        "/predictive",
        "/surveillance",
        "/intelligence",
        "/data-ingestion",
        "/llm-plugins",
        "/drone-ingestion",
    ]
    for path in paths:
        resp = client.get(path)
        assert resp.status_code == 200, f"Failed page {path}: {resp.text[:200]}"
        assert "PIPELINE SENTINEL" in resp.text
        assert 'name="color-scheme" content="dark"' in resp.text
        assert "/drone-ingestion" in resp.text


def test_health_and_dashboard_api(client: TestClient) -> None:
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    d = client.get("/api/dashboard")
    assert d.status_code == 200
    body = d.json()
    assert body["kpis"]["active_threats"] == 3
    assert body["kpis"]["network_health"] == 97.6
    assert len(body["pipeline_health"]) == 7
    assert len(body["weekly_threats"]) == 7


def test_predictive_toggle_and_export(client: TestClient) -> None:
    pred = client.get("/api/predictive").json()
    assert len(pred["failure_predictions"]) == 5
    task_id = pred["maintenance_schedule"][0]["id"]

    upd = client.patch(f"/api/predictive/maintenance/{task_id}", json={"completed": True})
    assert upd.status_code == 200
    assert upd.json()["completed"] == 1

    exp = client.get("/api/predictive/maintenance/export")
    assert exp.status_code == 200
    assert "text/csv" in exp.headers["content-type"]
    assert "Replace pressure valve VS-12" in exp.text


def test_surveillance_threat_update_logs_event(client: TestClient) -> None:
    before = client.get("/api/surveillance").json()
    log_count_before = len(before["response_log"])

    upd = client.patch("/api/surveillance/threats/TH-001", json={"status": "interdicted"})
    assert upd.status_code == 200
    assert upd.json()["status"] == "interdicted"

    after = client.get("/api/surveillance").json()
    assert after["kpis"]["active_threats"] == before["kpis"]["active_threats"] - 1
    assert len(after["response_log"]) >= log_count_before


def test_intelligence_and_export(client: TestClient) -> None:
    res = client.get("/api/intelligence")
    assert res.status_code == 200
    assert res.json()["overall_compliance"] == 95.2

    exp = client.get("/api/intelligence/export")
    assert exp.status_code == 200
    assert "exported_at" in exp.json()


def test_csv_ingestion_and_analysis(client: TestClient) -> None:
    tpl = client.get("/api/ingestion/template/sensor")
    assert tpl.status_code == 200
    assert "sensor_id,timestamp,pressure" in tpl.text

    csv_data = (
        "sensor_id,pressure,temperature,flow_rate,vibration,sector,status\n"
        "GS-1,1420,62,850,2.1,Sector 1,Normal\n"
        "GS-2,1422,63,852,2.2,Sector 1,Normal\n"
        "GS-3,1418,61,849,2.0,Sector 2,Normal\n"
        "GS-4,1421,62,851,2.1,Sector 2,Normal\n"
        "GS-5,1419,62,850,2.2,Sector 3,Normal\n"
        "GS-6,1420,63,851,2.1,Sector 3,Normal\n"
        "GS-7,1990,95,900,8.5,Sector 7,Critical\n"
    ).encode("utf-8")

    parsed = client.post(
        "/api/ingestion/parse-csv",
        files={"file": ("readings.csv", csv_data, "text/csv")},
    )
    assert parsed.status_code == 200
    p = parsed.json()
    assert p["total_rows"] == 7
    assert p["quality_score"] == 100.0
    assert p["anomaly_count"] >= 1

    bad = client.post(
        "/api/ingestion/parse-csv",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad.status_code == 400

    saved = client.post(
        "/api/ingestion/submit-batch",
        json={"data_type": "sensor", "filename": "readings.csv", "rows": p["rows"]},
    )
    assert saved.status_code == 200
    assert saved.json()["inserted"] == 7

    report = client.post(
        "/api/ingestion/analyze",
        json={"data_type": "sensor", "rows": p["rows"]},
    )
    assert report.status_code == 200
    assert "Data Analysis Summary" in report.json()["report_markdown"]


def test_single_entry_threat_syncs_to_surveillance(client: TestClient) -> None:
    res = client.post(
        "/api/ingestion/submit-entry",
        json={
            "data_type": "threat",
            "payload": {
                "threat_id": "TH-999",
                "type": "Unauthorized Vehicle",
                "location_km": 500.5,
                "sector": "Sector 9",
                "confidence": 96,
                "source": "Aerial Drone",
                "severity": "High",
            },
        },
    )
    assert res.status_code == 200
    threats = client.get("/api/surveillance").json()["active_threats"]
    assert any(t["id"] == "TH-999" for t in threats)


def test_llm_plugins_crud_and_secret_masking(client: TestClient) -> None:
    created = client.post(
        "/api/llm-plugins",
        json={
            "name": "Test Analyst",
            "provider": "Custom Endpoint",
            "model": "custom-model",
            "endpoint": "http://169.254.169.254/latest",
            "api_key": "super-secret-value-1234",
            "description": "Integration test plugin",
            "capabilities": ["Anomaly Detection"],
        },
    )
    assert created.status_code == 201
    plugin = created.json()
    assert "super-secret" not in str(plugin)
    assert plugin["api_key_masked"].endswith("1234")
    pid = plugin["id"]

    toggled = client.post(f"/api/llm-plugins/{pid}/toggle")
    assert toggled.status_code == 200
    assert toggled.json()["enabled"] is True

    # Link-local metadata endpoint must be rejected safely
    tested = client.post(f"/api/llm-plugins/{pid}/test")
    assert tested.status_code == 200
    assert tested.json()["success"] is False

    deleted = client.delete(f"/api/llm-plugins/{pid}")
    assert deleted.status_code == 200


def test_drone_fleet_telemetry_and_image_upload(client: TestClient) -> None:
    created = client.post(
        "/api/drones",
        json={"name": "Echo-5", "model": "Skydio X2D", "mission": "Test Recon"},
    )
    assert created.status_code == 201
    drone_id = created.json()["id"]

    stream = client.post(
        "/api/drones/streams",
        json={"drone_id": drone_id, "video_url": "rtmp://echo-5/live"},
    )
    assert stream.status_code == 201
    sid = stream.json()["id"]

    assert client.post(f"/api/drones/streams/{sid}/disconnect").json()["status"] == "disconnected"
    assert client.post(f"/api/drones/streams/{sid}/reconnect").json()["status"] == "connected"

    tick = client.post(f"/api/drones/{drone_id}/telemetry/tick")
    assert tick.status_code == 200
    assert len(tick.json()["history"]) >= 2

    # Generate valid in-memory PNG for Pillow metadata test
    buf = io.BytesIO()
    Image.new("RGB", (64, 48), color=(10, 20, 40)).save(buf, format="PNG")
    up = client.post(
        "/api/drones/images/upload",
        files={"file": ("frame.png", buf.getvalue(), "image/png")},
    )
    assert up.status_code == 200
    assert up.json()["width"] == 64
    assert up.json()["height"] == 48
    assert up.json()["image_format"] == "PNG"


def test_unit_helpers() -> None:
    assert sanitize_csv_cell("=SUM(A1:A2)") == "'=SUM(A1:A2)"
    assert mask_api_key("abcd1234wxyz").endswith("wxyz")
    assert "abcd" not in mask_api_key("abcd1234wxyz")
    assert compute_quality_score([{"a": 1, "b": ""}, {"a": 2, "b": "ok"}]) == 75.0
    anomalies = detect_numeric_anomalies([{"v": 10}, {"v": 10}, {"v": 10}, {"v": 11}, {"v": 10}, {"v": 10}, {"v": 99}])
    assert len(anomalies) == 1
    alerts = evaluate_telemetry_alerts({"battery": 15, "vibration": 4.2})
    assert len(alerts) == 2
