#!/usr/bin/env python3
"""Publish factual GitHub Actions schedule health, independent of data integrity.

Success means a completed scheduled run actually succeeded. A manual retry,
successful website deployment or freshly generated dataset cannot conceal a
failed scheduled run. An API error is UNKNOWN, never a fabricated success.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/public/scheduled_workflow_health.json"
REPO = "ivanderodrigo/estrategia"
SCHEDULES = {
    "research-daily.yml": ("Investigación diaria", 80),
    "research-weekly.yml": ("Investigación profunda", 120),
    "research-monthly.yml": ("Investigación mensual", 960),
    "historical-source-diligence.yml": ("Contraste de fuentes históricas", 72),
    "source-verification.yml": ("Verificación de fuentes", 72),
    "audit-live-integrity.yml": ("Integridad de publicación", 24),
    "news-publication-date-backfill.yml": ("Fechas de noticias", 240),
    "ted-cpv-revalidate.yml": ("CPV de TED", 240),
}
# The monitor evaluates *calendar occurrences*, not just the age of an old
# success. GitHub sometimes delays cron starts substantially; allow 14 hours
# before classifying a due occurrence as missed.
CRONS = {
    "research-daily.yml": "17 5 * * 1-5",
    "research-weekly.yml": "29 22 * * 0,1,3,5",
    "research-monthly.yml": "41 3 1 * *",
    "historical-source-diligence.yml": "37 3 * * *",
    "source-verification.yml": "11 20 * * *",
    "audit-live-integrity.yml": "7 */6 * * *",
    "news-publication-date-backfill.yml": "11 2 * * 0",
    "ted-cpv-revalidate.yml": "13 2 * * 2",
}
CRON_GRACE_HOURS = 14


def _cron_values(spec: str, minimum: int, maximum: int) -> set[int]:
    values: set[int] = set()
    for token in spec.split(","):
        unit, _, step_str = token.partition("/")
        step = int(step_str) if step_str else 1
        if step <= 0:
            raise ValueError("Invalid cron step")
        if unit == "*":
            first, last = minimum, maximum
        elif "-" in unit:
            first, last = map(int, unit.split("-", 1))
        else:
            first = last = int(unit)
        if first < minimum or last > maximum or first > last:
            raise ValueError("Cron value out of range")
        values.update(range(first, last + 1, step))
    return values


def latest_due(cron: str, now: datetime, *, grace_hours: int = CRON_GRACE_HOURS) -> datetime | None:
    """Last UTC cron slot old enough to judge, including monthly boundaries."""
    parts = cron.split()
    if len(parts) != 5:
        raise ValueError("Expected five-field UTC cron")
    bounds = ((0, 59), (0, 23), (1, 31), (1, 12), (0, 6))
    minute, hour, day, month, weekday = (
        _cron_values(spec, *limits) for spec, limits in zip(parts, bounds)
    )
    cursor = (now.astimezone(timezone.utc) - timedelta(hours=grace_hours)).replace(second=0, microsecond=0)
    # 45 days always spans at least one first-of-month occurrence.
    for _ in range(45 * 24 * 60):
        weekday_utc = (cursor.weekday() + 1) % 7  # Python Monday=0; cron Sunday=0.
        day_match = cursor.day in day
        weekday_match = weekday_utc in weekday
        day_or_weekday = (day_match or weekday_match) if (
            parts[2] != "*" and parts[4] != "*"
        ) else (day_match and weekday_match)
        if (cursor.minute in minute and cursor.hour in hour and cursor.month in month
                and day_or_weekday):
            return cursor
        cursor -= timedelta(minutes=1)
    return None


def classify(runs, now, maximum_age_hours, observer_run_id=None, *, cron=None,
             grace_hours=CRON_GRACE_HOURS):
    scheduled = next((r for r in runs if r.get("event") == "schedule"
                      and str(r.get("id")) != observer_run_id), None)
    latest = runs[0] if runs else None
    due = latest_due(cron, now, grace_hours=grace_hours) if cron else None
    result = {
        "status": "UNKNOWN",
        "reason": "Sin ejecuciones programadas observables",
        "scheduled_run": None,
        "latest_run": run_summary(latest),
        "expected_latest_due_at": due.isoformat() if due else None,
    }
    if not scheduled:
        if due:
            result.update(status="MISSED", reason="No consta la ejecución programada esperada")
        return result
    result["scheduled_run"] = run_summary(scheduled)
    if scheduled.get("status") != "completed":
        result.update(status="RUNNING", reason="La última ejecución programada no ha terminado")
        return result
    if scheduled.get("conclusion") != "success":
        result.update(status="FAIL", reason="Falló la última ejecución programada")
        return result
    try:
        timestamp = datetime.fromisoformat(scheduled["created_at"].replace("Z", "+00:00"))
        age_hours = (now - timestamp).total_seconds() / 3600
    except (ValueError, TypeError, KeyError):
        result.update(status="UNKNOWN", reason="Fecha de ejecución no verificable")
        return result
    if age_hours < -1:
        result.update(status="UNKNOWN", reason="Fecha de ejecución futura")
    elif due and timestamp < due:
        result.update(status="MISSED", reason="No consta la ejecución del último horario programado")
    elif age_hours > maximum_age_hours:
        result.update(status="STALE", reason="Último éxito programado demasiado antiguo")
    else:
        result.update(status="PASS", reason="Última ejecución programada satisfactoria")
    return result


def run_summary(run):
    if not run:
        return None
    return {
        "run_id": run.get("id"),
        "event": run.get("event"),
        "status": run.get("status"),
        "conclusion": run.get("conclusion"),
        "created_at": run.get("created_at"),
        "url": run.get("html_url"),
    }


def fetch_runs(workflow, token):
    url = f"https://api.github.com/repos/{REPO}/actions/workflows/{workflow}/runs"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "westcon-scheduled-health-audit"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    def query(params):
        request = Request(f"{url}?{params}", headers=headers)
        with urlopen(request, timeout=25) as response:
            return json.load(response)["workflow_runs"]

    # Workflow maintenance can generate hundreds of pushes between two crons.
    latest = query("branch=main&per_page=1")
    scheduled = query("branch=main&event=schedule&per_page=2")
    return latest + scheduled


def evaluate(fetcher=fetch_runs, now=None, token=None):
    now = now or datetime.now(timezone.utc)
    token = token if token is not None else os.getenv("GH_TOKEN", "")

    def examine(item):
        workflow, (label, max_age) = item
        try:
            observer = os.getenv("GITHUB_RUN_ID") if workflow == "audit-live-integrity.yml" else None
            result = classify(fetcher(workflow, token), now, max_age, observer,
                              cron=CRONS.get(workflow))
        except (HTTPError, URLError, TimeoutError, OSError, ValueError, KeyError) as exc:
            result = {
                "status": "UNKNOWN",
                "reason": f"No se pudo consultar GitHub Actions ({type(exc).__name__})",
                "scheduled_run": None,
                "latest_run": None,
            }
        return workflow, {"name": label, "max_age_hours": max_age, **result}

    with ThreadPoolExecutor(max_workers=4) as pool:
        entries = dict(pool.map(examine, SCHEDULES.items()))
    statuses = [v["status"] for v in entries.values()]
    overall = "FAIL" if any(s in ("FAIL", "MISSED") for s in statuses) else (
        "UNKNOWN" if any(s in ("UNKNOWN", "STALE", "RUNNING") for s in statuses)
        else "PASS"
    )
    return {
        "generated_at": now.isoformat(),
        "status": overall,
        "scope": "Última ejecución por tarea y vencimiento UTC del cron, con margen de 14 horas para retrasos de GitHub Actions.",
        "workflows": entries,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=OUT)
    args = parser.parse_args()
    result = evaluate()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": result["status"], "workflows": {
        name: entry["status"] for name, entry in result["workflows"].items()
    }}, ensure_ascii=False))


if __name__ == "__main__":
    main()
