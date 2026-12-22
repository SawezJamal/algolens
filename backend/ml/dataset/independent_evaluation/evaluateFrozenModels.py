import json
import hashlib
import time
from pathlib import Path

import joblib
import numpy as np
import sklearn

from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.utils.class_weight import compute_sample_weight
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    confusion_matrix,
    log_loss
)

START = time.time()

DIR = Path(__file__).resolve().parent
DATASET = DIR.parent
ML = DATASET.parent

LABELS = np.arange(10)

CLASS_NAMES = [
    "Efficient",
    "Hashing Opportunity",
    "Binary Search Opportunity",
    "Nested Loop Optimization",
    "Sorting Optimization",
    "Dynamic Programming / Memoization",
    "Two Pointer / Sliding Window",
    "Heap Optimization",
    "Graph Traversal",
    "Backtracking / Recursion"
]


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


config_path = DATASET / "frozen_model_config_v5.json"
training_path = DATASET / "training_data_v5.json"

evaluation_path = DIR / "frozen_evaluation_samples.json"
features_path = DIR / "evaluation_features.json"

manifest = read_json(
    DIR / "frozen_evaluation_manifest.json"
)

config = read_json(config_path)
training = read_json(training_path)
evaluation = read_json(evaluation_path)
features = read_json(features_path)

model_path = ML / "efficiency_model.pkl"

original_model_hash = sha256(model_path)

output_path = DIR / "held_out_model_comparison.json"

assert not output_path.exists(), "Evaluation report already exists."

# Verify frozen input integrity.

assert sha256(evaluation_path) == manifest[
    "evaluationDatasetSHA256"
]

assert sha256(training_path) == manifest[
    "trainingDatasetSHA256"
]

assert sha256(config_path) == manifest[
    "frozenModelConfigSHA256"
]

assert sha256(ML / "featureExtractorV5.js") == manifest[
    "featureExtractorSHA256"
]

assert sha256(features_path) == (
    "b9f4f4f427508ab06c301bf3776a59ec6"
    "cfdcde959461c723f7a27fc4b2a3bcf"
)

assert sha256(ML / "featureExtractor.js") == features[
    "integrity"
]["extractorV1SHA256"]

assert len(training["samples"]) == 184
assert len(features["samples"]) == 60

assert features["featureNamesV5"] == training["featureNames"]
assert features["featureNamesV5"] == config["featureNames"]

for original, extracted in zip(
    evaluation["samples"],
    features["samples"]
):
    for key in ["id", "problem", "group", "label"]:
        assert original[key] == extracted[key]

print("=" * 70)
print("FROZEN HELD-OUT MODEL EVALUATION")
print("=" * 70)

print("Python ML environment:")
print("scikit-learn:", sklearn.__version__)
print("NumPy:", np.__version__)

print("Frozen input integrity: PASS")

# Prepare training and held-out matrices.

X_train = np.asarray([
    s["featureVector"]
    for s in training["samples"]
], dtype=float)

y_train = np.asarray([
    s["label"]
    for s in training["samples"]
], dtype=int)

samples = features["samples"]

X_v1 = np.asarray([
    s["featureVectorV1"]
    for s in samples
], dtype=float)

X_v2 = np.asarray([
    s["featureVectorV5"]
    for s in samples
], dtype=float)

y_test = np.asarray([
    s["label"]
    for s in samples
], dtype=int)

assert X_train.shape == (184, 73)
assert X_v1.shape == (60, 46)
assert X_v2.shape == (60, 73)

assert np.isfinite(X_train).all()
assert np.isfinite(X_v1).all()
assert np.isfinite(X_v2).all()

assert np.array_equal(
    np.bincount(y_test, minlength=10),
    [30, 3, 3, 3, 4, 3, 3, 3, 5, 3]
)

print("Training matrix:", X_train.shape)
print("V1 evaluation matrix:", X_v1.shape)
print("V2 evaluation matrix:", X_v2.shape)

# Load the original trusted local V1 model.

print("\nLoading original V1 model...")

v1 = joblib.load(model_path)

