import json
from pathlib import Path

import numpy as np

from sklearn.ensemble import (
    RandomForestClassifier,
    ExtraTreesClassifier,
    GradientBoostingClassifier,
    HistGradientBoostingClassifier
)

from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from sklearn.model_selection import StratifiedGroupKFold

from sklearn.metrics import (
    accuracy_score,
    f1_score,
    confusion_matrix,
    log_loss
)

from sklearn.utils.class_weight import compute_sample_weight

DIR = Path(__file__).resolve().parent

data = json.loads(
    (DIR / "training_data_v5.json").read_text(
        encoding="utf-8-sig"
    )
)

samples = data["samples"]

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

assert X.shape == (184, 73)
assert np.isfinite(X).all()

splitter = StratifiedGroupKFold(
    n_splits=3,
    shuffle=True,
    random_state=42
)

splits = list(splitter.split(X, y, groups))

tested = []

for train, test in splits:
    assert set(y[train]) == set(labels)
    assert set(y[test]) == set(labels)

    assert not (
        set(groups[train]) &
        set(groups[test])
    )

    assert not (
        {tuple(v) for v in X[train]} &
        {tuple(v) for v in X[test]}
    )

    tested.extend(test.tolist())

assert sorted(tested) == list(range(184))

def make_model(name):

    if name == "Random Forest":
        return RandomForestClassifier(
            n_estimators=300,
            max_depth=10,
            min_samples_leaf=1,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )

    if name == "Extra Trees":
        return ExtraTreesClassifier(
            n_estimators=300,
            max_depth=10,
            min_samples_leaf=1,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )

    if name == "SVM":
        return make_pipeline(
            StandardScaler(),
            SVC(
                C=2.0,
                kernel="rbf",
                gamma="scale",
                class_weight="balanced",
                probability=True,
                random_state=42
            )
        )

    if name == "Logistic Regression":
        return make_pipeline(
            StandardScaler(),
            LogisticRegression(
                C=1.0,
                class_weight="balanced",
                max_iter=3000,
                random_state=42
            )
        )

    if name == "Gradient Boosting":
        return GradientBoostingClassifier(
            n_estimators=150,
            learning_rate=0.05,
            max_depth=3,
            random_state=42
        )

    if name == "Histogram Gradient Boosting":
        return HistGradientBoostingClassifier(
            max_iter=150,
            learning_rate=0.05,
            max_leaf_nodes=15,
            min_samples_leaf=5,
            l2_regularization=1.0,
            early_stopping=False,
            class_weight="balanced",
            random_state=42
        )

    raise ValueError(name)


def fit_model(name, X_train, y_train):

    model = make_model(name)

    if name == "Gradient Boosting":
        weights = compute_sample_weight(
            class_weight="balanced",
            y=y_train
        )

        model.fit(
            X_train,
            y_train,
            sample_weight=weights
        )

    else:
        model.fit(X_train, y_train)

    return model


algorithms = [
    "Random Forest",
    "Extra Trees",
    "SVM",
    "Logistic Regression",
    "Gradient Boosting",
    "Histogram Gradient Boosting"
]


from itertools import product

C_VALUES = [
    0.01, 0.03, 0.1, 0.3,
    1.0, 3.0, 10.0, 30.0
]

THRESHOLDS = [
    0.40, 0.45, 0.50, 0.55, 0.60
]

stage1_cache = {}
stage2_cache = {}

print("=" * 70)
print("TARGETED MIXED MODEL TUNING")
print("=" * 70)

for fold, (train, test) in enumerate(splits, 1):

    print(f"\nTraining fold {fold}", flush=True)

    binary_y = (y[train] != 0).astype(int)

    inefficient = train[y[train] != 0]

    stage2 = fit_model(
        "Gradient Boosting",
        X[inefficient],
        y[inefficient]
    )

    stage2_cache[fold] = {
        "predictions": stage2.predict(X[test]),
        "probabilities": stage2.predict_proba(X[test]),
        "classes": stage2.classes_
    }

    for C in C_VALUES:

        stage1 = make_pipeline(
            StandardScaler(),
            LogisticRegression(
                C=C,
                class_weight="balanced",
                max_iter=3000,
                random_state=42
            )
        )

        stage1.fit(X[train], binary_y)

        stage1_cache[(fold, C)] = {
            "probabilities": stage1.predict_proba(
                X[test]
            ),
            "predictions": stage1.predict(X[test])
        }

        print(f"  Logistic C={C}: trained")

reports = {}

