"""Data parsing, quality scoring, 2-sigma anomaly detection, and report generation."""

from __future__ import annotations

import csv
import io
import math
import statistics
from typing import Any

CSV_TEMPLATES: dict[str, tuple[str, str]] = {
    "sensor": (
        "sensor_template.csv",
        "sensor_id,timestamp,pressure,temperature,flow_rate,vibration,sector,status\n"
        "GS-001,2027-01-01T10:30:00,1420,65,850,2.4,Sector 7,Normal\n",
    ),
    "threat": (
        "threat_template.csv",
        "threat_id,timestamp,type,location_km,sector,confidence,source,severity\n"
        "TH-001,2027-01-01T14:27:00,Unauthorized Vehicle,247.3,Sector 7,94,Ground Sensor,High\n",
    ),
    "maintenance": (
        "maintenance_template.csv",
        "task_id,timestamp,component,type,priority,cost,team,notes\n"
        "MT-001,2027-01-01T08:00:00,Valve Station 12,Preventive,High,5000,Team Alpha,Replace pressure valve\n",
    ),
}

DATA_TYPE_SCHEMAS: dict[str, list[dict[str, Any]]] = {
    "sensor": [
        {"key": "sensor_id", "label": "Sensor ID", "type": "text", "placeholder": "GS-001", "required": True},
        {"key": "timestamp", "label": "Timestamp", "type": "datetime-local", "placeholder": "", "required": False},
        {"key": "pressure", "label": "Pressure (PSI)", "type": "number", "placeholder": "1420", "required": True},
        {"key": "temperature", "label": "Temperature (°F)", "type": "number", "placeholder": "65", "required": True},
        {"key": "flow_rate", "label": "Flow Rate (bbl/hr)", "type": "number", "placeholder": "850", "required": True},
        {"key": "vibration", "label": "Vibration (mm/s)", "type": "number", "placeholder": "2.4", "required": True},
        {"key": "sector", "label": "Sector", "type": "text", "placeholder": "Sector 7", "required": True},
        {"key": "status", "label": "Status", "type": "select", "options": ["Normal", "Warning", "Critical"], "required": True},
    ],
    "threat": [
        {"key": "threat_id", "label": "Threat ID", "type": "text", "placeholder": "TH-001", "required": True},
        {"key": "timestamp", "label": "Detection Time", "type": "datetime-local", "placeholder": "", "required": False},
        {"key": "type", "label": "Threat Type", "type": "select", "options": ["Unauthorized Vehicle", "Perimeter Breach", "Drone Incursion", "Suspicious Activity"], "required": True},
        {"key": "location_km", "label": "Location (KM)", "type": "number", "placeholder": "247.3", "required": True},
        {"key": "sector", "label": "Sector", "type": "text", "placeholder": "Sector 7", "required": True},
        {"key": "confidence", "label": "Confidence (%)", "type": "number", "placeholder": "94", "required": True},
        {"key": "source", "label": "Detection Source", "type": "select", "options": ["Ground Sensor", "Aerial Drone", "Satellite", "Radar"], "required": True},
        {"key": "severity", "label": "Severity", "type": "select", "options": ["Low", "Medium", "High", "Critical"], "required": True},
    ],
    "maintenance": [
        {"key": "task_id", "label": "Task ID", "type": "text", "placeholder": "MT-001", "required": True},
        {"key": "timestamp", "label": "Date", "type": "datetime-local", "placeholder": "", "required": False},
        {"key": "component", "label": "Component", "type": "text", "placeholder": "Valve Station 12", "required": True},
        {"key": "type", "label": "Maintenance Type", "type": "select", "options": ["Preventive", "Corrective", "Predictive", "Inspection"], "required": True},
        {"key": "priority", "label": "Priority", "type": "select", "options": ["Low", "Medium", "High", "Critical"], "required": True},
        {"key": "cost", "label": "Estimated Cost ($)", "type": "number", "placeholder": "5000", "required": True},
        {"key": "team", "label": "Assigned Team", "type": "text", "placeholder": "Team Alpha", "required": True},
        {"key": "notes", "label": "Notes", "type": "text", "placeholder": "Replace pressure valve...", "required": False},
    ],
}