assert v1.n_features_in_ == 46
assert np.array_equal(v1.classes_, LABELS)

pred_v1 = np.asarray(v1.predict(X_v1), dtype=int)
prob_v1 = v1.predict_proba(X_v1)

print("V1 predictions generated:", len(pred_v1))

# Train the exact frozen V2 configuration.

print("\nTraining frozen V2 candidate...")

s1 = config["stage1"]
s2 = config["stage2"]

assert s1["algorithm"] == "LogisticRegression"
assert s1["preprocessing"] == "StandardScaler"
assert s1["C"] == 0.3
assert s1["class_weight"] == "balanced"
assert s1["max_iter"] == 3000
assert s1["random_state"] == 42
assert s1["threshold"] == 0.55
assert s1["thresholdOperator"] == ">"

assert s2["algorithm"] == "GradientBoostingClassifier"
assert s2["n_estimators"] == 150
assert s2["learning_rate"] == 0.05
assert s2["max_depth"] == 3
assert s2["random_state"] == 42
assert s2["sample_weight"] == "balanced"

# Stage 1: efficient versus optimization opportunity.

stage1 = make_pipeline(
    StandardScaler(),
    LogisticRegression(
        C=s1["C"],
        class_weight=s1["class_weight"],
        max_iter=s1["max_iter"],
        random_state=s1["random_state"]
    )
)

y_binary = (y_train != 0).astype(int)

stage1.fit(X_train, y_binary)

assert np.array_equal(stage1.classes_, [0, 1])

# Stage 2: optimization category classification.

mask = y_train != 0

stage2 = GradientBoostingClassifier(
    n_estimators=s2["n_estimators"],
    learning_rate=s2["learning_rate"],
    max_depth=s2["max_depth"],
    random_state=s2["random_state"]
)

weights = compute_sample_weight(
    "balanced",
    y_train[mask]
)

stage2.fit(
    X_train[mask],
    y_train[mask],
    sample_weight=weights
)

assert np.array_equal(stage2.classes_, np.arange(1, 10))

print("Stage 1 training samples:", len(X_train))
print("Stage 2 training samples:", int(mask.sum()))

# Hierarchical predictions and joint probabilities.

p1 = stage1.predict_proba(X_v2)
p2 = stage2.predict_proba(X_v2)

pred_v2 = np.where(
    p1[:, 1] > s1["threshold"],
    stage2.classes_[np.argmax(p2, axis=1)],
    0
)

prob_v2 = np.zeros((len(X_v2), 10))

prob_v2[:, 0] = p1[:, 0]
prob_v2[:, 1:] = p1[:, 1, None] * p2

print("V2 predictions generated:", len(pred_v2))

# Calculate metrics consistently for both models.

