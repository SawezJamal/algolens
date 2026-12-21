// ==========================================================
// AlgoLens - Approach Detector
// ==========================================================
// Identifies whether the user's solution is using:
// - Brute Force
// - Hashing
// - Binary Search
// - Sorting
// - Two Pointer
// - Sliding Window
// - Dynamic Programming
// ==========================================================


function getProblemText(problemContext) {
    if (!problemContext) {
        return "";
    }

    return [
        problemContext.title,
        problemContext.description,
        ...(problemContext.categories || []),
        ...(problemContext.tags || []),
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
}


// ==========================================================
// TWO SUM
// ==========================================================

function detectTwoSumApproach(code, problemContext) {
    const problemText = getProblemText(problemContext);

    const isTwoSum =
        /two sum|two-sum|pair sum|target sum/.test(
            problemText
        );

    if (!isTwoSum) {
        return null;
    }

    // ------------------------------------------------------
    // Hash Map solution
    // ------------------------------------------------------

    const hasHashMap =
        /\b(?:unordered_map|unordered_multimap|map|multimap)\s*</.test(
            code
        );

    const hasComplementLookup =
        /\b(?:target)\s*-\s*[A-Za-z_][A-Za-z0-9_]*/.test(
            code
        );

    const hasFind =
        /\.find\s*\(/.test(code);

    if (
        hasHashMap &&
        (
            hasComplementLookup ||
            hasFind
        )
    ) {
        return {
            problem: "Two Sum",
            approach: "Hash Map",
            approachType: "optimal",

            timeComplexity:
                "O(n)",

            spaceComplexity:
                "O(n)",

            expectedTimeComplexity:
                problemContext?.expectedTimeComplexity ||
                "O(n)",

            recommendation:
                "No optimization needed",

            explanation:
                "The solution uses a hash map to perform constant-time average lookups while traversing the array once.",
        };
    }

    // ------------------------------------------------------
    // Brute Force solution
    // ------------------------------------------------------

    const hasNestedLoops =
        /\bfor\s*\([^)]*\)[\s\S]*\bfor\s*\([^)]*\)/.test(
            code
        );

    const hasPairComparison =
        /\[[^\]]+\]\s*\+\s*\[[^\]]+\]\s*==/.test(
            code
        ) ||
        /nums\s*\[[^\]]+\]\s*\+\s*nums\s*\[[^\]]+\]/.test(
            code
        );

    if (
        hasNestedLoops &&
        hasPairComparison
    ) {
        return {
            problem: "Two Sum",
            approach: "Brute Force",
            approachType: "inefficient",

            timeComplexity:
                "O(n²)",

            spaceComplexity:
                "O(1)",

            expectedTimeComplexity:
                problemContext?.expectedTimeComplexity ||
                "O(n)",

            recommendation:
                "Use a hash map to reduce the time complexity from O(n²) to O(n).",

            explanation:
                "The solution compares pairs of elements using nested loops. This checks many possible pairs and results in quadratic time complexity.",
        };
    }

    return {
        problem: "Two Sum",
        approach: "Unknown",
        approachType: "unknown",

        timeComplexity:
            "Not determined",

        spaceComplexity:
            "Not determined",

        expectedTimeComplexity:
            problemContext?.expectedTimeComplexity ||
            "Not determined",

        recommendation:
            "Review the algorithmic approach.",

        explanation:
            "The analyzer could not confidently identify the approach used for this Two Sum problem.",
    };
}


// ==========================================================
// MAIN
// ==========================================================

function detectApproach(
    code,
    problemContext = null
) {
    if (
        !code ||
        typeof code !== "string"
    ) {
        return null;
    }

    const twoSumResult =
        detectTwoSumApproach(
            code,
            problemContext
        );

    if (twoSumResult) {
        return twoSumResult;
    }

    return null;
}


module.exports = {
    detectApproach,
};