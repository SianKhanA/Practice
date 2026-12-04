import type { Exercise } from "./types";

export const language: Exercise[] = [
  {
    id: "text-classifier",
    title: "Train a text classifier",
    summary: "Use a TF-IDF pipeline to classify support messages and investigate where it gets confused.",
    setup: "Install scikit-learn. Use the small labeled training set and the separate test cases below.",
    tasks: ["Transform the texts with word unigrams and bigrams.", "Fit logistic regression and score the four held-out messages.", "Inspect one ambiguous example and propose more training data."],
    hints: ["Fit the vectorizer and classifier inside one pipeline.", "Use Pipeline.predict directly on the held-out raw strings."],
    expected: "The script prints four predictions and a macro F1 between 0 and 1. The sample is too small to estimate real-world quality.",
    starter: String.raw`from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.pipeline import make_pipeline

texts = ["billing charge on card", "need a refund", "invoice has wrong amount",
         "duplicate charge", "cannot sign in", "password reset link",
         "account locked", "forgot my password"]
labels = ["billing"] * 4 + ["access"] * 4
test = ["refund for a charge", "password reset", "account locked after billing", "wrong invoice"]
gold = ["billing", "access", "access", "billing"]`,
    solution: String.raw`pipeline = make_pipeline(
    TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(random_state=4)
)
pipeline.fit(texts, labels)
predicted = pipeline.predict(test)
for message, expected, prediction in zip(test, gold, predicted):
    print(f"{message!r}: {prediction} (gold={expected})")
score = f1_score(gold, predicted, average="macro")
assert len(predicted) == 4 and 0 <= score <= 1
print("Macro F1:", round(score, 3))`,
  },
  {
    id: "gradient",
    title: "Train a tiny neural network",
    summary: "Use a hidden layer to learn a relationship that one straight boundary cannot separate.",
    setup: "Install scikit-learn. The reference uses its MLP as a small CPU-friendly example. Inspect the loss and test predictions.",
    tasks: ["Train a small multilayer perceptron on the four XOR rows.", "Compare it with logistic regression on the same rows.", "Explain what this fit shows and why four rows cannot measure generalization."],
    hints: ["Try one hidden layer with (8,) units and the lbfgs solver.", "Use a fixed random seed so you can reproduce the outcome."],
    expected: "The multilayer model predicts [0, 1, 1, 0] on these four training rows. The linear classifier does not fit all four.",
    starter: String.raw`from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

X = [[0, 0], [0, 1], [1, 0], [1, 1]]
y = [0, 1, 1, 0]`,
    solution: String.raw`linear = LogisticRegression().fit(X, y)
network = MLPClassifier(
    hidden_layer_sizes=(8,), activation="tanh", solver="lbfgs",
    alpha=0.0001, max_iter=1000, random_state=3
).fit(X, y)
print("Linear:", linear.predict(X).tolist())
print("Network:", network.predict(X).tolist(), "loss:", round(network.loss_, 4))
assert network.predict(X).tolist() == y
assert linear.score(X, y) < 1.0`,
  },
  {
    id: "semantic-search",
    title: "Rank documents with cosine similarity",
    summary: "Write the ranking step behind embedding search and test one paraphrased query.",
    setup: "Start with the supplied illustrative vectors. If you have time, replace them with vectors from a multilingual sentence encoder.",
    tasks: ["Implement cosine similarity, including a zero-vector case.", "Rank the three text snippets by similarity to the query vector.", "Explain how the paraphrase can match without exact keyword overlap."],
    hints: ["Divide the dot product by the product of the two vector lengths.", "These supplied numbers illustrate a vector space. The snippets are not encoded by the script."],
    expected: "The password-reset snippet ranks first with a score above 0.95.",
    starter: String.raw`from math import sqrt

query = ("I forgot my login secret", [0.9, 0.1, 0.0])
docs = [
    ("bills", "See your latest invoice", [0.1, 0.9, 0.0]),
    ("password", "Reset the account password", [1.0, 0.0, 0.0]),
    ("schedule", "Check the event timetable", [0.0, 0.0, 1.0]),
]`,
    solution: String.raw`def cosine(a, b):
    magnitude = sqrt(sum(x * x for x in a) * sum(y * y for y in b))
    return sum(x * y for x, y in zip(a, b)) / magnitude if magnitude else 0.0

ranked = sorted(
    ((doc_id, text, cosine(query[1], vector)) for doc_id, text, vector in docs),
    key=lambda row: row[2],
    reverse=True,
)
for doc_id, text, score in ranked:
    print(doc_id, round(score, 3), text)
assert ranked[0][0] == "password" and ranked[0][2] > 0.95`,
  },
  {
    id: "token-cost",
    title: "Inspect an actual tokenizer",
    summary: "Compare the number of model tokens in two short messages and inspect what gets truncated.",
    setup: "Start with provided example tokens. Use --live with transformers installed to load the distilbert/distilbert-base-multilingual-cased tokenizer and test your own English and Bangla examples. Live mode downloads tokenizer files.",
    tasks: ["List tokens and counts for each message.", "Limit each input to six content tokens and report discarded tokens.", "Explain why a word count cannot reliably enforce a model’s context limit."],
    hints: ["Use AutoTokenizer.tokenize to inspect content tokens.", "Real model requests may reserve additional tokens for special markers and generated output."],
    expected: "In the example run the first message stays at 4 tokens and the second drops 2. Live token counts differ.",
    starter: String.raw`import sys

texts = ["I forgot my password", "আমি আমার পাসওয়ার্ড ভুলে গেছি"]
example_tokens = [
    ["I", "forgot", "my", "password"],
    ["আমি", "আমার", "পাস", "##ওয়া", "##র্ড", "ভুলে", "গে", "##ছি"],
]`,
    solution: String.raw`if "--live" in sys.argv:
    from transformers import AutoTokenizer
    tokenizer = AutoTokenizer.from_pretrained("distilbert/distilbert-base-multilingual-cased")
    tokenized = [tokenizer.tokenize(text) for text in texts]
else:
    tokenized = example_tokens

for text, tokens in zip(texts, tokenized):
    kept = tokens[:6]
    print(text, "total:", len(tokens), "kept:", kept, "discarded:", len(tokens) - len(kept))
    assert len(kept) <= 6
if "--live" not in sys.argv:
    assert [len(tokens) for tokens in tokenized] == [4, 8]`,
  },
  {
    id: "bangla-slices",
    title: "Audit a Bangla NLP test set",
    summary: "Compare two approaches on the same small Bangla and English slices. Separate what you observed from what the sample can support.",
    setup: "The supplied labels and predictions are illustrative fixtures. Use Python only. Replace them with predictions from your own classifiers when available.",
    tasks: ["Group evaluation examples by language.", "Report accuracy and sample size for each model in each language.", "List a disagreement and propose a larger paired evaluation."],
    hints: ["Keep the same gold labels and rows for both systems.", "Accuracy can change sharply with one additional example in a small slice."],
    expected: "On the example Bangla slice, model A scores 1/3 and model B scores 2/3. Both score 1/2 on the English slice.",
    starter: String.raw`cases = [
    ("bn", "টিকিট কবে পাব?", "schedule", "schedule", "schedule"),
    ("bn", "টাকা ফেরত চাই", "billing", "access", "billing"),
    ("bn", "লগইন হচ্ছে না", "access", "billing", "billing"),
    ("en", "password reset", "access", "access", "access"),
    ("en", "please refund this", "billing", "access", "access"),
]`,
    solution: String.raw`from collections import defaultdict

groups = defaultdict(list)
for row in cases:
    groups[row[0]].append(row)
scores = {}
for language, rows in sorted(groups.items()):
    scores[language] = tuple(sum(row[i] == row[2] for row in rows) / len(rows) for i in (3, 4))
    print(language, len(rows), scores[language])
for language, text, gold, a, b in cases:
    if a != b:
        print("Disagreement:", language, text, "gold:", gold, "A:", a, "B:", b)
assert scores == {"bn": (1/3, 2/3), "en": (0.5, 0.5)}`,
  },
  {
    id: "prompt-compare",
    title: "Compare two LLM prompts",
    summary: "Test how explicit instructions change a small information extraction task.",
    setup: "The saved replies let you run this immediately. To try actual generation, install transformers and torch, save as prompt.py, and run python prompt.py --live. Live mode downloads google/flan-t5-small.",
    tasks: ["Save a short prompt and a prompt with an exact response constraint.", "Evaluate both on the same fact and record their responses.", "Change one instruction and explain how you would evaluate the change on more cases."],
    hints: ["Compare the same input and keep the decoding method fixed.", "A format check can fail even when an answer names the right city."],
    expected: "In the saved comparison, both replies contain Paris, but only the constrained reply matches the required exact answer. Live results may differ.",
    starter: String.raw`import sys

fact = "The event guide says the final is in Paris."
prompts = [
    f"{fact} Where is the final?",
    f"{fact} Return only the city name, without punctuation. Where is the final?",
]
recorded = ["The final is in Paris.", "Paris"]`,
    solution: String.raw`if "--live" in sys.argv:
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    name = "google/flan-t5-small"
    tokenizer = AutoTokenizer.from_pretrained(name)
    model = AutoModelForSeq2SeqLM.from_pretrained(name)
    model.eval()
    recorded = []
    for prompt in prompts:
        inputs = tokenizer(prompt, return_tensors="pt")
        tokens = model.generate(**inputs, max_new_tokens=24, do_sample=False)
        recorded.append(tokenizer.decode(tokens[0], skip_special_tokens=True))

scores = []
for index, answer in enumerate(recorded):
    exact = answer.strip().casefold() == "paris"
    scores.append(exact)
    print(f"Prompt {index + 1}: {answer!r}, exact={exact}")
if "--live" not in sys.argv:
    assert scores == [False, True]`,
  },
  {
    id: "chunks",
    title: "Chunk a document with source IDs",
    summary: "Split source text into overlapping windows you can retrieve and cite.",
    setup: "Use Python’s standard library. Treat each window as a small document and preserve its source ID.",
    tasks: ["Split a document into five-word chunks with two-word overlap.", "Attach a source ID and start offset to every chunk.", "Test short text and avoid emitting an unnecessary tail window."],
    hints: ["Slide by size minus overlap. Stop after a chunk reaches the end.", "A chunk ID built from document ID and offset is reproducible as long as the source stays the same."],
    expected: "The ten-word example creates exactly three chunks starting at offsets 0, 3, and 6.",
    starter: String.raw`text = "the library opens early during exam week and closes late"
source_id = "library-guide"`,
    solution: String.raw`def chunk(document, text, size=5, overlap=2):
    if not 0 <= overlap < size:
        raise ValueError("overlap must be smaller than size")
    words = text.split()
    parts = []
    for offset in range(0, len(words), size - overlap):
        parts.append((f"{document}:{offset}", " ".join(words[offset:offset + size])))
        if offset + size >= len(words):
            break
    return parts

parts = chunk(source_id, text)
print("\n".join(f"{key}  {body}" for key, body in parts))
assert [key for key, _ in parts] == [f"{source_id}:{offset}" for offset in (0, 3, 6)]
assert len(chunk("short", "exam week")) == 1
assert chunk("empty", "") == []`,
  },
  {
    id: "cited-answer",
    title: "Build a citation-first answer",
    summary: "Retrieve evidence and assemble an answer that cites the retrieved source or abstains.",
    setup: "Use the supplied micro-corpus. The reference answer copies the retrieved passage as a deterministic baseline. It also builds the prompt you could send to an LLM.",
    tasks: ["Rank three passages by normalized keyword overlap.", "Build a prompt from the best matching passage and its source ID.", "Return a cited answer for the known question and abstain on an unrelated one."],
    hints: ["For this toy set, compare lowercase word sets and ignore generic query words.", "Handle zero evidence before constructing an answer."],
    expected: "The locker question cites [locker]. The tuition question returns “I don’t have evidence.” No citation is invented.",
    starter: String.raw`import re

docs = {
    "locker": "Lockers are in the main lobby.",
    "wifi": "Guest Wi-Fi is available in the cafe.",
    "hours": "The library opens at 8 AM.",
}
questions = ["Where are lockers?", "What is the tuition?"]`,
    solution: String.raw`def keywords(text):
    stop = {"where", "what", "are", "is", "the", "in", "at", "a"}
    return set(re.findall(r"[a-z]+", text.lower())) - stop

def build_answer(question):
    q = keywords(question)
    source = max(docs, key=lambda key: len(q & keywords(docs[key])))
    if not q & keywords(docs[source]):
        return "I don't have evidence.", None
    passage = docs[source]
    prompt = f"Answer with a citation using only [{source}] {passage}\nQuestion: {question}"
    return f"{passage} [{source}]", prompt

for question in questions:
    answer, prompt = build_answer(question)
    print(answer)
    if prompt:
        print("Prompt:", prompt)
assert build_answer(questions[0])[0].endswith("[locker]")
assert build_answer(questions[1])[1] is None`,
  },
  {
    id: "retrieve-eval",
    title: "Score retrieval with labeled queries",
    summary: "Use labeled examples to see which retriever finds useful evidence near the top.",
    setup: "Run in Python with the saved ranking fixtures. Each query has one relevant source.",
    tasks: ["Calculate hit rate at 1 and 2 for two retrievers.", "Compute mean reciprocal rank with zero for missing gold sources.", "Record an example where a higher rank improves the result."],
    hints: ["Reciprocal rank is 1 divided by the first relevant result’s one-based position.", "When each question has one relevant source, hit rate@k equals recall@k."],
    expected: "The keyword fixture gets hit@1 = 1/3 and hit@2 = 2/3. The hybrid fixture gets 2/3 and 1.0.",
    starter: String.raw`gold = ["locker", "hours", "wifi"]
rankings = {
    "keyword": [["locker", "hours"], ["wifi", "hours"], ["locker", "hours"]],
    "hybrid": [["locker", "wifi"], ["hours", "locker"], ["hours", "wifi"]],
}`,
    solution: String.raw`def summarize(runs, targets):
    positions = [results.index(target) + 1 if target in results else None
                 for results, target in zip(runs, targets)]
    hits = [sum(position is not None and position <= k for position in positions)
            / len(targets) for k in (1, 2)]
    mrr = sum(1 / position for position in positions if position is not None) / len(targets)
    return hits, mrr

for name, runs in rankings.items():
    hits, mrr = summarize(runs, gold)
    print(name, "Hit@1/2:", [round(value, 3) for value in hits], "MRR:", round(mrr, 3))
assert summarize(rankings["keyword"], gold)[0] == [1/3, 2/3]
assert summarize(rankings["hybrid"], gold)[0] == [2/3, 1]`,
  },
];
