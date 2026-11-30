"""Research timeout budget must leave room to finalize useful crawl results."""
import unittest
from pathlib import Path

from scripts.research_supervisor import _allocate_budgets, _worker_runtime, _build_timeout_seconds


class WatchdogShutdownReserve(unittest.TestCase):
    def test_deep_and_fallback_finish_before_supervisor_hard_deadline(self):
        _, deep, fallback, build = _allocate_budgets(1800, 240)
        self.assertGreaterEqual(build, 60)
        self.assertEqual(fallback, 240)
        for total in (deep, fallback):
            worker, reserve = _worker_runtime(total)
            self.assertEqual(worker + reserve, total)
            self.assertGreaterEqual(reserve, 30)
            self.assertLess(worker, total - 15)

    def test_daily_has_bounded_worker_and_checkpoint_window(self):
        _, daily, fallback, _ = _allocate_budgets(720, 0)
        self.assertEqual(fallback, 0)
        worker, reserve = _worker_runtime(daily)
        self.assertGreaterEqual(worker, 20)
        self.assertGreaterEqual(reserve, 30)
        self.assertLess(worker + 15, daily)

    def test_watchdog_change_does_not_enqueue_another_expensive_weekly(self):
        root = Path(__file__).resolve().parents[1]
        weekly = (root / ".github/workflows/research-weekly.yml").read_text(encoding="utf-8")
        fast_ci = (root / ".github/workflows/ci-fast.yml").read_text(encoding="utf-8")
        self.assertNotIn("'scripts/research_supervisor.py'", weekly)
        self.assertIn("'scripts/**'", fast_ci)
        self.assertIn("branches: [main]", weekly)
        self.assertIn("cron:", weekly)

    def test_daily_build_can_finish_after_the_old_240_second_kill_window(self):
        _, _, _, old_reserve = _allocate_budgets(720, 0)
        self.assertEqual(_build_timeout_seconds(old_reserve), 240)
        self.assertEqual(_build_timeout_seconds(old_reserve, 720), 720)
        self.assertLess(345, _build_timeout_seconds(old_reserve, 720))
        root = Path(__file__).resolve().parents[1]
        reusable = (root / ".github/workflows/research-run.yml").read_text(encoding="utf-8")
        daily = (root / ".github/workflows/research-daily.yml").read_text(encoding="utf-8")
        self.assertIn("--build-runtime", reusable)
        self.assertIn("default: 720", reusable)
        self.assertIn("timeout_minutes: 50", daily)


if __name__ == "__main__":
    unittest.main()