def evaluate(name, pred, prob):

    assert prob.shape == (60, 10)
    assert np.isfinite(prob).all()
    assert np.all(prob >= 0)
    assert np.allclose(prob.sum(axis=1), 1.0)

    correct = pred == y_test

    confidence = prob[np.arange(len(pred)), pred]

    efficient = y_test == 0
    inefficient = y_test != 0

    fp = efficient & (pred != 0)
    fn = inefficient & (pred == 0)

    category_errors = (
        inefficient &
        (pred != 0) &
        (pred != y_test)
    )

    matrix = confusion_matrix(
        y_test, pred, labels=LABELS
    )

    class_recalls = (
        matrix.diagonal() / matrix.sum(axis=1)
    )

    # Expected calibration error: assigned-class
    # confidence using ten equal-width bins.

    ece = 0.0
    bins = []

    for i in range(10):

        lower = i / 10
        upper = (i + 1) / 10

        selected = (
            (confidence >= lower) &
            (
                (confidence <= upper)
                if i == 9
                else (confidence < upper)
            )
        )

        count = int(selected.sum())

        if count == 0:
            continue

        bin_accuracy = float(correct[selected].mean())
        bin_confidence = float(confidence[selected].mean())

        ece += (
            count / len(pred) *
            abs(bin_accuracy - bin_confidence)
        )

        bins.append({
            "lower": lower,
            "upper": upper,
            "count": count,
            "accuracy": bin_accuracy,
            "meanConfidence": bin_confidence
        })

    predictions = []

    for i, sample in enumerate(samples):

        predictions.append({
            "id": sample["id"],
            "problem": sample["problem"],
            "group": sample["group"],
            "actual": int(y_test[i]),
            "predicted": int(pred[i]),
            "actualClass": CLASS_NAMES[y_test[i]],
            "predictedClass": CLASS_NAMES[pred[i]],
            "confidence": float(confidence[i] * 100),
            "correct": bool(correct[i]),
            "probabilities": prob[i].tolist()
        })

    errors = [
        p for p in predictions
        if not p["correct"]
    ]

    high_confidence = confidence >= 0.9

    report = {
        "model": name,
        "correct": int(correct.sum()),
        "total": len(pred),
        "accuracy": float(accuracy_score(y_test, pred)),
        "macroF1": float(f1_score(
            y_test, pred,
            labels=LABELS,
            average="macro",
            zero_division=0
        )),
        "weightedF1": float(f1_score(
            y_test, pred,
            labels=LABELS,
            average="weighted",
            zero_division=0
        )),
        "efficientRecall": float(
            (pred[efficient] == 0).mean()
        ),
        "optimizationRecall": float(
            (pred[inefficient] != 0).mean()
        ),
        "optimizationCategoryAccuracy": float(
            correct[inefficient].mean()
        ),
        "falsePositives": int(fp.sum()),
        "falseNegatives": int(fn.sum()),
        "categoryErrors": int(category_errors.sum()),
        "meanConfidence": float(confidence.mean()),
        "meanCorrectConfidence": (
            float(confidence[correct].mean())
            if correct.any() else None
        ),
        "meanIncorrectConfidence": (
            float(confidence[~correct].mean())
            if (~correct).any() else None
        ),
        "highConfidencePredictions": int(
            high_confidence.sum()
        ),
        "highConfidenceAccuracy": (
            float(correct[high_confidence].mean())
            if high_confidence.any() else None
        ),
        "logLoss": float(log_loss(
            y_test, prob, labels=LABELS
        )),
        "expectedCalibrationError": float(ece),
        "calibrationBins": bins,
        "classRecalls": class_recalls.tolist(),
        "confusionMatrix": matrix.tolist(),
        "predictions": predictions,
        "errors": errors
    }

    return report


r1 = evaluate("V1 Production", pred_v1, prob_v1)
r2 = evaluate("V2 Frozen Candidate", pred_v2, prob_v2)

# Print side-by-side comparison.

print("\n" + "=" * 78)
print("HELD-OUT MODEL COMPARISON")
print("=" * 78)

print(f"{'Metric':36s} {'V1':>16s} {'V2':>16s}")
print("-" * 78)

print(
    f"{'Correct predictions':36s}"
    f"{r1['correct']:>13d}/60"
    f"{r2['correct']:>13d}/60"
)

percentage_metrics = [
    ("Accuracy", "accuracy"),
    ("Efficient recall", "efficientRecall"),
    ("Optimization detection recall", "optimizationRecall"),
    ("Optimization category accuracy", "optimizationCategoryAccuracy"),
    ("Mean assigned confidence", "meanConfidence"),
    ("Mean correct confidence", "meanCorrectConfidence"),
    ("Mean incorrect confidence", "meanIncorrectConfidence"),
    ("High confidence accuracy", "highConfidenceAccuracy"),
    ("Expected calibration error", "expectedCalibrationError")
]


def percentage(value):
    return "N/A" if value is None else f"{value*100:.2f}%"


for title, key in percentage_metrics:

    print(
        f"{title:36s}"
        f"{percentage(r1[key]):>16s}"
        f"{percentage(r2[key]):>16s}"
    )

for title, key in [
    ("Macro F1", "macroF1"),
    ("Weighted F1", "weightedF1"),
    ("Log loss", "logLoss")
]:

    print(
        f"{title:36s}"
        f"{r1[key]:16.4f}"
        f"{r2[key]:16.4f}"
    )

