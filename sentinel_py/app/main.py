"""FastAPI application entrypoint for SentinelAI (Python rebuild)."""

from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app import config
from app.database import init_db
from app.routers import api, pages


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    init_db()
    yield


def create_app() -> FastAPI:
    application = FastAPI(
        title=f"{config.APP_TITLE} API",
        description=config.APP_SUBTITLE,
        version=config.APP_VERSION,
        lifespan=lifespan,
    )
    application.mount("/static", StaticFiles(directory=str(config.STATIC_DIR)), name="static")
    application.include_router(api.router)
    application.include_router(pages.router)
    return application


app = create_app()
