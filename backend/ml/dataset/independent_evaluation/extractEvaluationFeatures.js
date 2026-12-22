const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const assert = require("assert");

const dir = __dirname;
const mlDir = path.resolve(dir, "../..");
const datasetDir = path.resolve(dir, "..");

function readJSON(file) {
    return JSON.parse(
        fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")
    );
}

function sha256(file) {
    return crypto
        .createHash("sha256")
        .update(fs.readFileSync(file))
        .digest("hex");
}

const evaluationPath = path.join(
    dir, "frozen_evaluation_samples.json"
);

const manifest = readJSON(
    path.join(dir, "frozen_evaluation_manifest.json")
);

const configPath = path.join(
    datasetDir, "frozen_model_config_v5.json"
);

const trainingPath = path.join(
    datasetDir, "training_data_v5.json"
);

const v1Path = path.join(
    mlDir, "featureExtractor.js"
);

const v5Path = path.join(
    mlDir, "featureExtractorV5.js"
);

assert.strictEqual(
    sha256(evaluationPath),
    manifest.evaluationDatasetSHA256
);

assert.strictEqual(
    sha256(trainingPath),
    manifest.trainingDatasetSHA256
);

assert.strictEqual(
    sha256(v5Path),
    manifest.featureExtractorSHA256
);

assert.strictEqual(
    sha256(configPath),
    manifest.frozenModelConfigSHA256
);

const config = readJSON(configPath);
const evaluation = readJSON(evaluationPath);
const training = readJSON(trainingPath);

const v1 = require(v1Path);
const v5 = require(v5Path);

assert.strictEqual(evaluation.samples.length, 60);
assert.strictEqual(training.samples.length, 184);

assert.strictEqual(v1.FEATURE_NAMES.length, 46);
assert.strictEqual(v5.FEATURE_NAMES.length, 73);

assert.deepStrictEqual(
    v5.FEATURE_NAMES,
    config.featureNames
);

assert.deepStrictEqual(
    v5.FEATURE_NAMES,
    training.featureNames
);

function validateFeatures(named, names, id) {

    assert.strictEqual(
        Object.keys(named).length,
        names.length,
        `Feature count mismatch: ${id}`
    );

    return names.map(name => {

        assert(
            Object.prototype.hasOwnProperty.call(named, name),
            `Missing feature ${name}: ${id}`
        );

        const value = named[name];

        assert(
            typeof value === "number" &&
            Number.isFinite(value),
            `Invalid feature ${name}: ${id}`
        );

        return value;
    });
}

const results = [];

for (const sample of evaluation.samples) {

    // V1 receives production-style problem metadata.
    const contextV1 = {
        title: sample.problem,
        description: sample.problemContext,
        categories: [],
        tags: []
    };

    // V5 receives the same context format used in training.
    const contextV5 = sample.problemContext;

    const namedV1 = v1.extractNamedFeatures(
        sample.code,
        contextV1
    );

    const namedV5 = v5.extractNamedFeatures(
        sample.code,
        contextV5
    );

    const vectorV1 = validateFeatures(
        namedV1,
        v1.FEATURE_NAMES,
        sample.id
    );

    const vectorV5 = validateFeatures(
        namedV5,
        v5.FEATURE_NAMES,
        sample.id
    );

    results.push({
        id: sample.id,
        problem: sample.problem,
        group: sample.group,
        label: sample.label,
        approach: sample.approach,
        featuresV1: namedV1,
        featureVectorV1: vectorV1,
        featuresV5: namedV5,
        featureVectorV5: vectorV5
    });

    console.log(
        sample.id.padEnd(22),
        "V1: 46",
        "V5: 73",
        "PASS"
    );
}

// Audit exact feature-vector collisions.

const trainingVectors = new Set(
    training.samples.map(
        s => JSON.stringify(s.featureVector)
    )
);

const overlaps = results.filter(
    s => trainingVectors.has(
        JSON.stringify(s.featureVectorV5)
    )
);

function auditVectors(key) {

    const clusters = new Map();

    for (const sample of results) {

        const vector = JSON.stringify(sample[key]);

        if (!clusters.has(vector)) {
            clusters.set(vector, []);
        }

        clusters.get(vector).push(sample);
    }

    const duplicates = [...clusters.values()]
        .filter(cluster => cluster.length > 1);

    const conflicts = duplicates.filter(
        cluster =>
            new Set(cluster.map(s => s.label)).size > 1
    );

    return {
        uniqueVectors: clusters.size,
        duplicateClusters: duplicates.length,
        conflictingClusters: conflicts.length,
        conflicts: conflicts.map(cluster =>
            cluster.map(s => ({
                id: s.id,
                problem: s.problem,
                label: s.label
            }))
        )
    };
}

const auditV1 = auditVectors("featureVectorV1");
const auditV5 = auditVectors("featureVectorV5");

const output = {
    status: "evaluation_features_extracted",
    totalSamples: results.length,
    featureNamesV1: v1.FEATURE_NAMES,
    featureNamesV5: v5.FEATURE_NAMES,
    featureCountV1: 46,
    featureCountV5: 73,
    integrity: {
        evaluationDatasetSHA256: sha256(evaluationPath),
        trainingDatasetSHA256: sha256(trainingPath),
        extractorV1SHA256: sha256(v1Path),
        extractorV5SHA256: sha256(v5Path),
        frozenModelConfigSHA256: sha256(configPath)
    },
    audit: {
        v1: auditV1,
        v5: auditV5,
        exactV5TrainingVectorOverlaps: overlaps.map(s => ({
            id: s.id,
            problem: s.problem,
            label: s.label
        }))
    },
    samples: results
};

const outputPath = path.join(
    dir, "evaluation_features.json"
);

assert(
    !fs.existsSync(outputPath),
    "Evaluation feature file already exists"
);

fs.writeFileSync(
    outputPath,
    JSON.stringify(output, null, 2),
    "utf8"
);

console.log("\n========================================");
console.log("EVALUATION FEATURE EXTRACTION SUMMARY");
console.log("========================================");

console.log("Evaluation samples:", results.length);
console.log("V1 feature count:", v1.FEATURE_NAMES.length);
console.log("V5 feature count:", v5.FEATURE_NAMES.length);

console.log("\nV1 vector audit:");
console.log(JSON.stringify(auditV1, null, 2));

console.log("\nV5 vector audit:");
console.log(JSON.stringify(auditV5, null, 2));

console.log(
    "\nExact V5 training vector overlaps:",
    overlaps.length
);

for (const sample of overlaps) {
    console.log(
        sample.id,
        sample.problem,
        "Label:", sample.label
    );
}

console.log("\nFrozen dataset integrity: PASS");
console.log("Frozen extractor integrity: PASS");
console.log("Frozen model configuration integrity: PASS");

console.log("Output:", outputPath);
console.log("Feature file SHA256:", sha256(outputPath));

console.log("Training dataset unchanged.");
console.log("Production model unchanged.");
console.log("No model predictions performed.");

console.log("EVALUATION FEATURE EXTRACTION: PASS");
