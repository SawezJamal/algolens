const fs = require("fs");
const path = require("path");

const {
    FEATURE_NAMES,
    extractNamedFeatures,
} = require("../featureExtractorV5");

// ==========================================================
// CONFIGURATION
// ==========================================================

const INPUT_PATH = path.join(
    __dirname,
    "code_samples.json"
);

const OUTPUT_PATH = path.join(
    __dirname,
    "training_data_v5.json"
);

const CLASS_NAMES = {
    0: "Efficient",
    1: "Hashing Opportunity",
    2: "Binary Search Opportunity",
    3: "Nested Loop Optimization",
    4: "Sorting Optimization",
    5: "Dynamic Programming / Memoization",
    6: "Two Pointer / Sliding Window",
    7: "Heap Optimization",
    8: "Graph Traversal",
    9: "Backtracking / Recursion",
};

// ==========================================================
// LOAD CODE SAMPLES
// ==========================================================

function loadSamples() {
    if (!fs.existsSync(INPUT_PATH)) {
        throw new Error(
            `Dataset file not found: ${INPUT_PATH}`
        );
    }

    const content = fs.readFileSync(
        INPUT_PATH,
        "utf8"
    );

    const samples = JSON.parse(content);

    if (!Array.isArray(samples) || samples.length === 0) {
        throw new Error(
            "Dataset must contain a non-empty array."
        );
    }

    return samples;
}

// ==========================================================
// VALIDATE SAMPLE
// ==========================================================

function validateSample(sample, index) {
    const requiredFields = [
        "id",
        "problem",
        "group",
        "approach",
        "code",
        "problemContext",
        "label",
    ];

    for (const field of requiredFields) {
        if (!(field in sample)) {
            throw new Error(
                `Sample ${index}: missing ${field}`
            );
        }
    }

    if (
        !Number.isInteger(sample.label) ||
        !(sample.label in CLASS_NAMES)
    ) {
        throw new Error(
            `Sample ${index}: invalid class label`
        );
    }

    for (const field of requiredFields) {
        if (field === "label") continue;

        if (
            typeof sample[field] !== "string" ||
            sample[field].trim().length === 0
        ) {
            throw new Error(
                `Sample ${index}: invalid ${field}`
            );
        }
    }
}

// ==========================================================
// GENERATE FEATURES
// ==========================================================

function generateDataset(samples) {
    const dataset = [];
    const seenIds = new Set();
    const seenSamples = new Set();

    for (let i = 0; i < samples.length; i++) {
        const sample = samples[i];

        validateSample(sample, i);

        if (seenIds.has(sample.id)) {
            throw new Error(
                `Duplicate sample ID: ${sample.id}`
            );
        }

        seenIds.add(sample.id);

        const sampleKey = JSON.stringify([
            sample.code.trim(),
            sample.problemContext.trim(),
        ]);

        if (seenSamples.has(sampleKey)) {
            throw new Error(
                `Duplicate code sample: ${sample.id}`
            );
        }

        seenSamples.add(sampleKey);

        const features = extractNamedFeatures(
            sample.code,
            sample.problemContext
        );

        const featureVector = FEATURE_NAMES.map(
            (name) => features[name]
        );

        if (featureVector.length !== FEATURE_NAMES.length) {
            throw new Error(
                `Feature count mismatch: ${sample.id}`
            );
        }

        if (
            featureVector.some(
                (value) =>
                    typeof value !== "number" ||
                    !Number.isFinite(value)
            )
        ) {
            throw new Error(
                `Invalid feature value: ${sample.id}`
            );
        }

        dataset.push({
            id: sample.id,
            problem: sample.problem,
            group: sample.group,
            approach: sample.approach,
            label: sample.label,
            className: CLASS_NAMES[sample.label],
            features: features,
            featureVector: featureVector,
        });
    }

    return dataset;
}

// ==========================================================
// DATASET STATISTICS
// ==========================================================

function printStatistics(dataset) {
    const distribution = {};

    for (const key of Object.keys(CLASS_NAMES)) {
        distribution[key] = 0;
    }

    for (const sample of dataset) {
        distribution[sample.label]++;
    }

    console.log("\n========================================");
    console.log("DATASET STATISTICS");
    console.log("========================================");

    console.log("Total samples:", dataset.length);
    console.log("Features:", FEATURE_NAMES.length);

    console.log(
        "Unique problem groups:",
        new Set(dataset.map((sample) => sample.group)).size
    );

    console.log("\nClass distribution:");

    for (const key of Object.keys(CLASS_NAMES)) {
        console.log(
            `${key}: ${CLASS_NAMES[key].padEnd(35)} ${distribution[key]}`
        );
    }

    const featureGroups = new Map();

    for (const sample of dataset) {
        const key = JSON.stringify(
            sample.featureVector
        );

        if (!featureGroups.has(key)) {
            featureGroups.set(key, new Set());
        }

        featureGroups.get(key).add(sample.label);
    }

    const conflictingVectors = [
        ...featureGroups.values(),
    ].filter((labels) => labels.size > 1).length;

    console.log(
        "\nUnique feature vectors:",
        featureGroups.size
    );

    console.log(
        "Conflicting feature vectors:",
        conflictingVectors
    );
}

// ==========================================================
// MAIN
// ==========================================================

function main() {
    try {
        const samples = loadSamples();

        const dataset = generateDataset(samples);

        const output = {
            version: "5.0",
            featureNames: FEATURE_NAMES,
            featureCount: FEATURE_NAMES.length,
            classNames: CLASS_NAMES,
            totalSamples: dataset.length,
            samples: dataset,
        };

        fs.writeFileSync(
            OUTPUT_PATH,
            JSON.stringify(output, null, 2),
            "utf8"
        );

        printStatistics(dataset);

        console.log("\n========================================");
        console.log("DATASET GENERATION COMPLETE");
        console.log("========================================");

        console.log("Output:", OUTPUT_PATH);

    } catch (error) {
        console.error(
            "Dataset generation failed:",
            error.message
        );

        process.exit(1);
    }
}

main();



