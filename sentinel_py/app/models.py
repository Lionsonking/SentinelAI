"""Pydantic v2 request and response models for SentinelAI."""

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


ThreatSeverity = Literal["low", "medium", "high", "critical"]
ThreatStatus = Literal["tracking", "responding", "monitoring", "interdicted"]
PluginStatus = Literal["connected", "disconnected", "error"]
DroneStatus = Literal["active", "idle", "maintenance", "offline"]
StreamStatus = Literal["connected", "disconnected", "connecting", "error"]
IngestionType = Literal["sensor", "threat", "maintenance"]


class ThreatUpdate(BaseModel):
    status: ThreatStatus


class SensorReadingInput(BaseModel):
    sensor_id: str = Field(..., min_length=1, max_length=64)
    timestamp: Optional[str] = None
    pressure: float = Field(..., ge=0)
    temperature: float
    flow_rate: float = Field(..., ge=0)
    vibration: float = Field(..., ge=0)
    sector: str = Field(..., min_length=1, max_length=64)
    status: Literal["Normal", "Warning", "Critical"] = "Normal"


class ThreatReportInput(BaseModel):
    threat_id: str = Field(..., min_length=1, max_length=64)
    timestamp: Optional[str] = None
    type: str = Field(..., min_length=1, max_length=100)
    location_km: float = Field(..., ge=0)
    sector: str = Field(..., min_length=1, max_length=64)
    confidence: float = Field(..., ge=0, le=100)
    source: str = Field(..., min_length=1, max_length=100)
    severity: Literal["Low", "Medium", "High", "Critical"] = "Medium"


class MaintenanceRecordInput(BaseModel):
    task_id: str = Field(..., min_length=1, max_length=64)
    timestamp: Optional[str] = None
    component: str = Field(..., min_length=1, max_length=120)
    type: Literal["Preventive", "Corrective", "Predictive", "Inspection"] = "Preventive"
    priority: Literal["Low", "Medium", "High", "Critical"] = "Medium"
    cost: float = Field(..., ge=0)
    team: str = Field(..., min_length=1, max_length=100)
    notes: Optional[str] = ""


class SingleEntrySubmission(BaseModel):
    data_type: IngestionType
    payload: dict[str, Any]


class BatchSubmitRequest(BaseModel):
    data_type: IngestionType
    filename: str = "upload.csv"
    rows: list[dict[str, Any]] = Field(..., min_length=1)


class AnalyzeRequest(BaseModel):
    data_type: IngestionType = "sensor"
    rows: list[dict[str, Any]] = Field(..., min_length=1)
    plugin_id: Optional[str] = None


class LLMPluginCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    provider: str = Field(..., min_length=1, max_length=80)
    model: str = Field(..., min_length=1, max_length=120)
    api_key: Optional[str] = ""
    endpoint: Optional[str] = None
    description: str = ""
    capabilities: list[str] = Field(default_factory=list)
    temperature: float = Field(0.3, ge=0.0, le=1.0)
    max_tokens: int = Field(4096, ge=128, le=128000)


class LLMPluginUpdate(BaseModel):
    endpoint: Optional[str] = None
    api_key: Optional[str] = None
    temperature: Optional[float] = Field(None, ge=0.0, le=1.0)
    max_tokens: Optional[int] = Field(None, ge=128, le=128000)
    description: Optional[str] = None
    enabled: Optional[bool] = None
    capabilities: Optional[list[str]] = None


class DroneCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    model: str = Field(..., min_length=1, max_length=100)
    stream_url: Optional[str] = None
    telemetry_endpoint: Optional[str] = None
    mission: str = "Standby"


class DroneStreamConnect(BaseModel):
    drone_id: str = Field(..., min_length=1)
    video_url: str = Field(..., min_length=1, max_length=300)


class MaintenanceTaskUpdate(BaseModel):
    completed: bool
