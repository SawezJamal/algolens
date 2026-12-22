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

function normalize(value) {
    return String(value).trim().toLowerCase();
}

const trainingPath = path.join(
    datasetDir, "code_samples.json"
);

const trainingDataPath = path.join(
    datasetDir, "training_data_v5.json"
);

const extractorPath = path.join(
    mlDir, "featureExtractorV5.js"
);

const configPath = path.join(
    datasetDir, "frozen_model_config_v5.json"
);

const config = readJSON(configPath);
const training = readJSON(trainingPath);

assert.strictEqual(training.length, 184);

assert.strictEqual(
    sha256(trainingDataPath).toLowerCase(),
    config.integrity.datasetSHA256.toLowerCase(),
    "Frozen training dataset hash mismatch"
);

assert.strictEqual(
    sha256(extractorPath).toLowerCase(),
    config.integrity.extractorSHA256.toLowerCase(),
    "Frozen feature extractor hash mismatch"
);

const samples = [];
const batchIntegrity = [];

let totalCases = 0;

const expectedCounts = [18, 20, 22];
const expectedTests = [132, 152, 154];

for (let batch = 1; batch <= 3; batch++) {

    const samplePath = path.join(
        dir, `batch${batch}_samples.json`
    );

    const reportPath = path.join(
        dir, `batch${batch}_validation_report.json`
    );

    const batchSamples = readJSON(samplePath);
    const report = readJSON(reportPath);

    assert.strictEqual(
        batchSamples.length,
        expectedCounts[batch - 1]
    );

    assert.strictEqual(
        report.length,
        batchSamples.length
    );

    const reportMap = new Map(
        report.map(r => [r.id, r])
    );

    assert.strictEqual(
        reportMap.size,
        report.length
    );

    let batchCases = 0;

    for (const sample of batchSamples) {

        const result = reportMap.get(sample.id);

        assert(result, `Missing report: ${sample.id}`);

        assert.strictEqual(
            result.problem, sample.problem
        );

        assert.strictEqual(result.status, "PASS");
        assert.strictEqual(result.compiled, true);

        assert.strictEqual(
            result.passedCases,
            result.cases
        );

        batchCases += result.passedCases;

        samples.push({...sample});
    }

    assert.strictEqual(
        batchCases,
        expectedTests[batch - 1]
    );

    totalCases += batchCases;

    batchIntegrity.push({
        batch,
        samples: batchSamples.length,
        passedTests: batchCases,
        samplesSHA256: sha256(samplePath),
        validationReportSHA256: sha256(reportPath)
    });

    console.log(
        `Batch ${batch}: PASS`,
        `(${batchSamples.length} samples,`,
        `${batchCases} tests)`
    );
}

assert.strictEqual(samples.length, 60);
assert.strictEqual(totalCases, 438);

// Consolidate closely related evaluation families.

const relatedGroups = {
    "eval-next-greater-monotonic-stack":
        "eval-monotonic-stack-family",

    "eval-histogram-monotonic-stack":
        "eval-monotonic-stack-family",

    "eval-fixed-string-radix":
        "eval-radix-sort-family",

    "eval-calendar-date-radix":
        "eval-radix-sort-family",

    "eval-matrix-chain-interval-dp":
        "eval-interval-dp-family",

    "eval-boolean-expression-interval-dp":
        "eval-interval-dp-family",

    "eval-graph-low-link":
        "eval-low-link-family",

    "eval-graph-articulation-low-link":
        "eval-low-link-family"
};

let groupChanges = 0;

for (const sample of samples) {

    if (relatedGroups[sample.group]) {
        sample.group = relatedGroups[sample.group];
        groupChanges++;
    }
}

// Validate IDs, labels and metadata.

const ids = new Set();
const problems = new Map();
const groups = new Set();
const codes = new Set();

const distribution = Array(10).fill(0);

const trainingProblems = new Set(
    training.map(s => normalize(s.problem))
);

const trainingGroups = new Set(
    training.map(s => normalize(s.group))
);

const trainingCodes = new Set(
    training.map(s => s.code.trim())
);

