import json
import hashlib
import joblib
import numpy as np
import sklearn

from pathlib import Path
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.utils.class_weight import compute_sample_weight

ML = Path(__file__).resolve().parent
DATASET = ML / "dataset"

def load(path):
    return json.loads(
        path.read_text(encoding="utf-8-sig")
    )

def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

training_path = DATASET / "training_data_v5.json"
config_path = DATASET / "frozen_model_config_v5.json"
extractor_path = ML / "featureExtractorV5.js"

original_path = ML / "efficiency_model.pkl"
output_path = ML / "efficiency_model_v2.pkl"

assert not output_path.exists(), "V2 model already exists."

original_hash = sha256(original_path)

training = load(training_path)
config = load(config_path)

assert sha256(training_path) == config["integrity"]["datasetSHA256"]

assert sha256(extractor_path) == config["integrity"]["extractorSHA256"]

assert training["featureNames"] == config["featureNames"]

X = np.array([
    s["featureVector"]
    for s in training["samples"]
], dtype=float)

y = np.array([
    s["label"]
    for s in training["samples"]
], dtype=int)

assert X.shape == (184, 73)

s1 = config["stage1"]
s2 = config["stage2"]

print("=" * 65)
print("ALGOLENS V2 MODEL TRAINING")
print("=" * 65)

print("Training samples:", len(X))
print("Features:", X.shape[1])
print("Frozen input integrity: PASS")

stage1 = make_pipeline(
    StandardScaler(),
    LogisticRegression(
        C=s1["C"],
        class_weight=s1["class_weight"],
        max_iter=s1["max_iter"],
        random_state=s1["random_state"]
    )
)

stage1.fit(X, (y != 0).astype(int))

print("Stage 1: Logistic Regression trained")

mask = y != 0

stage2 = GradientBoostingClassifier(
    n_estimators=s2["n_estimators"],
    learning_rate=s2["learning_rate"],
    max_depth=s2["max_depth"],
    random_state=s2["random_state"]
)

stage2.fit(
    X[mask],
    y[mask],
    sample_weight=compute_sample_weight(
        "balanced", y[mask]
    )
)

print("Stage 2: Gradient Boosting trained")

assert np.array_equal(stage1.classes_, [0, 1])
assert np.array_equal(stage2.classes_, np.arange(1, 10))

# Verify demo predictions before serialization.

demo = load(DATASET / "demo_benchmark.json")

assert demo["featureNamesV5"] == training["featureNames"]

Xd = np.array([
    s["featureVectorV5"]
    for s in demo["samples"]
], dtype=float)

yd = np.array([
    s["label"]
    for s in demo["samples"]
], dtype=int)

p1 = stage1.predict_proba(Xd)
p2 = stage2.predict_proba(Xd)

pred = np.where(
    p1[:, 1] > s1["threshold"],
    stage2.classes_[np.argmax(p2, axis=1)],
    0
)

prob = np.zeros((len(Xd), 10))

prob[:, 0] = p1[:, 0]
prob[:, 1:] = p1[:, 1, None] * p2

confidence = prob[np.arange(len(pred)), pred]

correct = int((pred == yd).sum())

assert correct == 9, "Demo accuracy reproduction failed."

assert abs(confidence.mean() - 0.9325) < 0.0001, (
    "Demo confidence reproduction failed."
)

print("Demo accuracy:", f"{correct / len(yd):.2%}")
print("Demo mean confidence:", f"{confidence.mean():.2%}")
print("Demo benchmark reproduction: PASS")

bundle = {
    "modelVersion": "2.0",
    "featureExtractorVersion": "5.0",
    "architecture": "Hierarchical Logistic Regression + Gradient Boosting",
    "featureNames": training["featureNames"],
    "featureCount": 73,
    "stage1": stage1,
    "stage2": stage2,
    "threshold": s1["threshold"],
    "thresholdOperator": ">",
    "trainingSamples": len(X),
    "trainingDatasetSHA256": sha256(training_path),
    "featureExtractorSHA256": sha256(extractor_path),
    "frozenModelConfigSHA256": sha256(config_path),
    "scikitLearnVersion": sklearn.__version__,
    "numpyVersion": np.__version__,
    "confidenceCalibrated": False,
    "evaluation": {
        "developmentAccuracy": 167 / 184,
        "heldOutAccuracy": 27 / 60,
        "demoAccuracy": correct / len(yd),
        "demoMeanConfidence": float(confidence.mean())
    }
}

joblib.dump(
    bundle,
    output_path,
    compress=3
)

# Verify the saved artifact.

loaded = joblib.load(output_path)

assert loaded["featureCount"] == 73
assert loaded["featureNames"] == training["featureNames"]

assert np.allclose(
    loaded["stage1"].predict_proba(Xd),
    p1
)

assert np.allclose(
    loaded["stage2"].predict_proba(Xd),
    p2
)

assert sha256(original_path) == original_hash

print("\n" + "=" * 65)
print("MODEL SERIALIZATION SUMMARY")
print("=" * 65)

print("Model version:", loaded["modelVersion"])
print("Feature extractor:", loaded["featureExtractorVersion"])
print("Feature count:", loaded["featureCount"])
print("Training samples:", loaded["trainingSamples"])
print("Model size:", round(output_path.stat().st_size / 1024, 2), "KB")
print("Model SHA256:", sha256(output_path))
print("Model saved:", output_path)

print("Serialization verification: PASS")
print("Original V1 model unchanged.")
print("V2 MODEL SERIALIZATION: PASS")
