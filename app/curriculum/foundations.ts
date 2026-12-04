import type { Exercise } from "./types";

export const foundations: Exercise[] = [
  {
    id: "insurance",
    title: "Revisit your insurance model",
    summary: "Trace one regression pipeline in your insurance notebook and measure what regularization changes.",
    setup: "Open the original notebook and find its train/test split and MAE. Run the self-contained example first, then repeat one change on your own data if it is available. Install scikit-learn.",
    tasks: ["Trace the target, split, scaling, and MAE in your notebook.", "Compare a mean baseline and two Ridge settings on one fixed test split.", "Record the MAEs and explain how regularization changed the result."],
    hints: ["Put StandardScaler and Ridge in a pipeline so that the scaler learns from training rows only.", "Hold the split fixed when you change alpha. A higher alpha shrinks the coefficients more."],
    expected: "On the bundled diabetes dataset, Ridge at alpha 1.0 beats the mean baseline. Your insurance charges and exact MAEs will differ.",
    source: { label: "Medical Insurance Cost Prediction", url: "https://github.com/SianKhanA/medical-insurance-cost-prediction" },
    starter: String.raw`from sklearn.datasets import load_diabetes
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_diabetes(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42
)`,
    solution: String.raw`models = {
    "mean": DummyRegressor(),
    "ridge 1": make_pipeline(StandardScaler(), Ridge(alpha=1.0)),
    "ridge 100": make_pipeline(StandardScaler(), Ridge(alpha=100.0)),
}
errors = {}
for name, model in models.items():
    model.fit(X_train, y_train)
    errors[name] = mean_absolute_error(y_test, model.predict(X_test))
    print(f"{name:10} MAE = {errors[name]:.2f}")
assert errors["ridge 1"] < errors["mean"]`,
  },
  {
    id: "churn",
    title: "Refresh churn classification",
    summary: "Compare how two classifiers rank risk, then see how a threshold changes the decisions.",
    setup: "Review your churn notebook’s split and metrics. Use synthetic data from scikit-learn for the reference run. It requires no access to the original restricted data.",
    tasks: ["Fit logistic regression and a random forest on the same stratified split.", "Compare test ROC-AUC and report precision and recall at two thresholds.", "Explain the cost of a missed positive and a false alert in the churn setting."],
    hints: ["Compute ROC-AUC with predict_proba(X_test)[:, 1]. Feed binary predictions to precision_score and recall_score.", "The set of positives predicted at 0.70 is a subset of those predicted at 0.40."],
    expected: "Both models beat 0.5 ROC-AUC on the synthetic split. Raising the forest threshold from 0.40 to 0.70 keeps or lowers recall.",
    source: { label: "AI Customer Churn Reduction", url: "https://github.com/SianKhanA/ai-customer-churn-reduction" },
    starter: String.raw`from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=600, weights=[0.82, 0.18], random_state=4)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.30, stratify=y, random_state=4
)`,
    solution: String.raw`models = {
    "logistic": LogisticRegression(max_iter=500),
    "forest": RandomForestClassifier(n_estimators=80, random_state=4),
}
for name, model in models.items():
    model.fit(X_train, y_train)
    probabilities = model.predict_proba(X_test)[:, 1]
    auc = roc_auc_score(y_test, probabilities)
    print(name, "ROC-AUC", round(auc, 3))
    assert auc > 0.5

recalls = []
for threshold in (0.4, 0.7):
    predicted = probabilities >= threshold
    precision = precision_score(y_test, predicted, zero_division=0)
    recall = recall_score(y_test, predicted, zero_division=0)
    recalls.append(recall)
    print(threshold, round(precision, 3), round(recall, 3))
assert recalls[1] <= recalls[0]`,
  },
  {
    id: "draft",
    title: "Audit a draft-prediction split",
    summary: "Revisit your NFL draft project and test how a leaked feature can inflate validation scores.",
    setup: "Find which variables were available before the draft in your original notebook. Install NumPy and scikit-learn for this toy example.",
    tasks: ["List features from your project that would be available at prediction time.", "Compare stratified cross-validation with and without a deliberately leaked feature.", "Explain how you would test a model on a held-out future season."],
    hints: ["The final column is copied from the label. X[:, :-1] removes it.", "Reuse the same folds for both models so the feature is the main change."],
    expected: "The model with the leaked label gets ROC-AUC near 1.0. The clean result is lower.",
    source: { label: "NFL Draft Prediction", url: "https://github.com/SianKhanA/nfl-draft-prediction-competition" },
    starter: String.raw`import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score

X, y = make_classification(n_samples=240, flip_y=0.18, random_state=7)
with_leak = np.column_stack([X, y])
folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=7)`,
    solution: String.raw`def mean_auc(features):
    model = LogisticRegression(max_iter=500)
    return cross_val_score(model, features, y, cv=folds, scoring="roc_auc").mean()

clean, leaked = mean_auc(X), mean_auc(with_leak)
print("Clean:", round(clean, 3))
print("Leaked:", round(leaked, 3))
assert leaked > 0.95 and leaked > clean`,
  },
  {
    id: "uncertainty",
    title: "Test a weak predictive signal",
    summary: "Use a small simulated dataset to revisit limits, uncertainty, and feature interpretation.",
    setup: "Read the limitations of your earlier feature-analysis project. Use the synthetic arrays below with NumPy. They represent an abstract outcome.",
    tasks: ["Calculate Pearson correlation on the toy sample.", "Use a paired bootstrap to estimate a 95% interval.", "Write a short limitations paragraph on small samples and causal interpretation."],
    hints: ["Resample row indices and use the same indices for x and y.", "An interval spanning zero is consistent with a weak or uncertain association in this sample."],
    expected: "The point correlation is close to zero and the interval spans zero with the supplied seed.",
    source: { label: "Neurological Factors in Eating Disorders", url: "https://github.com/SianKhanA/neurological-factors-in-eating-disorders" },
    starter: String.raw`import numpy as np

rng = np.random.default_rng(12)
x = rng.normal(size=48)
y = rng.normal(size=48)`,
    solution: String.raw`point = np.corrcoef(x, y)[0, 1]
samples = []
for _ in range(2000):
    idx = rng.integers(0, len(x), size=len(x))
    samples.append(np.corrcoef(x[idx], y[idx])[0, 1])

low, high = np.quantile(samples, [0.025, 0.975])
print(f"r={point:.2f}; 95% interval [{low:.2f}, {high:.2f}]")
assert low < 0 < high`,
  },
  {
    id: "sql-eda",
    title: "Build a small SQL data pipeline",
    summary: "Join two tables, define a rate, and export an analysis-ready table from Python.",
    setup: "Use Python’s built-in sqlite3 and csv modules. The example data is synthetic.",
    tasks: ["Load both SQL tables into a temporary in-memory database.", "Join by id and report churn by customer plan.", "Export the result to a CSV and explain the join denominator."],
    hints: ["AVG(churned) works for a 0/1 outcome.", "Use an INNER JOIN for the labeled sample and count only matched rows."],
    expected: "Basic has 3 labeled customers and a churn rate near 0.667. Plus has 2 labeled customers and a rate of 0.5.",
    starter: String.raw`import csv
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, plan TEXT);
CREATE TABLE outcomes (id INTEGER PRIMARY KEY, churned INTEGER);
INSERT INTO customers VALUES (1,'Basic'),(2,'Plus'),(3,'Basic'),
    (4,'Plus'),(5,'Basic'),(6,'Plus');
INSERT INTO outcomes VALUES (1,1),(2,1),(3,0),(4,0),(5,1);
""")`,
    solution: String.raw`rows = db.execute("""
    SELECT plan, COUNT(*) AS n, AVG(churned) AS rate
    FROM customers JOIN outcomes USING (id)
    GROUP BY plan ORDER BY plan
""").fetchall()
with open("churn_summary.csv", "w", newline="", encoding="utf-8") as output:
    writer = csv.writer(output)
    writer.writerow(["plan", "n", "rate"])
    writer.writerows(rows)
print(rows)
assert rows == [("Basic", 3, 2 / 3), ("Plus", 2, 0.5)]`,
  },
  {
    id: "imbalance",
    title: "Benchmark imbalanced models",
    summary: "Evaluate an imbalanced classifier against a baseline with metrics that reward useful rankings.",
    setup: "Install scikit-learn. Use the synthetic data below to keep the comparison repeatable.",
    tasks: ["Count the positive examples and fit a stratified split.", "Compare a prior-only baseline, balanced logistic regression, and gradient boosting.", "Choose a model using average precision and record the accuracy for context."],
    hints: ["DummyClassifier(strategy='prior') gives a constant probability estimate.", "Use average_precision_score on the probability column for the positive class."],
    expected: "The baseline’s average precision equals the positive share of the test set. At least one trained model beats it.",
    starter: String.raw`from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=900, weights=[0.92, 0.08], random_state=10)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=10
)`,
    solution: String.raw`models = [
    DummyClassifier(strategy="prior"),
    LogisticRegression(class_weight="balanced", max_iter=500),
    HistGradientBoostingClassifier(random_state=10),
]
scores = []
for model in models:
    model.fit(X_tr, y_tr)
    ap = average_precision_score(y_te, model.predict_proba(X_te)[:, 1])
    scores.append(ap)
    print(type(model).__name__, f"AP={ap:.3f}", f"accuracy={model.score(X_te, y_te):.3f}")
assert abs(scores[0] - y_te.mean()) < 1e-10
assert max(scores[1:]) > scores[0]`,
  },
  {
    id: "importance",
    title: "Explain model errors",
    summary: "Inspect false negatives and run held-out permutation importance to see which features the model relies on.",
    setup: "Install scikit-learn. The generated dataset has two informative features and eight noise features.",
    tasks: ["Fit a random forest and find false negatives in the test split.", "Rank features using permutation importance on held-out rows.", "Describe one failure case and one limitation of permutation importance."],
    hints: ["Use y_te == 1 together with predicted == 0 to find missed positives.", "Use shuffle=False when generating features to keep the two informative features at positions 0 and 1."],
    expected: "The top two features are 0 and 1 on the fixed example. The script prints the number and first indices of missed positives.",
    starter: String.raw`import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=700, n_features=10, n_informative=2, n_redundant=0,
    shuffle=False, flip_y=0.10, weights=[0.75, 0.25], random_state=5
)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.35, stratify=y, random_state=5
)`,
    solution: String.raw`model = RandomForestClassifier(n_estimators=80, random_state=5)
model.fit(X_tr, y_tr)
misses = np.flatnonzero((y_te == 1) & (model.predict(X_te) == 0))
importance = permutation_importance(
    model, X_te, y_te, scoring="average_precision", n_repeats=8, random_state=5
)
ranking = np.argsort(importance.importances_mean)[::-1]
print(f"Missed positives: {len(misses)}; first indices: {misses[:5]}")
print("Top two features:", ranking[:2])
assert set(ranking[:2]) == {0, 1}`,
  },
  {
    id: "scoring-cli",
    title: "Package a reusable scoring tool",
    summary: "Wrap a reproducibly trained churn model in a small command-line tool that accepts a new case.",
    setup: "Use scikit-learn and Python’s argparse and JSON modules. Save as score.py and run python score.py --sessions 9 --tickets 0.",
    tasks: ["Train a fixed, small pipeline on the example rows.", "Parse and validate a new customer’s features from the command line.", "Emit a JSON probability and test one invalid input."],
    hints: ["Fit a scaler and logistic regression in a single pipeline.", "Convert the numpy probability to a Python float before JSON serialization."],
    expected: "Valid inputs produce JSON with risk between 0 and 1. A negative sessions or tickets value exits with a usage message.",
    starter: String.raw`import argparse
import json
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# Features are weekly sessions and support tickets.
X = [[9, 0], [8, 0], [6, 1], [5, 0], [2, 3], [1, 4], [3, 3], [2, 2]]
y = [0, 0, 0, 0, 1, 1, 1, 1]`,
    solution: String.raw`parser = argparse.ArgumentParser()
parser.add_argument("--sessions", type=int, default=9)
parser.add_argument("--tickets", type=int, default=0)
args = parser.parse_args()
if args.sessions < 0 or args.tickets < 0:
    parser.error("sessions and tickets must be nonnegative")

model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)
risk = float(model.predict_proba([[args.sessions, args.tickets]])[0, 1])
assert 0 <= risk <= 1
print(json.dumps({"risk": round(risk, 3)}))`,
  },
];
