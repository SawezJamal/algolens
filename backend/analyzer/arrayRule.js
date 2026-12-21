function detectArrayOptimization(code, problem = null) {
    if (!code || typeof code !== "string") {
        return null;
    }

    const lines = code.split("\n");

    const problemText = [
        problem?.title || "",
        problem?.description || "",
        ...(problem?.categories || []),
    ]
        .join(" ")
        .toLowerCase();

    const findings = [];

    // =========================================================
    // 1. NESTED ARRAY TRAVERSAL
    // =========================================================

    const nestedLoopRegex =
        /\bfor\s*\([^)]*\)[\s\S]{0,700}\b(?:for|while)\s*\([^)]*\)/;

    const hasNestedLoops =
        nestedLoopRegex.test(code);

    // =========================================================
    // 2. ARRAY PAIR COMPARISON
    // =========================================================

    const hasArrayPairComparison =
        /\b(\w+)\s*\[\s*[^]]+\s*\]\s*==\s*\1\s*\[\s*[^]]+\s*\]/.test(code) ||
        /\b\w+\s*\[\s*[^]]+\s*\]\s*==\s*\w+\s*\[\s*[^]]+\s*\]/.test(code);

    const duplicateProblem =
        /\b(?:duplicate|duplicates|repeated|unique|contains duplicate)\b/i.test(
            problemText
        );

    if (
        hasNestedLoops &&
        hasArrayPairComparison &&
        duplicateProblem
    ) {
        findings.push({
            type: "array",
            pattern: "Duplicate detection using nested traversal",
            message:
                "The code compares array elements through nested traversal. A hash set can usually reduce duplicate detection from O(n²) to expected O(n).",
            currentComplexity: "O(n²)",
            optimizedComplexity: "O(n)",
        });
    }

    // =========================================================
    // 3. REPEATED LINEAR SEARCH
    // =========================================================

    const loopCount =
        (
            code.match(/\b(?:for|while)\s*\(/g) || []
        ).length;

    const arrayAccessCount =
        (
            code.match(/\b\w+\s*\[[^]]+\]/g) || []
        ).length;

    const hasRepeatedSearch =
        loopCount >= 2 &&
        arrayAccessCount >= 4;

    const searchProblem =
        /\b(?:search|find|lookup|position|index|target)\b/i.test(
            problemText
        );

    if (
        hasRepeatedSearch &&
        searchProblem &&
        !/\b(?:unordered_map|unordered_set|map|set)\b/.test(code)
    ) {
        findings.push({
            type: "array",
            pattern: "Repeated linear traversal",
            message:
                "The code appears to perform repeated searches/traversals over an array. Consider preprocessing, hashing, sorting, or binary search depending on the problem constraints.",
            currentComplexity: "Potentially O(n²)",
            optimizedComplexity: "Problem dependent",
        });
    }

    // =========================================================
    // 4. SORTING INSIDE LOOP
    // =========================================================

    const sortingInsideLoop =
        /\b(?:for|while)\s*\([^)]*\)[\s\S]{0,700}\b(?:sort|stable_sort)\s*\(/.test(
            code
        );

    if (sortingInsideLoop) {
        findings.push({
            type: "array",
            pattern: "Sorting inside loop",
            message:
                "Sorting is performed inside a loop. This can repeatedly pay an O(n log n) sorting cost. Move sorting outside the loop or use a more suitable data structure when possible.",
            currentComplexity: "Potentially O(n² log n)",
            optimizedComplexity: "Often O(n log n)",
        });
    }

    // =========================================================
    // 5. SINGLE PASS AGGREGATION
    // =========================================================

    const hasAggregation =
        /\b(?:sum|count|min|max)\b/i.test(code);

    const singleLoop =
        loopCount === 1 &&
        !hasNestedLoops;

    if (
        singleLoop &&
        hasAggregation
    ) {
        // This is useful information but NOT an optimization finding.
        // We deliberately don't report it as a problem.
    }

    // =========================================================
    // 6. PREFIX SUM OPPORTUNITY
    // =========================================================

    const repeatedRangeCalculation =
        loopCount >= 2 &&
        /\b(?:sum|total)\b/i.test(code) &&
        /\[[^\]]+\]\s*\.\.\s*\[[^\]]+\]/.test(code);

    const prefixProblem =
        /\b(?:range sum|range query|subarray sum|range queries)\b/i.test(
            problemText
        );

    if (
        repeatedRangeCalculation &&
        prefixProblem &&
        !/\bprefix\b/i.test(code)
    ) {
        findings.push({
            type: "array",
            pattern: "Prefix sum opportunity",
            message:
                "The code appears to repeatedly calculate range sums. A prefix-sum array can answer range-sum queries in O(1) after O(n) preprocessing.",
            currentComplexity: "Potentially O(nq)",
            optimizedComplexity: "O(n + q)",
        });
    }

    // =========================================================
    // 7. TWO POINTER OPPORTUNITY
    // =========================================================

    const sortedArray =
        /\bsort\s*\(/.test(code) ||
        /\bsorted\b/i.test(problemText);

    const pairProblem =
        /\b(?:two sum|3sum|pair|pairs|two pointer|two pointers)\b/i.test(
            problemText
        );

    if (
        hasNestedLoops &&
        pairProblem &&
        sortedArray
    ) {
        findings.push({
            type: "array",
            pattern: "Two-pointer opportunity",
            message:
                "The solution uses nested traversal for a pair-search problem on sorted data. A two-pointer approach may reduce the traversal cost.",
            currentComplexity: "Potentially O(n²)",
            optimizedComplexity: "Often O(n)",
        });
    }

    // =========================================================
    // 8. NO FINDING
    // =========================================================

    if (findings.length === 0) {
        return null;
    }

    // =========================================================
    // LINE RANGE
    // =========================================================

    let startLine = null;
    let endLine = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (
            /\b(?:for|while|sort|stable_sort)\s*\(/.test(line) ||
            /\[[^]]+\]/.test(line)
        ) {
            if (startLine === null) {
                startLine = i + 1;
            }

            endLine = i + 1;
        }
    }

    return {
        startLine: startLine || 1,
        endLine: endLine || lines.length,
        findings,
    };
}

module.exports = {
    detectArrayOptimization,
};