def parse_csv_bytes(raw: bytes) -> tuple[list[str], list[dict[str, str]]]:
    """Parse UTF-8/latin-1 CSV bytes into headers and row dictionaries."""
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("latin-1")

    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise ValueError("CSV file is missing a header row.")

    headers = [h.strip() for h in reader.fieldnames if h is not None and h.strip()]
    if not headers:
        raise ValueError("CSV file contains no valid column headers.")

    rows: list[dict[str, str]] = []
    for raw_row in reader:
        cleaned = {h: (raw_row.get(h, "") or "").strip() for h in headers}
        if any(cleaned.values()):
            rows.append(cleaned)

    if not rows:
        raise ValueError("CSV file is empty or contains no valid data rows.")

    return headers, rows


def _to_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    try:
        num = float(str(value).replace(",", ""))
        return num if math.isfinite(num) else None
    except (ValueError, TypeError):
        return None


def compute_quality_score(rows: list[dict[str, Any]]) -> float:
    """Compute percentage of non-empty cells across all rows."""
    if not rows:
        return 0.0
    total_cells = 0
    populated_cells = 0
    for row in rows:
        for val in row.values():
            total_cells += 1
            if val is not None and str(val).strip() != "":
                populated_cells += 1
    return round((populated_cells / total_cells) * 100.0, 1) if total_cells else 0.0