for (const sample of samples) {

    for (const field of [
        "id",
        "problem",
        "group",
        "problemContext",
        "approach",
        "code"
    ]) {
        assert(
            typeof sample[field] === "string" &&
            sample[field].trim().length > 0,
            `Invalid ${field}: ${sample.id}`
        );
    }

    assert(
        Number.isInteger(sample.label) &&
        sample.label >= 0 &&
        sample.label <= 9
    );

    assert(!ids.has(sample.id));

    ids.add(sample.id);
    groups.add(sample.group);

    const code = sample.code.trim();

    assert(!codes.has(code), "Duplicate evaluation code");
    codes.add(code);

    assert(
        !trainingProblems.has(normalize(sample.problem)),
        `Training problem overlap: ${sample.problem}`
    );

    assert(
        !trainingGroups.has(normalize(sample.group)),
        `Training group overlap: ${sample.group}`
    );

    assert(
        !trainingCodes.has(code),
        `Training code overlap: ${sample.id}`
    );

    distribution[sample.label]++;

    if (!problems.has(sample.problem)) {
        problems.set(sample.problem, []);
    }

    problems.get(sample.problem).push(sample);
}

assert.strictEqual(ids.size, 60);
assert.strictEqual(codes.size, 60);
assert.strictEqual(problems.size, 30);
assert.strictEqual(groups.size, 26);
assert.strictEqual(groupChanges, 16);

assert.deepStrictEqual(
    distribution,
    [30, 3, 3, 3, 4, 3, 3, 3, 5, 3]
);

for (const [problem, pair] of problems) {

    assert.strictEqual(pair.length, 2);

    assert.strictEqual(
        pair.filter(s => s.label === 0).length, 1
    );

    assert.strictEqual(
        pair.filter(s => s.label !== 0).length, 1
    );

    assert.strictEqual(pair[0].group, pair[1].group);

    assert.strictEqual(
        pair[0].problemContext,
        pair[1].problemContext
    );
}

const outputPath = path.join(
    dir, "frozen_evaluation_samples.json"
);

const manifestPath = path.join(
    dir, "frozen_evaluation_manifest.json"
);

assert(
    !fs.existsSync(outputPath) &&
    !fs.existsSync(manifestPath),
    "Frozen evaluation files already exist"
);

const dataset = {
    version: "1.0",
    status: "frozen_held_out_evaluation",
    totalSamples: samples.length,
    totalProblems: problems.size,
    totalGroups: groups.size,
    classDistribution: distribution,
    functionalTestsPassed: totalCases,
    samples
};

fs.writeFileSync(
    outputPath,
    JSON.stringify(dataset, null, 2),
    "utf8"
);

const manifest = {
    status: "frozen_before_model_evaluation",
    evaluationDatasetSHA256: sha256(outputPath),
    trainingDatasetSHA256: sha256(trainingDataPath),
    featureExtractorSHA256: sha256(extractorPath),
    frozenModelConfigSHA256: sha256(configPath),
    trainingSourceSHA256: sha256(trainingPath),
    totalSamples: samples.length,
    totalProblems: problems.size,
    totalGroups: groups.size,
    classDistribution: distribution,
    functionalTestsPassed: totalCases,
    batchIntegrity,
    relatedGroupChanges: groupChanges,
    exactTrainingProblemOverlaps: 0,
    exactTrainingGroupOverlaps: 0,
    exactTrainingCodeOverlaps: 0,
    modelPredictionsPerformed: false,
    limitations: [
        "Manually authored held-out benchmark",
        "Exact overlap checks do not prove semantic independence",
        "Efficient labels represent selected improved approaches",
        "Functional tests are not exhaustive",
        "Validation reports are matched by sample ID and problem"
    ]
};

fs.writeFileSync(
    manifestPath,
    JSON.stringify(manifest, null, 2),
    "utf8"
);

console.log("\n========================================");
console.log("FROZEN EVALUATION DATASET SUMMARY");
console.log("========================================");

console.log("Training samples:", training.length);
console.log("Evaluation samples:", samples.length);
console.log("Distinct problems:", problems.size);
console.log("Problem families:", groups.size);
console.log("Group assignments consolidated:", groupChanges);
console.log("Unique sample IDs:", ids.size);
console.log("Unique code implementations:", codes.size);

console.log("Class distribution:", distribution);

console.log("Functional tests passed:", totalCases);
console.log("Exact training problem overlaps: 0");
console.log("Exact training group overlaps: 0");
console.log("Exact training code overlaps: 0");

console.log("Frozen training dataset hash: PASS");
console.log("Frozen feature extractor hash: PASS");

console.log(
    "Evaluation dataset SHA256:",
    manifest.evaluationDatasetSHA256
);

console.log("Dataset saved:", outputPath);
console.log("Manifest saved:", manifestPath);

console.log("Training dataset unchanged.");
console.log("Production model unchanged.");
console.log("No model predictions performed.");

console.log("EVALUATION DATASET FREEZE: PASS");
