import unittest
from datetime import datetime, timezone
from pathlib import Path

from scripts.audit_scheduled_workflows import CRONS, SCHEDULES, classify, evaluate, latest_due


NOW = datetime(2026, 11, 18, 18, tzinfo=timezone.utc)


def run(event="schedule", conclusion="success", created="2026-11-18T12:00:00Z"):
    return {
        "id": 123, "event": event, "status": "completed",
        "conclusion": conclusion, "created_at": created,
        "html_url": "https://github.com/ivanderodrigo/estrategia/actions/runs/123",
    }


class ScheduledHealthTests(unittest.TestCase):
    def test_successful_manual_retry_does_not_hide_scheduled_failure(self):
        result = classify([run(event="workflow_dispatch"), run(conclusion="failure")], NOW, 48)
        self.assertEqual(result["status"], "FAIL")
        self.assertEqual(result["latest_run"]["conclusion"], "success")
        self.assertEqual(result["scheduled_run"]["conclusion"], "failure")

    def test_success_without_recent_schedule_is_not_green(self):
        self.assertEqual(classify([run(event="push")], NOW, 72)["status"], "UNKNOWN")
        stale = classify([run(created="2026-10-01T12:00:00Z")], NOW, 72)
        self.assertEqual(stale["status"], "STALE")

    def test_monitor_reports_previous_outcome_while_observing_itself(self):
        observer = dict(run(), id=124, status="in_progress", conclusion=None)
        result = classify([observer, run(conclusion="failure")], NOW, 24, "124")
        self.assertEqual(result["status"], "FAIL")
        self.assertEqual(result["latest_run"]["run_id"], 124)

    def test_good_recent_schedule_is_green(self):
        self.assertEqual(classify([run()], NOW, 48)["status"], "PASS")

    def test_daily_run_older_than_due_slot_is_not_hidden_by_80_hour_window(self):
        now = datetime(2026, 12, 1, 21, tzinfo=timezone.utc)  # Tuesday
        result = classify([run(created="2026-11-30T16:53:00Z")], now, 80,
                          cron="17 5 * * 1-5")
        self.assertEqual(result["status"], "MISSED")
        self.assertEqual(result["expected_latest_due_at"], "2026-12-01T05:17:00+00:00")

    def test_monthly_run_still_under_960_hours_is_missed_after_grace(self):
        now = datetime(2026, 12, 1, 18, tzinfo=timezone.utc)
        previous = run(created="2026-11-01T03:41:00Z")
        result = classify([previous], now, 960, cron="41 3 1 * *")
        self.assertEqual(result["status"], "MISSED")
        self.assertEqual(result["expected_latest_due_at"], "2026-12-01T03:41:00+00:00")

    def test_git_hub_delayed_weekly_schedule_remains_green(self):
        # A previous real scheduled event arrived over twelve hours late.
        now = datetime(2026, 12, 1, 18, tzinfo=timezone.utc)
        late = run(created="2026-12-01T11:04:00Z")
        result = classify([late], now, 120, cron="29 22 * * 0,1,3,5")
        self.assertEqual(result["status"], "PASS")

    def test_monthly_slot_not_due_during_grace(self):
        now = datetime(2026, 12, 1, 17, tzinfo=timezone.utc)
        self.assertEqual(latest_due("41 3 1 * *", now).isoformat(),
                         "2026-11-01T03:41:00+00:00")

    def test_cron_matches_sunday_and_step_schedules(self):
        now = datetime(2026, 11, 30, 15, tzinfo=timezone.utc)
        self.assertEqual(latest_due("11 2 * * 0", now).isoformat(),
                         "2026-11-29T02:11:00+00:00")
        self.assertEqual(latest_due("7 */6 * * *", now).isoformat(),
                         "2026-11-30T00:07:00+00:00")

    def test_monitor_utc_crons_match_real_workflow_definitions(self):
        root = Path(__file__).resolve().parents[1]
        for workflow, cron in CRONS.items():
            with self.subTest(workflow=workflow):
                source = (root / ".github/workflows" / workflow).read_text(encoding="utf-8")
                self.assertTrue(f'cron: "{cron}"' in source or f"cron: '{cron}'" in source)

    def test_query_failure_never_claims_full_success(self):
        def offline(workflow, token):
            raise OSError("offline")
        result = evaluate(fetcher=offline, now=NOW, token="test")
        self.assertEqual(set(result["workflows"]), set(SCHEDULES))
        self.assertEqual(result["status"], "UNKNOWN")
        self.assertTrue(all(x["status"] == "UNKNOWN" for x in result["workflows"].values()))

    def test_failed_schedule_changes_overall_status(self):
        def returns_failures(workflow, token):
            return [run(conclusion="failure" if workflow == "research-weekly.yml" else "success")]
        result = evaluate(fetcher=returns_failures, now=NOW, token="test")
        self.assertEqual(result["status"], "FAIL")
        self.assertEqual(result["workflows"]["research-weekly.yml"]["status"], "FAIL")

    def test_monitor_and_pages_publish_operational_health(self):
        root = Path(__file__).resolve().parents[1]
        monitor = (root / ".github/workflows/audit-live-integrity.yml").read_text(encoding="utf-8")
        pages = (root / ".github/workflows/pages-deploy.yml").read_text(encoding="utf-8")
        ui = (root / "assets/app/intelligence.js").read_text(encoding="utf-8")
        self.assertIn("python scripts/audit_scheduled_workflows.py", monitor)
        self.assertIn("data/public/scheduled_workflow_health.json", monitor)
        self.assertIn("data/public/scheduled_workflow_health.json", pages)
        self.assertIn("scheduled_workflow_health.json", ui)


if __name__ == "__main__":
    unittest.main()
