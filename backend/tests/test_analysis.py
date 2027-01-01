import sys
import unittest
from pathlib import Path

from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import NODES, check_consistency, cluster_nodes, get_graph, shortest_path


class AnalysisTests(unittest.TestCase):
    def test_clustering_labels_all_fictional_entities(self):
        labels = cluster_nodes()
        self.assertEqual(set(labels), {node["id"] for node in NODES})
        self.assertTrue(all(isinstance(label, int) for label in labels.values()))

    def test_shortest_path_reports_edges_and_invalid_ids(self):
        result = shortest_path("n-101", "n-104")
        self.assertTrue(result["found"])
        self.assertEqual(result["hops"], len(result["path"]) - 1)
        self.assertTrue(get_graph().has_edge(result["path"][0], result["path"][1]))
        with self.assertRaises(HTTPException):
            shortest_path("unknown", "n-101")

    def test_consistency_checker_surfaces_uncertainty(self):
        status, explanation = check_consistency("")
        self.assertEqual(status, "Review")
        self.assertIn("manual review", explanation)
        status, explanation = check_consistency("Record date: 2025-02-31")
        self.assertEqual(status, "Review")
        self.assertIn("date", explanation)
        status, explanation = check_consistency("Reference date: 2025-02-28")
        self.assertEqual(status, "Review")
        self.assertIn("No reference profile", explanation)
        status, explanation = check_consistency("Reference: DEMO-100\nReference: DEMO-200")
        self.assertEqual(status, "Review")
        self.assertIn("Conflicting repeated field", explanation)


if __name__ == "__main__":
    unittest.main()
