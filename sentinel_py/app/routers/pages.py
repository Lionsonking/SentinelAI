"""HTML page routes rendering the dark Command Center UI via Jinja2."""

from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

from app import config
from app.routers.api import (
    _build_intelligence_payload,
    get_dashboard,
    get_predictive,
    get_surveillance,
    list_drones,
    list_ingested_records,
    list_llm_plugins,
)
from app.services.analytics import DATA_TYPE_SCHEMAS

router = APIRouter(tags=["Pages"])
templates = Jinja2Templates(directory=str(config.TEMPLATES_DIR))

NAV_ITEMS = [
    {"path": "/", "label": "Command Center", "icon": "fa-gauge-high"},
    {"path": "/predictive", "label": "Predictive Integrity", "icon": "fa-shield-halved"},
    {"path": "/surveillance", "label": "Threat Interdiction", "icon": "fa-eye"},
    {"path": "/intelligence", "label": "Strategic Intelligence", "icon": "fa-chart-column"},
    {"path": "/data-ingestion", "label": "Data Ingestion", "icon": "fa-database"},
    {"path": "/llm-plugins", "label": "LLM Plugins", "icon": "fa-microchip"},
    {"path": "/drone-ingestion", "label": "Drone Ingestion", "icon": "fa-plane"},
]


def _ctx(request: Request, active_path: str, page_title: str, **extra: object) -> dict[str, object]:
    return {
        "request": request,
        "app_title": config.APP_TITLE,
        "page_title": page_title,
        "active_path": active_path,
        "nav_items": NAV_ITEMS,
        **extra,
    }


@router.get("/", response_class=HTMLResponse)
def dashboard_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context=_ctx(request, "/", "Command Center", data=get_dashboard()),
    )


@router.get("/predictive", response_class=HTMLResponse)
def predictive_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="predictive.html",
        context=_ctx(request, "/predictive", "Predictive Integrity", data=get_predictive()),
    )


@router.get("/surveillance", response_class=HTMLResponse)
def surveillance_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="surveillance.html",
        context=_ctx(request, "/surveillance", "Threat Interdiction", data=get_surveillance()),
    )


@router.get("/intelligence", response_class=HTMLResponse)
def intelligence_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="intelligence.html",
        context=_ctx(request, "/intelligence", "Strategic Intelligence", data=_build_intelligence_payload()),
    )


@router.get("/data-ingestion", response_class=HTMLResponse)
def data_ingestion_page(request: Request) -> HTMLResponse:
    llm_info = list_llm_plugins()
    recent = list_ingested_records(limit=15)
    return templates.TemplateResponse(
        request=request,
        name="data_ingestion.html",
        context=_ctx(
            request,
            "/data-ingestion",
            "Data Ingestion",
            active_plugins_count=llm_info["stats"]["active"],
            schemas=DATA_TYPE_SCHEMAS,
            recent=recent,
        ),
    )


@router.get("/llm-plugins", response_class=HTMLResponse)
def llm_plugins_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="llm_plugins.html",
        context=_ctx(request, "/llm-plugins", "LLM Plugins", data=list_llm_plugins()),
    )


@router.get("/drone-ingestion", response_class=HTMLResponse)
def drone_ingestion_page(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="drone_ingestion.html",
        context=_ctx(request, "/drone-ingestion", "Drone Ingestion", data=list_drones()),
    )