for title, key in [
    ("False positives", "falsePositives"),
    ("False negatives", "falseNegatives"),
    ("Incorrect optimization categories", "categoryErrors"),
    ("Predictions with >=90% confidence", "highConfidencePredictions")
]:

    print(
        f"{title:36s}"
        f"{r1[key]:16d}"
        f"{r2[key]:16d}"
    )

print("\n" + "=" * 78)
print("PER-CLASS RECALL")
print("=" * 78)

for i, name in enumerate(CLASS_NAMES):

    print(
        f"{name:36s}"
        f"{percentage(r1['classRecalls'][i]):>16s}"
        f"{percentage(r2['classRecalls'][i]):>16s}"
    )

print("\nV1 confusion matrix:")
print(np.asarray(r1["confusionMatrix"]))

print("\nV2 confusion matrix:")
print(np.asarray(r2["confusionMatrix"]))

print("\n" + "=" * 78)
print("V2 INCORRECT PREDICTIONS")
print("=" * 78)

for error in r2["errors"]:

    print(
        error["id"],
        "|", error["problem"],
        "| Actual:", error["actualClass"],
        "| Predicted:", error["predictedClass"],
        "| Confidence:",
        f"{error['confidence']:.2f}%"
    )

# Paired comparison on identical evaluation samples.

correct_v1 = pred_v1 == y_test
correct_v2 = pred_v2 == y_test

paired = {
    "bothCorrect": int(
        (correct_v1 & correct_v2).sum()
    ),
    "onlyV1Correct": int(
        (correct_v1 & ~correct_v2).sum()
    ),
    "onlyV2Correct": int(
        (~correct_v1 & correct_v2).sum()
    ),
    "bothIncorrect": int(
        (~correct_v1 & ~correct_v2).sum()
    )
}

print("\nPAIRED MODEL COMPARISON")

for key, value in paired.items():
    print(key + ":", value)

delta = (r2["accuracy"] - r1["accuracy"]) * 100

print(
    "Accuracy improvement:",
    f"{delta:+.2f} percentage points"
)

print(
    "V2 held-out 90% accuracy target:",
    "ACHIEVED" if r2["accuracy"] >= 0.9
    else "NOT ACHIEVED"
)

# Confirm no production or frozen input files changed.

assert sha256(model_path) == original_model_hash

assert sha256(training_path) == manifest[
    "trainingDatasetSHA256"
]

assert sha256(evaluation_path) == manifest[
    "evaluationDatasetSHA256"
]

assert sha256(config_path) == manifest[
    "frozenModelConfigSHA256"
]

report = {
    "evaluationType": "manually_authored_held_out",
    "trainingSamplesV2": 184,
    "evaluationSamples": 60,
    "evaluationProblems": 30,
    "evaluationGroups": 26,
    "evaluationDatasetSHA256": sha256(evaluation_path),
    "evaluationFeaturesSHA256": sha256(features_path),
    "frozenModelConfigSHA256": sha256(config_path),
    "originalModelSHA256": original_model_hash,
    "environment": {
        "scikitLearn": sklearn.__version__,
        "numpy": np.__version__
    },
    "v1": r1,
    "v2": r2,
    "pairedComparison": paired,
    "accuracyImprovementPercentagePoints": delta,
    "limitations": [
        "Manually authored held-out benchmark",
        "Small per-class sample counts",
        "Exact overlap checks do not prove semantic independence",
        "V1 training provenance is not fully verified",
        "Efficient labels represent selected improved approaches",
        "V1 and V2 use their respective context formats",
        "Calibration metrics are descriptive on this small dataset"
    ]
}

output_path.write_text(
    json.dumps(report, indent=2),
    encoding="utf-8"
)

print("\nReport saved:", output_path)
print("Elapsed time:", round(time.time() - START, 2), "seconds")

print("Frozen training dataset unchanged.")
print("Frozen evaluation dataset unchanged.")
print("Production model unchanged.")
print("No candidate model serialized.")
print("HELD-OUT MODEL EVALUATION: COMPLETE")
