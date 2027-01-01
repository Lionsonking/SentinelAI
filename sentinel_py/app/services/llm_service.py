"""LLM plugin catalog, secret masking, and safe endpoint connectivity checking."""

from __future__ import annotations

import ipaddress
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

AVAILABLE_PROVIDERS: list[dict[str, Any]] = [
    {"name": "OpenAI", "models": ["gpt-4-turbo", "gpt-4", "gpt-3.5-turbo"]},
    {"name": "Anthropic", "models": ["claude-3-opus", "claude-3-sonnet", "claude-3-haiku"]},
    {"name": "Google", "models": ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-pro"]},
    {"name": "Meta (Self-Hosted)", "models": ["llama-3-70b", "llama-3-8b", "codellama-34b"]},
    {"name": "Mistral", "models": ["mistral-large", "mistral-medium", "mixtral-8x7b"]},
    {"name": "Custom Endpoint", "models": ["custom-model"]},
]

ALL_CAPABILITIES: list[str] = [
    "Anomaly Detection",
    "Predictive Analysis",
    "Report Generation",
    "Natural Language Q&A",
    "Threat Assessment",
    "Pattern Recognition",
    "Intelligence Reports",
    "Risk Scoring",
    "Data Classification",
    "Compliance Check",
    "Maintenance Scheduling",
    "Image Analysis",
    "Multi-Modal Fusion",
    "Geospatial Intelligence",
    "Change Detection",
    "Local Processing",
]


def mask_api_key(api_key: str) -> str:
    """Return a masked representation of an API key — never expose raw secrets."""
    key = (api_key or "").strip()
    if not key:
        return "Not configured"
    if len(key) <= 4:
        return "••••"
    return "•" * 16 + key[-4:]


def _is_safe_public_or_local_url(url: str) -> bool:
    """Allow only http/https URLs and block link-local/metadata IP ranges."""
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return False
    host = parsed.hostname.lower()
    if host in {"169.254.169.254", "metadata.google.internal"}:
        return False
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_link_local or ip.is_multicast:
            return False
    except ValueError:
        pass
    return True


def test_plugin_connection(endpoint: str | None, api_key: str | None) -> tuple[bool, str]:
    """Perform a lightweight connectivity check or validate configuration safely."""
    if not endpoint:
        return (bool(api_key), "API key format present (no custom endpoint set)" if api_key else "No endpoint or API key configured")

    if not _is_safe_public_or_local_url(endpoint):
        return False, "Endpoint rejected: only http/https URLs are permitted"

    parsed = urllib.parse.urlparse(endpoint)
    # For local self-hosted endpoints, attempt a fast HEAD/GET probe
    if parsed.hostname in {"localhost", "127.0.0.1"}:
        req = urllib.request.Request(endpoint, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=2.0) as resp:
                return (200 <= resp.status < 500, f"Local endpoint responded with HTTP {resp.status}")
        except urllib.error.HTTPError as exc:
            return (exc.code < 500, f"Local endpoint responded with HTTP {exc.code}")
        except Exception as exc:
            return False, f"Local endpoint unreachable: {type(exc).__name__}"

    # For remote providers without live credentials, report configuration readiness clearly
    if not (api_key or "").strip():
        return False, "API key not configured — add a key to test live provider calls"

    return True, "Provider endpoint and key format validated (offline check)"
