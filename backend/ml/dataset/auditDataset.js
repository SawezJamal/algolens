const data = require("./training_data_v2.json");

const samples = data.samples;
const featureNames = data.featureNames;

// ==========================================================
// 1. FEATURE COVERAGE
// ==========================================================

console.log("\n========================================");
console.log("FEATURE COVERAGE AUDIT");
console.log("========================================");

const statistics = [];

for (const name of featureNames) {
    const values = samples.map(
        sample => sample.features[name]
    );

    const nonZero = values.filter(
        value => value !== 0
    ).length;

    const unique = new Set(values).size;

    statistics.push({
        feature: name,
        nonZero,
        coverage: (
            nonZero / samples.length * 100
        ).toFixed(2) + "%",
        uniqueValues: unique,
        min: Math.min(...values),
        max: Math.max(...values)
    });
}

console.table(statistics);

// ==========================================================
// 2. CONSTANT FEATURES
// ==========================================================

console.log("\n========================================");
console.log("CONSTANT FEATURES");
console.log("========================================");

const constantFeatures = statistics.filter(
    feature => feature.uniqueValues === 1
);

console.table(constantFeatures);

// ==========================================================
// 3. LOW COVERAGE FEATURES
// ==========================================================

console.log("\n========================================");
console.log("LOW COVERAGE FEATURES (BELOW 10%)");
console.log("========================================");

console.table(
    statistics.filter(
        feature =>
            feature.nonZero / samples.length < 0.1
    )
);

// ==========================================================
// 4. DUPLICATE FEATURE VECTORS
// ==========================================================

console.log("\n========================================");
console.log("DUPLICATE FEATURE VECTORS");
console.log("========================================");

const vectorGroups = new Map();

for (const sample of samples) {
    const key = JSON.stringify(
        sample.featureVector
    );

    if (!vectorGroups.has(key)) {
        vectorGroups.set(key, []);
    }

    vectorGroups.get(key).push(sample);
}

for (const group of vectorGroups.values()) {
    if (group.length > 1) {
        console.table(
            group.map(sample => ({
                id: sample.id,
                problem: sample.problem,
                group: sample.group,
                approach: sample.approach,
                label: sample.label
            }))
        );
    }
}

// ==========================================================
// 5. CLASS-WISE FEATURE ACTIVATION
// ==========================================================

console.log("\n========================================");
console.log("CLASS-WISE FEATURE ACTIVATION");
console.log("========================================");

for (let label = 0; label <= 9; label++) {
    const classSamples = samples.filter(
        sample => sample.label === label
    );

    if (classSamples.length === 0) continue;

    console.log(
        "\nClass:",
        label,
        data.classNames[label],
        "| Samples:",
        classSamples.length
    );

    const activation = featureNames.map(name => {
        const active = classSamples.filter(
            sample => sample.features[name] !== 0
        ).length;

        return {
            feature: name,
            active,
            percentage: Math.round(
                active / classSamples.length * 100
            )
        };
    });

    activation.sort(
        (a, b) => b.percentage - a.percentage
    );

    console.table(activation.slice(0, 10));
}

// ==========================================================
// 6. TARGETED ALGORITHM CHECKS
// ==========================================================

console.log("\n========================================");
console.log("TARGETED ALGORITHM CHECKS");
console.log("========================================");

const checks = [
    ["eff-009", "hasBinarySearch", 1],
    ["eff-011", "hasHeap", 1],
    ["eff-012", "hasHeap", 1],
    ["eff-014", "hasBFS", 1],
    ["eff-015", "hasBFS", 1],
    ["eff-016", "hasBacktracking", 1],
    ["eff-017", "hasBacktracking", 1],
    ["dp-002", "hasRecursion", 1],
    ["dp-003", "hasRecursion", 1],
    ["eff-023", "hasDPArray", 1],
    ["eff-024", "hasSlidingWindow", 1],
    ["eff-025", "hasTwoPointers", 1],
    ["heap-002", "hasSortingInsideLoop", 1],
    ["eff-005", "hasSortingInsideLoop", 0]
];

const results = checks.map(
    ([id, feature, expected]) => {
        const sample = samples.find(
            item => item.id === id
        );

        const actual = sample?.features[feature];

        return {
            id,
            feature,
            expected,
            actual,
            status: actual === expected
                ? "PASS"
                : "REVIEW"
        };
    }
);

console.table(results);

console.log(
    "\nChecks passed:",
    results.filter(
        result => result.status === "PASS"
    ).length,
    "/",
    results.length
);

console.log("\n========================================");
console.log("AUDIT COMPLETE");
console.log("========================================");