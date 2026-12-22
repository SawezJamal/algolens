const baseline = require("./training_data_baseline.json");
const improved = require("./training_data_v2.json");

const oldSamples = baseline.samples;
const newSamples = improved.samples;

const featureNames = improved.featureNames;

const oldMap = new Map(
    oldSamples.map(sample => [sample.id, sample])
);

const newMap = new Map(
    newSamples.map(sample => [sample.id, sample])
);

if (
    oldSamples.length !== newSamples.length ||
    oldMap.size !== oldSamples.length ||
    newMap.size !== newSamples.length ||
    newSamples.some(sample => !oldMap.has(sample.id))
) {
    throw new Error("Dataset samples do not match.");
}

if (
    JSON.stringify(baseline.featureNames) !==
    JSON.stringify(improved.featureNames)
) {
    throw new Error("Feature schemas do not match.");
}

// ==========================================================
// FEATURE-WISE COMPARISON
// ==========================================================

console.log("\n========================================");
console.log("FEATURE-WISE COMPARISON");
console.log("========================================");

const featureChanges = featureNames.map(name => {
    const oldActive = oldSamples.filter(
        s => s.features[name] !== 0
    ).length;

    const newActive = newSamples.filter(
        s => s.features[name] !== 0
    ).length;

    const changed = newSamples.filter(sample =>
        oldMap.get(sample.id).features[name] !==
        sample.features[name]
    ).length;

    return {
        feature: name,
        before: oldActive,
        after: newActive,
        difference: newActive - oldActive,
        changedSamples: changed
    };
});

console.table(
    featureChanges.filter(f => f.changedSamples > 0)
);

// ==========================================================
// EFFICIENT CLASS COMPARISON
// ==========================================================

console.log("\n========================================");
console.log("EFFICIENT CLASS COMPARISON");
console.log("========================================");

const importantFeatures = [
    "nestedLoops",
    "hasQuadraticSignal",
    "hasLinearStructure",
    "hasSortingInsideLoop",
    "problemBinarySearch",
    "problemHashing"
];

const oldEfficient = oldSamples.filter(s => s.label === 0);
const newEfficient = newSamples.filter(s => s.label === 0);

console.table(
    importantFeatures.map(name => ({
        feature: name,

        before: oldEfficient.filter(
            s => s.features[name] !== 0
        ).length,

        after: newEfficient.filter(
            s => s.features[name] !== 0
        ).length
    }))
);

// ==========================================================
// SAMPLE-WISE COMPARISON
// ==========================================================

console.log("\n========================================");
console.log("SAMPLE-WISE COMPARISON");
console.log("========================================");

const changedSamples = [];

for (const sample of newSamples) {
    const oldSample = oldMap.get(sample.id);

    const differences = featureNames.filter(name =>
        oldSample.features[name] !==
        sample.features[name]
    );

    if (differences.length > 0) {
        changedSamples.push({
            id: sample.id,
            problem: sample.problem,
            label: sample.label,
            changedFeatures: differences.length,
            features: differences.join(", ")
        });
    }
}

console.table(changedSamples);

// ==========================================================
// REMAINING QUADRATIC SIGNALS
// ==========================================================

console.log("\n========================================");
console.log("REMAINING EFFICIENT QUADRATIC SIGNALS");
console.log("========================================");

console.table(
    newEfficient
        .filter(s => s.features.hasQuadraticSignal === 1)
        .map(s => ({
            id: s.id,
            problem: s.problem,
            approach: s.approach,
            nested: s.features.nestedLoops
        }))
);

// ==========================================================
// SUMMARY
// ==========================================================

console.log("\n========================================");
console.log("COMPARISON SUMMARY");
console.log("========================================");

console.log("Total samples:", newSamples.length);

console.log(
    "Modified samples:",
    changedSamples.length
);

console.log(
    "Unchanged samples:",
    newSamples.length - changedSamples.length
);

console.log(
    "Modified feature types:",
    featureChanges.filter(
        f => f.changedSamples > 0
    ).length
);

console.log(
    "Total feature value changes:",
    featureChanges.reduce(
        (sum, f) => sum + f.changedSamples,
        0
    )
);

console.log("\nCOMPARISON COMPLETE");