for C, threshold in product(C_VALUES, THRESHOLDS):

    name = f"C={C:g}, threshold={threshold:.2f}"

    predictions = np.full(len(y), -1)
    probabilities = np.zeros((len(y), 10))

    fold_scores = []

    for fold, (train, test) in enumerate(splits, 1):

        a = stage1_cache[(fold, C)]
        b = stage2_cache[fold]

        p1 = a["probabilities"]
        p2 = b["probabilities"]

        combined = np.zeros((len(test), 10))

        combined[:, 0] = p1[:, 0]

        combined[:, b["classes"]] = (
            p1[:, 1, None] * p2
        )

        pred = np.zeros(len(test), dtype=int)

        if threshold == 0.50:
            needs_optimization = (
                a["predictions"] == 1
            )
        else:
            needs_optimization = (
                p1[:, 1] > threshold
            )

        pred[needs_optimization] = (
            b["predictions"][needs_optimization]
        )

        predictions[test] = pred
        probabilities[test] = combined

        fold_scores.append(
            float(accuracy_score(y[test], pred))
        )

    assert np.all(predictions >= 0)
    assert np.isfinite(probabilities).all()

    assert np.allclose(
        probabilities.sum(axis=1), 1.0
    )

    correct = int(np.sum(y == predictions))

    accuracy = accuracy_score(y, predictions)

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
        labels=labels,
        average="weighted",
        zero_division=0
    )

    efficient_recall = np.mean(
        predictions[y == 0] == 0
    )

    optimization_recall = np.mean(
        predictions[y != 0] != 0
    )

    category_accuracy = np.mean(
        predictions[y != 0] == y[y != 0]
    )

    confidence = probabilities[
        np.arange(len(y)),
        predictions
    ]

    matrix = confusion_matrix(
        y, predictions, labels=labels
    )

    recalls = (
        matrix.diagonal() /
        matrix.sum(axis=1)
    )

    loss = log_loss(
        y, probabilities, labels=labels
    )

    false_positives = int(
        np.sum((y == 0) & (predictions != 0))
    )

    false_negatives = int(
        np.sum((y != 0) & (predictions == 0))
    )

    category_errors = int(
        np.sum(
            (y != 0) &
            (predictions != 0) &
            (predictions != y)
        )
    )

    assert (
        false_positives +
        false_negatives +
        category_errors
    ) == len(y) - correct

    reports[name] = {
        "stage1": "Logistic Regression",
        "stage2": "Gradient Boosting",
        "C": C,
        "threshold": threshold,
        "correct": correct,
        "accuracy": float(accuracy),
        "macroF1": float(macro_f1),
        "weightedF1": float(weighted_f1),
        "efficientRecall": float(efficient_recall),
        "falsePositiveRate": float(1-efficient_recall),
        "optimizationRecall": float(optimization_recall),
        "optimizationCategoryAccuracy": float(category_accuracy),
        "meanConfidence": float(confidence.mean()),
        "logLoss": float(loss),
        "falsePositives": false_positives,
        "falseNegatives": false_negatives,
        "categoryErrors": category_errors,
        "foldAccuracies": fold_scores,
        "classRecalls": recalls.tolist(),
        "confusionMatrix": matrix.tolist(),
        "errors": [
            {
                "id": samples[i]["id"],
                "problem": samples[i]["problem"],
                "actual": int(y[i]),
                "predicted": int(predictions[i]),
                "confidence": float(confidence[i]*100)
            }
            for i in range(len(y))
            if predictions[i] != y[i]
        ]
    }

    print(
        f"{name:30} "
        f"{accuracy*100:6.2f}% "
        f"({correct}/184)"
    )

previous = json.loads(
    (DIR / "mixed_model_comparison_v5.json")
    .read_text(encoding="utf-8-sig")
)

old = previous[
    "Logistic Regression -> Gradient Boosting"
]

baseline = reports["C=1, threshold=0.50"]

assert baseline["correct"] == 164

assert (
    baseline["confusionMatrix"] ==
    old["confusionMatrix"]
)

assert np.isclose(
    baseline["macroF1"],
    old["macroF1"]
)

assert np.isclose(
    baseline["logLoss"],
    old["logLoss"]
)

assert len(reports) == 40

ranked = sorted(
    reports.items(),
    key=lambda item: (
        item[1]["accuracy"],
        item[1]["macroF1"],
        -item[1]["logLoss"]
    ),
    reverse=True
)

print("\n" + "=" * 115)
print("HYPERPARAMETER TUNING LEADERBOARD")
print("=" * 115)

print(
    f"{'Configuration':30}"
    f"{'Accuracy':>10}"
    f"{'Macro F1':>10}"
    f"{'Eff Rec':>10}"
    f"{'Opt Rec':>10}"
    f"{'Conf':>10}"
    f"{'Log Loss':>10}"
    f"{'FP':>5}"
    f"{'FN':>5}"
)

for name, r in ranked:

    print(
        f"{name:30}"
        f"{r['accuracy']*100:9.2f}%"
        f"{r['macroF1']:10.4f}"
        f"{r['efficientRecall']*100:9.2f}%"
        f"{r['optimizationRecall']*100:9.2f}%"
        f"{r['meanConfidence']*100:9.2f}%"
        f"{r['logLoss']:10.4f}"
        f"{r['falsePositives']:5}"
        f"{r['falseNegatives']:5}"
    )

best_name, best = ranked[0]

print("\nBEST DEVELOPMENT CONFIGURATION")
print("Configuration:", best_name)
print("Correct:", best["correct"], "/184")
print(f"Accuracy: {best['accuracy']*100:.2f}%")
print(f"Macro F1: {best['macroF1']:.4f}")
print(f"Mean confidence: {best['meanConfidence']*100:.2f}%")
print(f"Log loss: {best['logLoss']:.4f}")

print("False positives:", best["falsePositives"])
print("False negatives:", best["falseNegatives"])
print("Category errors:", best["categoryErrors"])

print(
    "Remaining predictions to 90%:",
    max(0, 166-best["correct"])
)

print("\nFold accuracies:")

for i, score in enumerate(
    best["foldAccuracies"], 1
):
    print(f"Fold {i}: {score*100:.2f}%")

print("\nBest model class recalls:")

for i, recall in enumerate(best["classRecalls"]):
    print(f"Class {i}: {recall*100:.2f}%")

print("\nBest model confusion matrix:")
print(np.asarray(best["confusionMatrix"]))

output = DIR / "tuned_mixed_model_comparison_v5.json"

output.write_text(
    json.dumps(reports, indent=2),
    encoding="utf-8"
)

print("\nBaseline reproduction: PASS")
print("Configurations evaluated:", len(reports))
print("Report saved:", output)
print("No production model files modified.")
