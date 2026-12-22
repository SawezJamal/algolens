import json
from pathlib import Path

import numpy as np

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
    confusion_matrix
)

DIR = Path(__file__).resolve().parent

with (DIR / "training_data_v5.json").open(
    encoding="utf-8-sig"
) as f:
    data = json.load(f)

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

names = [
    next(
        s["className"]
        for s in samples
        if s["label"] == i
    )
    for i in labels
]

splitter = StratifiedGroupKFold(
    n_splits=3,
    shuffle=True,
    random_state=42
)

splits = list(
    splitter.split(X, y, groups)
)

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

def make_model(weights="balanced"):
    return RandomForestClassifier(
        n_estimators=300,
        max_depth=10,
        min_samples_leaf=1,
        class_weight=weights,
        random_state=42,
        n_jobs=-1
    )

configurations = [
    "A: Multiclass Balanced",
    "B: Multiclass Unweighted",
    "C: Hierarchical"
]

reports = {}

for config in configurations:

    print("\n" + "=" * 65)
    print(config)
    print("=" * 65)

    predictions = np.full(len(y), -1)
    probabilities = np.zeros((len(y), 10))

    for fold, (train, test) in enumerate(
        splits, 1
    ):

        if config.startswith("C"):

            binary_y = (y[train] != 0).astype(int)

            stage1 = make_model()

            stage1.fit(
                X[train],
                binary_y
            )

            inefficient_train = train[
                y[train] != 0
            ]

            stage2 = make_model()

            stage2.fit(
                X[inefficient_train],
                y[inefficient_train]
            )

            p1 = stage1.predict_proba(
                X[test]
            )

            p2 = stage2.predict_proba(
                X[test]
            )

            combined = np.zeros(
                (len(test), 10)
            )

            combined[:, 0] = p1[:, 0]

            combined[:, stage2.classes_] = (
                p1[:, 1, None] * p2
            )

            pred = np.zeros(
                len(test),
                dtype=int
            )

            needs_optimization = (
                stage1.predict(X[test]) == 1
            )

            if needs_optimization.any():

                pred[needs_optimization] = (
                    stage2.predict(
                        X[test][needs_optimization]
                    )
                )

            probabilities[test] = combined

        else:

            weights = (
                None
                if config.startswith("B")
                else "balanced"
            )

            model = make_model(weights)

            model.fit(
                X[train],
                y[train]
            )

            pred = model.predict(X[test])

            probabilities[
                np.ix_(test, model.classes_)
            ] = model.predict_proba(X[test])

        predictions[test] = pred

        print(
            f"Fold {fold} accuracy: "
            f"{accuracy_score(y[test], pred)*100:.2f}%"
        )

    assert np.all(predictions >= 0)

    assert np.allclose(
        probabilities.sum(axis=1),
        1.0
    )

    accuracy = accuracy_score(
        y, predictions
    )

    macro_f1 = f1_score(
        y,
        predictions,
        labels=labels,
        average="macro",
        zero_division=0
    )

    efficient_recall = np.mean(
        predictions[y == 0] == 0
    )

    optimization_recall = np.mean(
        predictions[y != 0] != 0
    )

    optimization_accuracy = np.mean(
        predictions[y != 0] == y[y != 0]
    )

    confidence = probabilities[
        np.arange(len(y)),
        predictions
    ]

    print("\nOVERALL RESULTS")

    print(
        "Correct:",
        int(np.sum(y == predictions)),
        "/",
        len(y)
    )

    print(
        f"Accuracy: {accuracy*100:.2f}%"
    )

    print(
        f"Macro F1: {macro_f1:.4f}"
    )

    print(
        f"Efficient recall: "
        f"{efficient_recall*100:.2f}%"
    )

    print(
        f"Efficient false positive rate: "
        f"{(1-efficient_recall)*100:.2f}%"
    )

    print(
        f"Optimization detection recall: "
        f"{optimization_recall*100:.2f}%"
    )

    print(
        f"Optimization category accuracy: "
        f"{optimization_accuracy*100:.2f}%"
    )

    print(
        f"Mean assigned-class probability: "
        f"{confidence.mean()*100:.2f}%"
    )

    print("\nCLASSIFICATION REPORT")

    print(classification_report(
        y,
        predictions,
        labels=labels,
        target_names=names,
        zero_division=0,
        digits=4
    ))

    print("CONFUSION MATRIX")

    matrix = confusion_matrix(
        y,
        predictions,
        labels=labels
    )

    print(matrix)

    reports[config] = {
        "accuracy": float(accuracy),
        "macroF1": float(macro_f1),
        "efficientRecall": float(
            efficient_recall
        ),
        "optimizationRecall": float(
            optimization_recall
        ),
        "optimizationCategoryAccuracy": float(
            optimization_accuracy
        ),
        "meanConfidence": float(
            confidence.mean()
        ),
        "confusionMatrix": matrix.tolist(),
        "errors": [
            {
                "id": samples[i]["id"],
                "problem": samples[i]["problem"],
                "actual": names[y[i]],
                "predicted": names[predictions[i]],
                "confidence": float(
                    confidence[i]*100
                )
            }
            for i in range(len(y))
            if predictions[i] != y[i]
        ]
    }

print("\n" + "=" * 90)
print("FINAL MODEL COMPARISON")
print("=" * 90)

print(
    f"{'Model':30}"
    f"{'Accuracy':>12}"
    f"{'Macro F1':>12}"
    f"{'Eff. Recall':>14}"
    f"{'Opt. Recall':>14}"
)

for name, r in reports.items():

    print(
        f"{name:30}"
        f"{r['accuracy']*100:11.2f}%"
        f"{r['macroF1']:12.4f}"
        f"{r['efficientRecall']*100:13.2f}%"
        f"{r['optimizationRecall']*100:13.2f}%"
    )

output = DIR / "model_comparison_v5.json"

with output.open("w", encoding="utf-8") as f:
    json.dump(reports, f, indent=2)

print("\nReport saved:", output)
print("No production model files modified.")



