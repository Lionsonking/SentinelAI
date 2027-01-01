# SentinelAI (Python / FastAPI Rebuild)

Full Python rebuild of the **Pipeline Sentinel** surveillance & analytics platform, mirroring every page and workflow from the reference React codebase in `src/` with persistent **SQLite** storage, **Pydantic v2** validation, real **2σ statistical anomaly detection**, **Pillow** image metadata inspection, and a dark navy Command Center UI rendered with **Jinja2** and offline SVG charts.

## Features Included
1. **Command Center (`/`)** — Live KPIs, pipeline health area chart, sensor network health breakdown, recent alerts, and weekly threat activity bar chart.
2. **Predictive Integrity (`/predictive`)** — Degradation trend chart, ML model metrics, active failure predictions table, interactive maintenance task completion, and CSV schedule export (with formula-injection sanitization).
3. **Threat Interdiction (`/surveillance`)** — Pipeline surveillance map (KM 0–2450), active feeds, threat status workflow updates persisted to SQLite + logged to the response activity log, and 24h detection timeline.
4. **Strategic Intelligence (`/intelligence`)** — Executive / Tactical view toggle, monthly performance trend, radar chart, cost allocation donut chart, sector performance bars, compliance progress bars, executive summary, and JSON report export.
5. **Data Ingestion (`/data-ingestion`)** — Batch CSV upload with live search/pagination, quality scoring, real 2σ anomaly detection, SQLite batch persistence, risk report analysis, validated manual entry forms (`sensor`, `threat`, `maintenance`), and downloadable CSV templates.
6. **LLM Plugins (`/llm-plugins`)** — Full CRUD plugin management, masked API key display (never returns raw keys via API), native `<dialog>` add/configure modals, connectivity checks (safe URL validation), and data processing pipeline status.
7. **Drone Ingestion (`/drone-ingestion`)** — Now included in the primary sidebar navigation: live HUD video feed viewers (connect/disconnect/reconnect), drone fleet management, simulated real-time telemetry ticks with low-battery/high-vibration alerts, and Pillow-powered image upload inspection.

## Quick Start

```bash
cd sentinel_py
python3 -m pip install -r requirements.txt
python3 run.py
```

- Web UI: `http://localhost:8000/`
- Interactive OpenAPI docs: `http://localhost:8000/docs`

### Configuration (Optional Environment Variables)
| Variable | Default | Description |
| --- | --- | --- |
| `SENTINEL_HOST` | `0.0.0.0` | Bind host |
| `SENTINEL_PORT` | `8000` | Server port |
| `SENTINEL_DB_PATH` | `sentinel_py/data/sentinel.db` | SQLite database file path |
| `SENTINEL_MAX_CSV_MB` | `10` | Max CSV upload size (MB) |
| `SENTINEL_MAX_IMAGE_MB` | `50` | Max drone image upload size (MB) |

## Running Tests

```bash
cd sentinel_py
pytest -v
```
