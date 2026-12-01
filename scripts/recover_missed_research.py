#!/usr/bin/env python3
"""Reconcile omitted GitHub cron events without masking or rerunning failures.

GitHub may delay/drop schedule events. This job is called by the independent
six-hour integrity monitor, and only dispatches research when the latest due
cron slot has neither a scheduled run nor a recovery attempt. A failed cron is
handled by the separate workflow_run failure recovery; it is not retried here.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
import os
from urllib.parse import quote
from urllib.request import Request, urlopen

from scripts.audit_scheduled_workflows import CRONS, CRON_GRACE_HOURS, REPO, latest_due

# Source diligence and TED/CPV have also had missing cron occurrences. They
# share the research-writer lock and support workflow_dispatch. Source
# verification already has its own independent snapshot reconciliation job;
# exclude it here to avoid a two-job dispatch race in the integrity monitor.
RESEARCH_WORKFLOWS = (
    "research-daily.yml", "research-weekly.yml", "research-monthly.yml",
    "historical-source-diligence.yml", "ted-cpv-revalidate.yml",
)


def _created_at(run: dict) -> datetime | None:
    try:
        value = datetime.fromisoformat(str(run["created_at"]).replace("Z", "+00:00"))
        return value.astimezone(timezone.utc) if value.tzinfo else None
    except (ValueError, KeyError, TypeError):
        return None


def plan_recovery(workflow: str, runs: list[dict], now: datetime) -> dict:
    """Return a conservative, auditable single-slot decision without side effects."""
    if workflow not in RESEARCH_WORKFLOWS:
        raise ValueError(f"Not a research workflow: {workflow}")
    due = latest_due(CRONS[workflow], now, grace_hours=CRON_GRACE_HOURS)
    plan = {"workflow": workflow, "latest_due_at": due.isoformat() if due else None,
            "action": "skip", "reason": "no-due-slot"}
    if due is None:
        return plan
    for run in runs:
        created = _created_at(run)
        # A queued or in-progress run from any recent event is not safe to
        # duplicate, even if GitHub has not labeled the event as scheduled.
        if run.get("status") in ("queued", "in_progress", "waiting", "pending", "requested"):
            plan["reason"] = "research-already-active"
            return plan
        if created is None or created < due:
            continue
        if run.get("event") == "schedule":
            plan["reason"] = "scheduled-event-observed"
            return plan
        if run.get("event") == "workflow_dispatch":
            plan["reason"] = "recovery-already-requested"
            return plan
    plan.update(action="dispatch", reason="cron-event-missed-after-grace")
    return plan


def _github_request(path: str, token: str, *, payload: dict | None = None):
    headers = {
        "Accept": "application/vnd.github+json", "User-Agent": "westcon-missed-cron-reconciler",
        "X-GitHub-Api-Version": "2022-11-28", "Authorization": f"Bearer {token}",
    }
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    if data is not None:
        headers["Content-Type"] = "application/json"
    request = Request(f"https://api.github.com/repos/{REPO}/{path}", headers=headers,
                      data=data, method="POST" if data is not None else "GET")
    with urlopen(request, timeout=30) as response:
        if payload is not None:
            return None
        return json.load(response)


def reconcile(*, execute: bool, token: str, now: datetime | None = None) -> list[dict]:
    if not token:
        raise ValueError("GH_TOKEN or GITHUB_TOKEN is required to read workflow runs")
    now = now or datetime.now(timezone.utc)
    decisions: list[dict] = []
    for workflow in RESEARCH_WORKFLOWS:
        encoded = quote(workflow, safe="")
        payload = _github_request(f"actions/workflows/{encoded}/runs?branch=main&per_page=100", token)
        runs = payload.get("workflow_runs") or []
        if not isinstance(runs, list):
            raise ValueError(f"Malformed workflow run response for {workflow}")
        plan = plan_recovery(workflow, runs, now)
        if execute and plan["action"] == "dispatch":
            _github_request(f"actions/workflows/{encoded}/dispatches", token, payload={"ref": "main"})
            plan["action"] = "dispatched"
        decisions.append(plan)
    return decisions


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--execute", action="store_true", help="Dispatch genuinely missed cron slots")
    args = parser.parse_args()
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN") or ""
    result = reconcile(execute=args.execute, token=token)
    print(json.dumps({"mode": "execute" if args.execute else "dry-run", "decisions": result},
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
