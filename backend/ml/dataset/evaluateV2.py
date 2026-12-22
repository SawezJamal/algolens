import json
import time
from pathlib import Path

import numpy as np

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score
)

DATASET_DIR = Path(__file__).resolve().parent
DATASET_PATH = DATASET_DIR / "training_data_v2.json"
REPORT_PATH = DATASET_DIR / "preliminary_evaluation.json"

with DATASET_PATH.open("r", encoding="utf-8-sig") as f:
    data = json.load(f)

samples = data["samples"]
feature_names = data["featureNames"]

X = np.asarray(
    [s["featureVector"] for s in samples],
    dtype=float
)

y = np.asarray(
    [s["label"] for s in samples],
    dtype=int
)

groups = np.asarray(
    [s["group"] for s in samples]
)

labels = np.arange(10)

class_names = [
    next(
        s["className"]
        for s in samples
        if s["label"] == label
    )
    for label in labels
]

start_time = time.time()

print("=" * 65)
print("ALGOLENS V2 - PRELIMINARY MODEL EVALUATION")
print("=" * 65)

print("Samples:", len(X))
print("Features:", X.shape[1])
print("Groups:", len(set(groups)))
print("Classes:", len(set(y)))

assert X.shape[1] == 46
assert np.isfinite(X).all()
assert set(y) == set(labels)

# Find a valid group-aware split.
# Selection is based only on class coverage and leakage,
# never on model accuracy.

selected_splits = None
selected_seed = None

for seed in range(42, 1042):

    splitter = StratifiedGroupKFold(
        n_splits=3,
        shuffle=True,
        random_state=seed
    )

    splits = list(splitter.split(X, y, groups))
    valid = True

    for train_idx, test_idx in splits:

        if set(y[train_idx]) != set(labels):
            valid = False
            break

        if set(y[test_idx]) != set(labels):
            valid = False
            break

        train_groups = set(groups[train_idx])
        test_groups = set(groups[test_idx])

        if train_groups & test_groups:
            valid = False
            break

        train_vectors = {
            tuple(row) for row in X[train_idx]
        }

        test_vectors = {
            tuple(row) for row in X[test_idx]
        }

        if train_vectors & test_vectors:
            valid = False
            break

    if valid:
        selected_splits = splits
        selected_seed = seed
        break

if selected_splits is None:
    raise RuntimeError(
        "No valid three-fold split found. "
        "Additional problem families may be required."
    )

print("\nValid split found.")
print("Split random state:", selected_seed)
print("Group leakage: NONE")
print("Exact feature-vector leakage: NONE")

predictions = np.full(len(y), -1, dtype=int)

probabilities = np.zeros(
    (len(y), len(labels)),
    dtype=float
)

fold_assignments = np.zeros(len(y), dtype=int)

fold_results = []
feature_importances = []

for fold, (train_idx, test_idx) in enumerate(
    selected_splits, 1
):

    print("\n" + "=" * 65)
    print("FOLD", fold)
    print("=" * 65)

    print("Training samples:", len(train_idx))
    print("Validation samples:", len(test_idx))

    print(
        "Training groups:",
        len(set(groups[train_idx]))
    )

    print(
        "Validation groups:",
        len(set(groups[test_idx]))
    )

    print(
        "Training class counts:",
        np.bincount(
            y[train_idx],
            minlength=10
        ).tolist()
    )

    print(
        "Validation class counts:",
        np.bincount(
            y[test_idx],
            minlength=10
        ).tolist()
    )

    model = RandomForestClassifier(
        n_estimators=300,
        max_depth=10,
        min_samples_leaf=1,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )

    model.fit(X[train_idx], y[train_idx])

    fold_predictions = model.predict(
        X[test_idx]
    )

    fold_probabilities = model.predict_proba(
        X[test_idx]
    )

    predictions[test_idx] = fold_predictions

    probabilities[
        np.ix_(test_idx, model.classes_)
    ] = fold_probabilities

    fold_assignments[test_idx] = fold

    feature_importances.append(
        model.feature_importances_
    )

    accuracy = accuracy_score(
        y[test_idx],
        fold_predictions
    )

    macro_f1 = f1_score(
        y[test_idx],
        fold_predictions,
        labels=labels,
        average="macro",
        zero_division=0
    )

    print(f"Accuracy: {accuracy * 100:.2f}%")
    print(f"Macro F1: {macro_f1:.4f}")

    fold_results.append({
        "fold": fold,
        "trainingSamples": len(train_idx),
        "validationSamples": len(test_idx),
        "trainingGroups": len(set(groups[train_idx])),
        "validationGroups": len(set(groups[test_idx])),
        "accuracy": float(accuracy),
        "macroF1": float(macro_f1)
    })

assert np.all(predictions >= 0)
assert np.all(fold_assignments > 0)

correct = predictions == y
confidence = probabilities.max(axis=1)

overall_accuracy = accuracy_score(y, predictions)

macro_precision = precision_score(
    y,
    predictions,
    labels=labels,
    average="macro",
    zero_division=0
)

