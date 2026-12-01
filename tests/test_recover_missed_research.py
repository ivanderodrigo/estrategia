"""Missed-cron reconciliation must dispatch once, never duplicate active work."""

import unittest
from datetime import datetime, timezone
from unittest.mock import patch

from scripts.recover_missed_research import RESEARCH_WORKFLOWS, plan_recovery, reconcile

NOW = datetime(2026, 12, 1, 21, tzinfo=timezone.utc)


def run(event, created, status="completed", conclusion="success"):
    return {"event": event, "created_at": created, "status": status,
            "conclusion": conclusion}


class MissedResearchRecoveryTests(unittest.TestCase):
    def test_dispatches_missing_daily_and_monthly_after_grace(self):
        daily = plan_recovery("research-daily.yml", [run("schedule", "2026-11-30T16:53:00Z")], NOW)
        monthly = plan_recovery("research-monthly.yml", [run("schedule", "2026-11-01T03:41:00Z")], NOW)
        self.assertEqual(daily["action"], "dispatch")
        self.assertEqual(monthly["action"], "dispatch")

    def test_recovers_observed_historical_and_ted_cron_gaps(self):
        historical = plan_recovery("historical-source-diligence.yml", [
            run("schedule", "2026-11-30T14:19:45Z")], NOW)
        ted = plan_recovery("ted-cpv-revalidate.yml", [
            run("schedule", "2026-11-24T12:31:24Z"),
            run("workflow_dispatch", "2026-11-30T12:44:07Z")], NOW)
        self.assertEqual(historical["action"], "dispatch")
        self.assertEqual(ted["action"], "dispatch")

    def test_source_verification_has_separate_reconciliation_job(self):
        self.assertNotIn("source-verification.yml", RESEARCH_WORKFLOWS)
        with self.assertRaises(ValueError):
            plan_recovery("source-verification.yml", [], NOW)

    def test_does_not_dispatch_before_14_hour_grace(self):
        now = datetime(2026, 12, 1, 17, tzinfo=timezone.utc)
        plan = plan_recovery("research-monthly.yml", [run("schedule", "2026-11-01T03:41:00Z")], now)
        self.assertEqual(plan["action"], "skip")

    def test_queued_rerun_or_manual_attempt_prevents_duplicate(self):
        cases = [
            [run("schedule", "2026-12-01T13:00:00Z", status="queued", conclusion=None)],
            [run("workflow_dispatch", "2026-12-01T19:00:00Z")],
            [run("workflow_dispatch", "2026-12-01T19:00:00Z", status="in_progress")],
        ]
        for runs in cases:
            with self.subTest(runs=runs):
                self.assertEqual(plan_recovery("research-daily.yml", runs, NOW)["action"], "skip")

    def test_failed_cron_is_not_resent_by_missed_cron_reconciler(self):
        plan = plan_recovery("research-daily.yml", [
            run("schedule", "2026-12-01T06:00:00Z", conclusion="failure")], NOW)
        self.assertEqual(plan["reason"], "scheduled-event-observed")

    def test_delayed_schedule_counts_as_observed(self):
        plan = plan_recovery("research-weekly.yml", [
            run("schedule", "2026-12-01T11:04:00Z")], NOW)
        self.assertEqual(plan["action"], "skip")

    @patch("scripts.recover_missed_research._github_request")
    def test_dry_run_does_not_dispatch(self, github):
        github.return_value = {"workflow_runs": []}
        plans = reconcile(execute=False, token="test", now=NOW)
        self.assertEqual(len(plans), len(RESEARCH_WORKFLOWS))
        self.assertEqual(github.call_count, len(RESEARCH_WORKFLOWS))
        self.assertTrue(all(plan["action"] == "dispatch" for plan in plans))

    @patch("scripts.recover_missed_research._github_request")
    def test_execute_dispatches_once_per_missing_workflow(self, github):
        github.return_value = {"workflow_runs": []}
        plans = reconcile(execute=True, token="test", now=NOW)
        self.assertEqual(github.call_count, 2 * len(RESEARCH_WORKFLOWS))
        self.assertEqual(sum(plan["action"] == "dispatched" for plan in plans), len(RESEARCH_WORKFLOWS))
        dispatches = [call for call in github.call_args_list if call.kwargs.get("payload")]
        self.assertEqual(len(dispatches), len(RESEARCH_WORKFLOWS))
        self.assertTrue(all(call.kwargs["payload"] == {"ref": "main"} for call in dispatches))


if __name__ == "__main__":
    unittest.main()
