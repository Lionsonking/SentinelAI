"""Application configuration sourced from environment variables with safe defaults."""

from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.getenv("SENTINEL_DATA_DIR", str(BASE_DIR / "data")))
DB_PATH = Path(os.getenv("SENTINEL_DB_PATH", str(DATA_DIR / "sentinel.db")))
UPLOAD_DIR = Path(os.getenv("SENTINEL_UPLOAD_DIR", str(DATA_DIR / "uploads")))
TEMPLATES_DIR = APP_DIR / "templates"
STATIC_DIR = APP_DIR / "static"

MAX_CSV_SIZE_BYTES = int(os.getenv("SENTINEL_MAX_CSV_MB", "10")) * 1024 * 1024
MAX_IMAGE_SIZE_BYTES = int(os.getenv("SENTINEL_MAX_IMAGE_MB", "50")) * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".tiff", ".tif", ".csv"}
ALLOWED_CSV_EXTENSIONS = {".csv"}
HOST = os.getenv("SENTINEL_HOST", "0.0.0.0")
PORT = int(os.getenv("SENTINEL_PORT", "8000"))

APP_TITLE = "Pipeline Sentinel"
APP_SUBTITLE = "Surveillance & Analytics Platform"
APP_VERSION = "1.0.0-py"