macro_recall = recall_score(
    y,
    predictions,
    labels=labels,
    average="macro",
    zero_division=0
)

macro_f1 = f1_score(
    y,
    predictions,
    labels=labels,
    average="macro",
    zero_division=0
)

weighted_f1 = f1_score(
    y,
    predictions,
    average="weighted",
    zero_division=0
)

efficient_mask = y == 0

efficient_recall = np.mean(
    predictions[efficient_mask] == 0
)

efficient_false_positive_rate = (
    1 - efficient_recall
)

print("\n" + "=" * 65)
print("OVERALL OUT-OF-FOLD EVALUATION")
print("=" * 65)

print(
    "Correct predictions:",
    int(correct.sum()),
    "/",
    len(y)
)

print(
    f"Overall accuracy: "
    f"{overall_accuracy * 100:.2f}%"
)

print(f"Macro precision: {macro_precision:.4f}")
print(f"Macro recall: {macro_recall:.4f}")
print(f"Macro F1: {macro_f1:.4f}")
print(f"Weighted F1: {weighted_f1:.4f}")

print(
    f"Efficient code recall: "
    f"{efficient_recall * 100:.2f}%"
)

print(
    f"Efficient code false positive rate: "
    f"{efficient_false_positive_rate * 100:.2f}%"
)

print(
    f"Mean prediction confidence: "
    f"{confidence.mean() * 100:.2f}%"
)

if correct.any():
    print(
        f"Mean correct prediction confidence: "
        f"{confidence[correct].mean() * 100:.2f}%"
    )

if (~correct).any():
    print(
        f"Mean incorrect prediction confidence: "
        f"{confidence[~correct].mean() * 100:.2f}%"
    )

print("\nCLASSIFICATION REPORT")

print(
    classification_report(
        y,
        predictions,
        labels=labels,
        target_names=class_names,
        zero_division=0,
        digits=4
    )
)

matrix = confusion_matrix(
    y,
    predictions,
    labels=labels
)

print("CONFUSION MATRIX")
print("Rows = actual, Columns = predicted")
print(matrix)

print("\n" + "=" * 65)
print("MISCLASSIFIED SAMPLES")
print("=" * 65)

errors = []
sample_results = []

for i, sample in enumerate(samples):

    result = {
        "id": sample["id"],
        "problem": sample["problem"],
        "group": sample["group"],
        "approach": sample["approach"],
        "fold": int(fold_assignments[i]),
        "actualLabel": int(y[i]),
        "predictedLabel": int(predictions[i]),
        "actualClass": class_names[y[i]],
        "predictedClass": class_names[predictions[i]],
        "confidence": float(confidence[i] * 100),
        "correct": bool(correct[i]),
        "probabilities": probabilities[i].tolist()
    }

    sample_results.append(result)

    if not correct[i]:

        errors.append(result)

        print(
            f"\n{sample['id']} | "
            f"{sample['problem']}"
        )

        print(
            "Actual:",
            class_names[y[i]]
        )

        print(
            "Predicted:",
            class_names[predictions[i]]
        )

        print(
            f"Confidence: "
            f"{confidence[i] * 100:.2f}%"
        )

mean_importance = np.mean(
    feature_importances,
    axis=0
)

ranked_features = sorted(
    zip(feature_names, mean_importance),
    key=lambda item: item[1],
    reverse=True
)

print("\n" + "=" * 65)
print("TOP 15 FEATURE IMPORTANCES")
print("=" * 65)

for name, importance in ranked_features[:15]:
    print(f"{name:35} {importance:.6f}")

report = {
    "evaluationType": "preliminary-group-aware",
    "totalSamples": len(y),
    "featureCount": X.shape[1],
    "groupCount": len(set(groups)),
    "splitSeed": selected_seed,
    "foldResults": fold_results,
    "accuracy": float(overall_accuracy),
    "macroPrecision": float(macro_precision),
    "macroRecall": float(macro_recall),
    "macroF1": float(macro_f1),
    "weightedF1": float(weighted_f1),
    "efficientRecall": float(efficient_recall),
    "efficientFalsePositiveRate": float(
        efficient_false_positive_rate
    ),
    "meanConfidence": float(confidence.mean()),
    "confusionMatrix": matrix.tolist(),
    "classificationReport": classification_report(
        y,
        predictions,
        labels=labels,
        target_names=class_names,
        output_dict=True,
        zero_division=0
    ),
    "misclassifiedSamples": errors,
    "sampleResults": sample_results,
    "featureImportances": {
        name: float(value)
        for name, value in ranked_features
    }
}

with REPORT_PATH.open("w", encoding="utf-8") as f:
    json.dump(report, f, indent=2)

print("\n" + "=" * 65)
print("EVALUATION COMPLETE")
print("=" * 65)

print(
    "Elapsed time:",
    round(time.time() - start_time, 2),
    "seconds"
)

print("Report saved:", REPORT_PATH)
print("No model files were created or overwritten.")
