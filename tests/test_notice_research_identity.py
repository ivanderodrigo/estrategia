import unittest

from engine.gaps import build_gaps
from engine.research.web_intelligence import _row_index


class NoticeIdentityTest(unittest.TestCase):
    def test_distinct_notices_share_neither_debt_nor_write_destination(self):
        rows = [{"id": key, "name": "Mismo comprador", "fields": {}}
                for key in ("expediente-a", "expediente-b")]
        data = {"clients_public": rows, "schemas": {"clients_public": [{"id": "services"}]}}
        gaps = build_gaps(data)["gaps"]
        self.assertEqual(len({item["id"] for item in gaps}), 2)
        index = _row_index(data)
        for item in gaps:
            record = index[("clients_public", "id", item["entity_id"])]
            self.assertEqual(record["id"], item["entity_id"])
        self.assertIsNone(index[("clients_public", "name", "mismo comprador")])
