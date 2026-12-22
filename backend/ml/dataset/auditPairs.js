const fs = require("fs");
const path = require("path");

const data = require("./training_data_v2.json");

const samples = data.samples;
const names = data.featureNames;

const pairs = [];
const unmatched = [];

const problems = new Map();

for (const sample of samples) {
    if (!problems.has(sample.problem)) {
        problems.set(sample.problem, []);
    }

    problems.get(sample.problem).push(sample);
}

for (const [problem, entries] of problems) {
    const inefficient = entries.filter(
        s => s.label !== 0
    );

    const efficient = entries.filter(
        s => s.label === 0
    );

    if (
        inefficient.length !== 1 ||
        efficient.length !== 1
    ) {
        unmatched.push(problem);
        continue;
    }

    const bad = inefficient[0];
    const good = efficient[0];

    const changes = [];

    names.forEach((name, index) => {
        const before = bad.featureVector[index];
        const after = good.featureVector[index];

        if (before !== after) {
            changes.push({
                feature: name,
                inefficient: before,
                efficient: after,
                difference: after - before
            });
        }
    });

    pairs.push({
        problem,
        label: bad.label,
        category: bad.className,
        inefficientId: bad.id,
        efficientId: good.id,
        changedFeatures: changes.length,
        changes
    });
}

console.log("=".repeat(65));
console.log("ALGOLENS V2 - PAIRED FEATURE AUDIT");
console.log("=".repeat(65));

console.log("Total samples:", samples.length);
console.log("Matched pairs:", pairs.length);
console.log("Unmatched problems:", unmatched.length);

if (unmatched.length) {
    console.log(unmatched);
}

console.log("\nPAIR-WISE FEATURE DIFFERENCES");

console.table(
    pairs.map(p => ({
        problem: p.problem,
        label: p.label,
        inefficient: p.inefficientId,
        efficient: p.efficientId,
        changed: p.changedFeatures
    }))
);

const featureStats = names.map(name => {
    let increased = 0;
    let decreased = 0;

    for (const pair of pairs) {
        const change = pair.changes.find(
            c => c.feature === name
        );

        if (!change) continue;

        if (change.difference > 0) {
            increased++;
        } else {
            decreased++;
        }
    }

    return {
        feature: name,
        changedPairs: increased + decreased,
        increased,
        decreased,
        unchanged:
            pairs.length - increased - decreased
    };
});

featureStats.sort(
    (a, b) => b.changedPairs - a.changedPairs
);

console.log("\nFEATURE DISCRIMINATION SUMMARY");

console.table(featureStats);

const categoryStats = [];

for (let label = 1; label <= 9; label++) {
    const subset = pairs.filter(
        p => p.label === label
    );

    if (!subset.length) continue;

    const average =
        subset.reduce(
            (sum, p) => sum + p.changedFeatures,
            0
        ) / subset.length;

    categoryStats.push({
        label,
        category: subset[0].category,
        pairs: subset.length,
        avgChangedFeatures:
            Number(average.toFixed(2)),
        minChangedFeatures:
            Math.min(
                ...subset.map(p => p.changedFeatures)
            ),
        maxChangedFeatures:
            Math.max(
                ...subset.map(p => p.changedFeatures)
            )
    });
}

console.log("\nCATEGORY DISCRIMINATION SUMMARY");

console.table(categoryStats);

const criticalLabels = [2, 6, 7, 8, 9];

console.log("\nCRITICAL CATEGORY DETAILS");

for (const pair of pairs) {
    if (!criticalLabels.includes(pair.label)) {
        continue;
    }

    console.log("\n" + "-".repeat(65));

    console.log(
        pair.problem + " | " + pair.category
    );

    console.log(
        pair.inefficientId +
        " -> " +
        pair.efficientId
    );

    console.table(pair.changes);
}

const weakPairs = pairs.filter(
    p => p.changedFeatures <= 3
);

console.log("\nLOW-DIFFERENCE PAIRS");

console.table(
    weakPairs.map(p => ({
        problem: p.problem,
        category: p.category,
        changed: p.changedFeatures
    }))
);

const report = {
    totalSamples: samples.length,
    matchedPairs: pairs.length,
    unmatched,
    categoryStats,
    featureStats,
    weakPairs,
    pairs
};

const output = path.join(
    __dirname,
    "paired_feature_audit.json"
);

fs.writeFileSync(
    output,
    JSON.stringify(report, null, 2)
);

console.log("\nReport saved:", output);
console.log("Dataset and model files unchanged.");
