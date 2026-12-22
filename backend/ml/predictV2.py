import sys
import json
import joblib
import numpy as np

from pathlib import Path

MODEL_PATH = (
    Path(__file__).resolve().parent /
    "efficiency_model_v2.pkl"
)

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


def predict(features):

    bundle = joblib.load(MODEL_PATH)

    names = bundle["featureNames"]

    if not isinstance(features, dict):
        raise ValueError(
            "Expected named feature dictionary"
        )

    missing = [
        name for name in names
        if name not in features
    ]

    extra = [
        name for name in features
        if name not in names
    ]

    if missing or extra:
        raise ValueError(
            f"Feature mismatch. Missing: {missing}; Extra: {extra}"
        )

    X = np.asarray(
        [[features[name] for name in names]],
        dtype=float
    )

    if X.shape != (1, 73):
        raise ValueError("Expected 73 features")

    if not np.isfinite(X).all():
        raise ValueError("Non-finite feature values")

    stage1 = bundle["stage1"]
    stage2 = bundle["stage2"]

    p1 = stage1.predict_proba(X)[0]
    p2 = stage2.predict_proba(X)[0]

    optimization_probability = float(p1[1])

    category_index = int(np.argmax(p2))
    category_class = int(stage2.classes_[category_index])

    category_confidence = float(p2[category_index])

    probabilities = np.zeros(10)

    probabilities[0] = p1[0]
    probabilities[1:] = p1[1] * p2

    if optimization_probability > bundle["threshold"]:
        predicted_class = category_class
    else:
        predicted_class = 0

    confidence = float(
        probabilities[predicted_class] * 100
    )

    return {
        "prediction": CLASS_NAMES[predicted_class],
        "predictionClass": predicted_class,
        "confidence": round(confidence, 2),
        "modelVersion": bundle["modelVersion"],
        "featureExtractorVersion": bundle[
            "featureExtractorVersion"
        ],
        "featureCount": len(names),
        "optimizationProbability": round(
            optimization_probability * 100, 2
        ),
        "efficiencyProbability": round(
            float(p1[0]) * 100, 2
        ),
        "conditionalCategoryConfidence": (
            round(category_confidence * 100, 2)
            if predicted_class != 0
            else None
        ),
        "confidenceCalibrated": False,
        "probabilities": {
            CLASS_NAMES[i]: round(
                float(probabilities[i]) * 100, 2
            )
            for i in range(10)
        }
    }


if __name__ == "__main__":

    try:

        if len(sys.argv) > 1:
            raw = sys.argv[1]
        else:
            raw = sys.stdin.read()

        features = json.loads(raw)

        result = predict(features)

        print(json.dumps(result))

    except Exception as error:

        print(str(error), file=sys.stderr)
        sys.exit(1)
