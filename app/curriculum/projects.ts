import type { Exercise } from "./types";

export const projects: Exercise[] = [
  {
    id: "query-handler",
    title: "Write a document query handler",
    summary: "Define the input and output contract for the document assistant before connecting it to a web API.",
    setup: "Use Python only. The starter’s retriever is a test fixture. The handler returns an HTTP-like status code alongside a JSON-ready payload.",
    tasks: ["Accept a text query and an optional top_k from 1 to 3.", "Return citations from the retriever and a clear response for invalid input.", "Test a valid, empty, and out-of-range request."],
    hints: ["Check the type of query before calling strip().", "In Python, bool is a subclass of int. Use type(k) is int when booleans should be rejected."],
    expected: "The valid request produces status 200 and sources ['hours']. Empty queries and top_k=8 produce 400.",
    starter: String.raw`import json

def retrieve(query, limit):
    return ["hours"][:limit] if "open" in query.casefold() else []`,
    solution: String.raw`def handle(body):
    if not isinstance(body, dict):
        return 400, {"error": "Expected an object"}
    query = body.get("query")
    k = body.get("top_k", 1)
    if not isinstance(query, str) or not query.strip():
        return 400, {"error": "Enter a question"}
    if type(k) is not int or not 1 <= k <= 3:
        return 400, {"error": "top_k must be an integer from 1 to 3"}
    sources = retrieve(query.strip(), k)
    return 200, {"sources": sources, "found": bool(sources)}

cases = [{"query": "When does it open?"}, {"query": " "}, {"query": "open?", "top_k": 8}]
runs = [handle(case) for case in cases]
print(json.dumps(runs))
assert [status for status, _ in runs] == [200, 400, 400]
assert runs[0][1]["sources"] == ["hours"]`,
  },
  {
    id: "hybrid-ranking",
    title: "Compare and combine two rankings",
    summary: "Fuse a keyword ranking with an embedding ranking and measure how the result changes.",
    setup: "Use Python only and the two saved rankings below. They stand in for a lexical retriever and a dense retriever.",
    tasks: ["Convert each ranking to reciprocal rank contributions.", "Combine contributions per document and break ties consistently.", "Compare the three ranked lists on the gold source."],
    hints: ["Take the sum of 1 / (c + rank) across lists where a document appears.", "Start positions at 1 and use a small c on this tiny example."],
    expected: "The gold source 'hours' starts at position 2 in both inputs and moves to position 1 after fusion.",
    starter: String.raw`from collections import defaultdict

lexical = ["wifi", "hours", "desk"]
dense = ["study", "hours", "locker"]
gold = "hours"`,
    solution: String.raw`def fuse(rankings, c=2):
    scores = defaultdict(float)
    for ranking in rankings:
        for rank, key in enumerate(ranking, start=1):
            scores[key] += 1 / (c + rank)
    return sorted(scores, key=lambda key: (-scores[key], key))

combined = fuse([lexical, dense])
for name, ranking in [("lexical", lexical), ("dense", dense), ("combined", combined)]:
    print(name, ranking, "gold rank:", ranking.index(gold) + 1)
assert combined[0] == gold`,
  },
  {
    id: "rag-eval",
    title: "Build a repeatable answer evaluation",
    summary: "Score answer support separately from retrieval, using the same test set across runs.",
    setup: "Use the provided evaluation fixtures. They include an unanswerable question and one answer that cites the wrong source.",
    tasks: ["Define separate flags for retrieval hit, valid citation, and correct abstention.", "Report each metric with its denominator.", "Write one sentence explaining which part of the system failed in each case."],
    hints: ["A valid citation means the cited ID is both relevant and retrieved for this fixture.", "Evaluate answerable and unanswerable examples with separate denominators."],
    expected: "Retrieval hit rate is 1/2, valid citation rate is 1/2, and abstention passes on the only unanswerable example.",
    starter: String.raw`cases = [
    {"query": "hours?", "gold": "hours", "retrieved": ["hours"], "cited": "hours"},
    {"query": "lockers?", "gold": "lockers", "retrieved": ["wifi"], "cited": "wifi"},
    {"query": "tuition?", "gold": None, "retrieved": [], "cited": None},
]`,
    solution: String.raw`answerable = [row for row in cases if row["gold"] is not None]
unanswerable = [row for row in cases if row["gold"] is None]
hits = sum(row["gold"] in row["retrieved"] for row in answerable)
supported = sum(row["cited"] == row["gold"] and row["cited"] in row["retrieved"]
                for row in answerable)
abstained = sum(row["cited"] is None for row in unanswerable)
print(f"Retrieval hits: {hits}/{len(answerable)}")
print(f"Valid citations: {supported}/{len(answerable)}")
print(f"Correct abstention: {abstained}/{len(unanswerable)}")
assert (hits, supported, abstained) == (1, 1, 1)`,
  },
  {
    id: "reproducible-run",
    title: "Save a reproducible experiment",
    summary: "Capture the data fingerprint, settings, and scores so you can identify the exact run later.",
    setup: "Use Python’s JSON, hashlib, and pathlib modules. Run from a folder where you can create a file.",
    tasks: ["Canonicalize the settings and data, then fingerprint the run input.", "Write a result object with the run ID, settings, and metric.", "Show that changing one setting changes the ID."],
    hints: ["Use json.dumps with sort_keys=True for consistent dict serialization.", "Hash both the question fixtures and the settings. Record the tested model version if applicable."],
    expected: "A run.json file includes a stable 12-character ID and success_rate of 0.5. Changing top_k changes the ID.",
    starter: String.raw`import hashlib
import json
from pathlib import Path

gold = ["hours", "wifi"]
predictions = ["hours", "locker"]
config = {"top_k": 1, "model": "keyword-v1", "seed": 21}`,
    solution: String.raw`def fingerprint(payload):
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:12]

run = {"config": config, "data_hash": fingerprint(gold)}
run["run_id"] = fingerprint(run)
run["success_rate"] = sum(a == b for a, b in zip(gold, predictions)) / len(gold)
Path("run.json").write_text(json.dumps(run, indent=2), encoding="utf-8")
print(run)
changed = {"config": {**config, "top_k": 2}, "data_hash": run["data_hash"]}
assert run["run_id"] != fingerprint(changed) and run["success_rate"] == 0.5`,
  },
  {
    id: "latency",
    title: "Measure search latency",
    summary: "Benchmark a small retrieval function and explain the difference between typical and slow runs.",
    setup: "Use Python’s time and statistics modules. Timings vary across machines.",
    tasks: ["Construct 5,000 toy passages and one repeatable search query.", "Time at least 30 runs with perf_counter_ns.", "Report p50 and p95 in milliseconds and describe one benchmarking limitation."],
    hints: ["Use a warm-up before timing and keep data creation outside the measured section.", "Specify a quantile definition. Here the inclusive percentile stays inside the observed range."],
    expected: "Each query finds one passage. p95 latency is at least p50. Exact milliseconds vary.",
    starter: String.raw`from statistics import median, quantiles
from time import perf_counter_ns

docs = [f"Document {idx} about library services" for idx in range(5000)]
query = "Document 431 "`,
    solution: String.raw`def search(prefix):
    return [doc for doc in docs if doc.startswith(prefix)]

assert len(search(query)) == 1
times = []
for _ in range(40):
    start = perf_counter_ns()
    search(query)
    times.append((perf_counter_ns() - start) / 1_000_000)
p50 = median(times)
p95 = quantiles(times, n=100, method="inclusive")[94]
print(f"p50={p50:.3f} ms, p95={p95:.3f} ms")
assert p95 >= p50`,
  },
  {
    id: "scope",
    title: "Choose a capstone with a baseline",
    summary: "Turn an interest into a small, measurable experiment using a minimum retrieval baseline.",
    setup: "Choose Bangla document search, RAG answer quality, or an applied ML metric. Use the reference retrieval example to check your evaluation logic.",
    tasks: ["Write a question with a population, comparison, and metric.", "Create a tiny dataset with a gold label and baseline prediction per case.", "Compute a baseline result and describe how to build a held-out test set."],
    hints: ["A narrow question could be whether keyword search finds the correct passage in the top two results.", "Keep early development examples separate from your final test set."],
    expected: "The fixture records 2 correct results out of 4, or 0.50. Your own score will depend on your cases.",
    starter: String.raw`import json

cases = [
    ("when does the library open", "hours", "hours"),
    ("where is guest wifi", "wifi", "wifi"),
    ("locker key", "locker", "desk"),
    ("renew loan", "loans", "hours"),
]`,
    solution: String.raw`correct = sum(gold == predicted for _, gold, predicted in cases)
failures = [{"query": query, "gold": gold, "predicted": predicted}
            for query, gold, predicted in cases if gold != predicted]
result = {"metric": "top_1_accuracy", "n": len(cases),
          "score": correct / len(cases), "failures": failures}
print(json.dumps(result, indent=2))
assert result["score"] == 0.5 and len(failures) == 2`,
  },
  {
    id: "paired-errors",
    title: "Quantify an improvement",
    summary: "Compare two systems on paired examples and estimate uncertainty for the difference.",
    setup: "Use Python’s random and statistics modules. The paired binary values are illustrative. Replace them with matched results from your capstone.",
    tasks: ["Compute the mean accuracy difference on matched examples.", "Bootstrap paired differences with a fixed seed.", "Explain what the interval can support and list one remaining error."],
    hints: ["Compute one difference per case before resampling.", "With six cases, a positive point estimate can still have a wide interval."],
    expected: "The new system improves by 1/6 on the fixture. The bootstrap interval spans zero.",
    starter: String.raw`from random import Random
from statistics import mean, quantiles

before = [1, 0, 0, 1, 1, 0]
after  = [1, 1, 0, 1, 0, 1]
rng = Random(27)`,
    solution: String.raw`differences = [b - a for a, b in zip(before, after)]
delta = mean(differences)
bootstrap = [mean(rng.choices(differences, k=len(differences))) for _ in range(2000)]
cutoffs = quantiles(bootstrap, n=40, method="inclusive")
low, high = cutoffs[0], cutoffs[-1]
print(f"Delta {delta:.3f}; 95% interval [{low:.3f}, {high:.3f}]")
assert abs(delta - 1/6) < 1e-10 and low <= 0 <= high`,
  },
  {
    id: "regression-tests",
    title: "Write capstone regression checks",
    summary: "Catch common failures before your demo with tests for valid evidence, empty input, and abstention.",
    setup: "Use Python unittest. The supplied answer function is a deterministic stand-in for your capstone.",
    tasks: ["Test a known question and its citation.", "Test an unknown question and a blank input.", "Run the suite after editing one implementation detail."],
    hints: ["Use assertRaises for errors and assertIsNone for abstention.", "Match the expected source ID. Checking only that an answer is non-empty can miss a wrong citation."],
    expected: "Three tests pass and unittest exits with OK.",
    starter: String.raw`import unittest

def answer(query):
    if not query.strip():
        raise ValueError("Enter a question")
    if "wifi" in query.casefold():
        return "Guest Wi-Fi is in the cafe.", "wifi"
    return "No evidence.", None`,
    solution: String.raw`class AnswerTests(unittest.TestCase):
    def test_cites_known_evidence(self):
        text, source = answer("Where is guest wifi?")
        self.assertIn("cafe", text)
        self.assertEqual(source, "wifi")

    def test_abstains_without_evidence(self):
        self.assertIsNone(answer("What is the tuition?")[1])

    def test_rejects_blank_input(self):
        with self.assertRaises(ValueError):
            answer(" ")

if __name__ == "__main__":
    unittest.main()`,
  },
  {
    id: "capstone-demo",
    title: "Ship a small RAG demo",
    summary: "Put retrieval, a cited reference answer, evaluation, and an honest limitations note together in one demo.",
    setup: "Use Python’s standard library. This reference is an extractive baseline for your capstone. Add the local generator from the prompt exercise if it fits your time, and keep the baseline for comparison.",
    tasks: ["Retrieve a source and answer with its ID, or abstain when overlap is zero.", "Run the evaluation and save a short report.", "Add setup and run commands to your README and describe one failure worth fixing."],
    hints: ["Use a small list of gold source IDs with at least one unanswerable question.", "Use stable ranking for ties and compare outputs on the same cases every time."],
    expected: "The bundled report evaluates three questions and scores 3/3. This is a smoke test for the demo.",
    starter: String.raw`import re
from pathlib import Path

sources = {"hours": "Library opens at 8 AM.",
           "wifi": "Guest wifi is available in the cafe.",
           "locker": "Lockers are beside the entrance."}
cases = [("Where are the lockers?", "locker"),
         ("Where is guest wifi?", "wifi"),
         ("What is the tuition fee?", None)]
stop = {"when", "where", "what", "do", "the", "is", "are", "at", "in"}`,
    solution: String.raw`def terms(text):
    return set(re.findall(r"[a-z]+", text.casefold())) - stop

def answer(question):
    requested = terms(question)
    rank = sorted(sources, key=lambda key: (-len(requested & terms(sources[key])), key))
    best = rank[0]
    if not requested & terms(sources[best]):
        return "No evidence in these sources.", None
    return f"{sources[best]} [{best}]", best

rows = ["# Document search smoke test", ""]
hits = 0
for question, gold in cases:
    response, predicted = answer(question)
    hits += predicted == gold
    rows.append(f"- {question} {response}")
rows += ["", f"Source selection: {hits}/{len(cases)}.",
         "A relevant passage may still omit the fact a question asks for.",
         "The toy corpus is too small to estimate performance."]
Path("evaluation.md").write_text("\n".join(rows) + "\n", encoding="utf-8")
print("\n".join(rows))
assert hits == 3`,
  },
];
