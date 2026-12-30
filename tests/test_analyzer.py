import json
import unittest

from analyzer import AnalysisError, analyze, find_quote

TEXT = "We need a modern website for our bakery, quickly. Let people order online."


def reply(findings, questions=()):
    return lambda prompt: json.dumps({"findings": findings, "questions": list(questions)})


def finding(status, quote, label="Item", category="feature"):
    return {"status": status, "quote": quote, "label": label, "category": category}


class Tests(unittest.TestCase):
    def test_quote_ignores_case_and_spaces(self):
        self.assertEqual(find_quote("ORDER   online", TEXT), "order online")

    def test_quote_must_match_whole_words(self):
        self.assertIsNone(find_quote("quick", TEXT))

    def test_invented_quote_is_never_confirmed(self):
        result = analyze(TEXT, reply([finding("confirmed", "within two weeks", "Deadline", "date")]))
        self.assertEqual(result["findings"][0]["status"], "missing")
        self.assertEqual(result["findings"][0]["quote"], "")
        timeline = [b for b in result["brief"] if b["name"] == "Timeline"][0]
        self.assertEqual(timeline["value"], "To be confirmed")

    def test_vague_word_alone_is_not_confirmed(self):
        result = analyze(TEXT, reply([finding("confirmed", "quickly")]))
        self.assertEqual(result["findings"][0]["status"], "unclear")

    def test_checklist_uses_only_verified_items(self):
        result = analyze(TEXT, reply([finding("confirmed", "order online", "Online ordering"),
                                      finding("confirmed", "take card payments", "Card payments")]))
        self.assertEqual(result["checklist"], ["Online ordering"])

    def test_questions_sorted_by_priority(self):
        result = analyze(TEXT, reply([finding("missing", "")], [{"priority": "low", "text": "b"},
                                                              {"priority": "high", "text": "a"}]))
        texts = [q["text"] for q in result["questions"]]
        self.assertLess(texts.index("a"), texts.index("b"))

    def test_bad_output_is_retried_then_fails(self):
        calls = []
        with self.assertRaises(AnalysisError):
            analyze(TEXT, lambda p: calls.append(p) or "not json")
        self.assertEqual(len(calls), 2)

    def test_mentioned_items_are_unclear_not_missing(self):
        text = "We need a website quickly. We'll send photos later."
        result = analyze(text, reply([finding("missing", "", "deadline", "date"),
                                      finding("missing", "", "photos", "deliverable")]))
        got = {f["label"]: (f["status"], f["quote"]) for f in result["findings"]}
        self.assertEqual(got["deadline"], ("unclear", "quickly"))
        self.assertEqual(got["photos"], ("unclear", "We'll send photos later"))

    def test_standard_gaps_are_added_with_questions(self):
        result = analyze(TEXT, reply([finding("confirmed", "order online")]))
        labels = [f["label"] for f in result["findings"] if f["status"] == "missing"]
        self.assertIn("Payment method", labels)
        self.assertIn("Budget", labels)
        self.assertTrue(any("pay" in q["text"] for q in result["questions"]))

    def test_input_limits(self):
        for bad in ("", "short", "x" * 8001):
            with self.assertRaises(AnalysisError):
                analyze(bad, reply([]))


if __name__ == "__main__":
    unittest.main()