def detect_numeric_anomalies(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Run real 2-sigma anomaly detection across numeric columns."""
    if len(rows) < 3:
        return []

    keys = list(rows[0].keys())
    anomalies: list[dict[str, Any]] = []

    for key in keys:
        pairs: list[tuple[int, float]] = []
        for idx, row in enumerate(rows, start=1):
            num = _to_float(row.get(key))
            if num is not None:
                pairs.append((idx, num))

        if len(pairs) < 3:
            continue

        values = [v for _, v in pairs]
        mean = statistics.mean(values)
        stdev = statistics.stdev(values)
        if stdev == 0:
            continue

        for row_idx, val in pairs:
            z_score = abs(val - mean) / stdev
            if z_score > 2.0:
                anomalies.append(
                    {
                        "column": key,
                        "row": row_idx,
                        "value": val,
                        "mean": round(mean, 2),
                        "z_score": round(z_score, 2),
                    }
                )
    return anomalies


def generate_analysis_report(
    data_type: str,
    rows: list[dict[str, Any]],
    plugin_name: str = "SentinelAI Python Analyzer",
) -> tuple[float, str]:
    """Generate a structured Markdown risk report backed by real statistical analysis."""
    quality_score = compute_quality_score(rows)
    anomalies = detect_numeric_anomalies(rows)
    record_count = len(rows)

    if data_type == "threat":
        high_sev = sum(
            1 for r in rows if str(r.get("severity", "")).lower() in {"high", "critical"}
        )
        confidences = [c for r in rows if (c := _to_float(r.get("confidence"))) is not None]
        avg_conf = round(statistics.mean(confidences), 1) if confidences else 0.0
        sectors = sorted({str(r.get("sector", "Unknown")) for r in rows if r.get("sector")})
        sector_text = ", ".join(sectors[:5]) if sectors else "N/A"

        findings = [
            f"- **{high_sev}** high/critical severity threat record(s) identified across **{record_count}** entries.",
            f"- Average detection confidence: **{avg_conf}%**.",
            f"- Sectors impacted: {sector_text}.",
        ]
        if anomalies:
            findings.append(f"- **{len(anomalies)}** statistical outlier(s) detected (>2σ threshold).")
        else:
            findings.append("- No numeric outliers beyond 2σ threshold in uploaded threat dataset.")

        report = (
            f"## Threat Assessment Report\n\n"
            f"**Engine:** {plugin_name}\n"
            f"**Records Analyzed:** {record_count}\n"
            f"**Data Quality Score:** {quality_score}%\n\n"
            f"### Key Findings:\n" + "\n".join(findings) + "\n\n"
            f"### Recommended Action Items:\n"
            f"1. Prioritize response team dispatch for any High/Critical threats in {sector_text}.\n"
            f"2. Cross-reference ground sensor triggers with aerial drone and satellite feeds.\n"
            f"3. Review historical sector logs for recurring intrusion patterns.\n\n"
            f"### Risk Assessment:\n"
            f"- **High Risk:** {high_sev} threat record(s)\n"
            f"- **Other Records:** {max(0, record_count - high_sev)} monitoring/lower-severity entry(ies)"
        )
        return quality_score, report

    if data_type == "maintenance":
        costs = [c for r in rows if (c := _to_float(r.get("cost"))) is not None]
        total_cost = round(sum(costs), 2) if costs else 0.0
        critical_tasks = sum(
            1 for r in rows if str(r.get("priority", "")).lower() in {"high", "critical"}
        )
        report = (
            f"## Maintenance Planning Summary\n\n"
            f"**Engine:** {plugin_name}\n"
            f"**Records Analyzed:** {record_count}\n"
            f"**Data Quality Score:** {quality_score}%\n\n"
            f"### Key Findings:\n"
            f"- **{critical_tasks}** High/Critical priority maintenance task(s) scheduled.\n"
            f"- Total estimated maintenance cost: **${total_cost:,.2f}**.\n"
            f"- **{len(anomalies)}** cost/metric outlier(s) flagged (>2σ).\n\n"
            f"### Recommendations:\n"
            f"1. Execute critical valve and corrosion tasks ahead of predicted lead times.\n"
            f"2. Consolidate crew dispatch within adjacent pipeline sectors to reduce cost.\n"
            f"3. Validate parts availability for components flagged in Predictive Integrity.\n\n"
            f"### Risk Assessment:\n"
            f"- **Immediate Attention:** {critical_tasks} task(s)\n"
            f"- **Standard Queue:** {max(0, record_count - critical_tasks)} task(s)"
        )
        return quality_score, report

    # Default: sensor analytics
    critical_nodes = sum(
        1 for r in rows if str(r.get("status", "")).lower() in {"warning", "critical"}
    )
    anomaly_lines = [
        f"- Row {a['row']} `{a['column']}` = **{a['value']}** (mean {a['mean']}, z={a['z_score']}σ)"
        for a in anomalies[:5]
    ]
    if not anomaly_lines:
        anomaly_lines = ["- All numeric columns are within normal 2σ operating bands."]

    report = (
        f"## Data Analysis Summary\n\n"
        f"**Engine:** {plugin_name}\n"
        f"**Records Analyzed:** {record_count}\n"
        f"**Data Quality Score:** {quality_score}%\n\n"
        f"### Key Findings:\n"
        f"- **{len(anomalies)}** statistical anomaly(ies) exceeding 2σ threshold.\n"
        f"- **{critical_nodes}** reading(s) flagged with Warning or Critical status.\n"
        + "\n".join(anomaly_lines)
        + "\n\n### Recommendations:\n"
        f"1. Inspect components associated with any >2σ vibration or pressure spikes.\n"
        f"2. Recalibrate sensors reporting missing values or intermittent gaps.\n"
        f"3. Increase polling frequency on Warning/Critical sectors.\n\n"
        f"### Risk Assessment:\n"
        f"- **High Risk:** {critical_nodes} flagged reading(s)\n"
        f"- **Statistical Outliers (>2σ):** {len(anomalies)}\n"
        f"- **Normal Operating Records:** {max(0, record_count - critical_nodes)}"
    )
    return quality_score, report


def sanitize_csv_cell(value: Any) -> str:
    """Guard exported CSV cells against spreadsheet formula injection."""
    text = str(value if value is not None else "")
    if text.startswith(("=", "+", "-", "@")):
        return "'" + text
    return text


def build_maintenance_csv(rows: list[dict[str, Any]]) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Task", "Priority", "Due", "Assigned Team", "Completed"])
    for r in rows:
        writer.writerow(
            [
                sanitize_csv_cell(r.get("id")),
                sanitize_csv_cell(r.get("task")),
                sanitize_csv_cell(r.get("priority")),
                sanitize_csv_cell(r.get("due")),
                sanitize_csv_cell(r.get("assigned")),
                "Yes" if r.get("completed") else "No",
            ]
        )
    return output.getvalue()


def compute_network_health(sensor_rows: list[dict[str, Any]]) -> float:
    total = sum(int(r.get("total_count", 0)) for r in sensor_rows)
    online = sum(int(r.get("online_count", 0)) for r in sensor_rows)
    return round((online / total) * 100.0, 1) if total else 0.0
