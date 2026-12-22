const PATTERN_CLASSES = {
    "Duplicate Detection Pattern": [1],
    "Two Sum Brute Force": [1],
    "Linear Search on Sorted Array": [2],
    "Nested Loop": [3],
    "Sorting Inside Loop": [4],
    "Unnecessary BST Traversal": [8]
};

const RECOGNIZED_PATTERNS = new Set([
    "Iterative BST Search",
    "Binary Search",
    "Hash Map Based Traversal",
    "Hash Set Based Traversal",
    "Sorting",
    "Two Pointer Technique",
    "Sliding Window",
    "Prefix Sum",
    "Single Array Traversal"
]);

function validateHybrid(staticResult, mlPrediction) {

    const pattern = staticResult?.pattern || "Unknown";

    const informationalFinding =
        pattern === "Binary Search" &&
        /^no optimization needed$/i.test(
            (staticResult?.recommendation || "").trim()
        ) &&
        Array.isArray(staticResult?.findings) &&
        staticResult.findings.length > 0 &&
        staticResult.findings.every(
            finding =>
                finding.pattern === "Binary Search" &&
                /^no optimization needed$/i.test(
                    (finding.recommendation || "").trim()
                )
        );

    const detected =
        staticResult?.detected === true &&
        !informationalFinding;

    const recognizedPattern =
        !detected && RECOGNIZED_PATTERNS.has(pattern);

    const expectedClasses =
        detected ? PATTERN_CLASSES[pattern] || [] : [];

    const base = {
        staticPattern: pattern,
        staticDetected: detected,
        staticRecommendation:
            staticResult?.recommendation || null,
        mlPrediction:
            mlPrediction?.prediction || null,
        mlPredictionClass:
            mlPrediction?.predictionClass ?? null,
        confidenceModified: false
    };

    function result(status, message, agreement = false) {
        return {
            ...base,
            status,
            message,
            agreement
        };
    }

    if (!mlPrediction) {
        return result(
            "unavailable",
            "ML prediction is unavailable. Static analysis remains available."
        );
    }

    const predictedClass = mlPrediction.predictionClass;

    if (detected) {

        if (predictedClass === 0) {
            return result(
                "conflict",
                "Static analysis detected an issue, but ML predicted Efficient."
            );
        }

        if (expectedClasses.length === 0) {
            return result(
                "partial_agreement",
                "Both engines suggest optimization, but category agreement could not be established."
            );
        }

        if (expectedClasses.includes(predictedClass)) {
            return result(
                "corroborated",
                "Static analysis and ML agree on the optimization category.",
                true
            );
        }

        if (
            pattern === "Unnecessary BST Traversal" &&
            predictedClass === 2
        ) {
            return result(
                "partial_agreement",
                "Both engines suggest exploiting ordered search, but their optimization categories differ."
            );
        }

        return result(
            "category_disagreement",
            "Both engines suggest optimization, but recommend different categories."
        );
    }

    if (recognizedPattern) {

        if (predictedClass === 0) {
            return result(
                "corroborated",
                "ML predicts Efficient and static analysis recognizes a potentially efficient pattern.",
                true
            );
        }

        return result(
            "requires_review",
            "Static analysis recognizes an efficient pattern, but ML suggests further optimization."
        );
    }

    return result(
        "unverified",
        "Static analysis could not establish efficiency. The ML prediction remains unverified."
    );
}

module.exports = {
    validateHybrid
};

